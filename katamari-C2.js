/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2) 
    Submitted in partial fulfillment of the requirements of the course.
*/
"use strict";

var canvas;
var gl;
var program;

// Transformation matrices
var matrixProjection = mat4(); // camera space to clip space
var matrixView = mat4(); // world to camera space
var matrixModelview = mat4(); // matrixView * model matrix

// Shader atribute and uniform locations
var aPosition;
var aNormal;
var aTexCoord;
var uModelView;
var uProjection;

// Meshes for the unit sphere and the ground plane
var sphereMesh;
var planeMesh;

// All random balls lying on the plane
var spheres = [];

// The katamari ball and the third-person camera
var player;
var camera;

// Check if the mouse button is pressed
var mouseDown = false;

// Mouse position in the last event, in pixels
var lastMouseX = 0;
var lastMouseY = 0;

// Time of the previous frame in milliseconds
var lastTime = 0;

// Limit dt(in sec) so objects don't jump when we return to the tab
const MAX_DT = 0.05;

const SPHERE_STACKS = 24; // bands from top to bottom
const SPHERE_SLICES = 48; // division around y-axis

// Size of the scene in metres, the sky later will have the same radius
const SKY_RADIUS = 60.0;

// Half size of the ground plane, same as the sky so the ground reaches it
const PLANE_HALF_SIZE = SKY_RADIUS;

// Empty space between the balls and the sky
const PLAY_MARGIN = 2.0;

// Number of balls at the start
const SPHERE_COUNT = 40;
// Smallest and largest radius of the balls in metres
const SPHERE_MIN_RADIUS = 0.3;
const SPHERE_MAX_RADIUS = 3.0;
// Radius of the player ball at the start
const PLAYER_RADIUS = 1.0;
// Keep this much empty space around the start position
const START_GAP = 3.0;
// Stop trying after this many random positions
const MAX_ATTEMPTS = 10000;

// Third-person camera variables
// FOVY 60 keeps the ball at the bottom centre and reduces edge distortion compared to 90.
const FOVY = 60.0;

// Near clipping plane in ball radii, it grows with the katamari
const NEAR_FACTOR = 0.1;

// Far clipping plane in metres, must be bigger than the sky so we can see all of it
const FAR = 3.0 * SKY_RADIUS;

// How far behind the ball the camera is, in ball radii
const CAMERA_DISTANCE = 6.0;

// How high above the ball the camera is, in ball radii
const CAMERA_HEIGHT = 4.0;

// How far in front of the ball the camera looks, in ball radii
const CAMERA_AHEAD = 6.0;

// Mouse settings
// Degrees the camera turns for each pixel the mouse moves left or right
const MOUSE_SENSITIVITY = 0.3;
// Change of camera height (in ball radii) for each pixel the mouse moves up or down
const HEIGHT_SENSITIVITY = 0.01;
// Lowest camera height, so the camera stays above the ground
const CAMERA_HEIGHT_MIN = 1.5;
// Highest camera height, so the camera never looks straight down (lookAt would fail)
const CAMERA_HEIGHT_MAX = 8.0;

window.onload = init;

function init() {
    console.log("init... Start");
    canvas = document.getElementById("gl-canvas");
    
    gl = WebGLUtils.setupWebGL(canvas);
    if (!gl) { alert("WebGL isn't available" ); return;}

    resizeCanvas();
    window.onresize = resizeCanvas;

    // Mouse handlers to rotate the view around the player
    canvas.onmousedown = onMouseDown;
    // On window, so releasing the button outside the canvas also stops the drag
    window.onmouseup = onMouseUp;
    window.onmousemove = onMouseMove;
    // Stop the drag if we switch to another window while holding the button
    window.onblur = onMouseUp;

    // Configure WebGL
    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    gl.enable(gl.DEPTH_TEST);

    // Load shaders and get the attribute and uniform locations
    program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(program);
    aPosition = gl.getAttribLocation(program, "aPosition");
    aNormal = gl.getAttribLocation(program, "aNormal");
    aTexCoord = gl.getAttribLocation(program, "aTexCoord"); //-1 if the shader doesn't use this attribute
    uModelView = gl.getUniformLocation(program, "uModelView");
    uProjection = gl.getUniformLocation(program, "uProjection");

    // Build meshes and load them into the GPU
    sphereMesh = new Mesh();
    sphereMesh.makeSphere(SPHERE_STACKS, SPHERE_SLICES);
    sphereMesh.loadToGPU();

    planeMesh = new Mesh();
    planeMesh.makePlane(PLANE_HALF_SIZE, 1.0); //1 texture tile per side
    planeMesh.loadToGPU();

    // Put the random balls on the plane
    placeSpheres();

    // Create the katamari at the start position and the camera behind it
    player = new Player(vec3(0.0, PLAYER_RADIUS, 0.0), PLAYER_RADIUS);
    camera = new Camera();

    lastTime = Date.now();
    render();
    console.log("init... End");
}

// Resize the canvas and viewport to fit the window
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
}

// Update the projection and view matrices every frame
// The projection depends on the window and katamari size.
// The view follows the player's position, size and mouse movement
function transform() {
    var radius = player.effectiveRadius();
    matrixProjection = perspective(FOVY, canvas.width / canvas.height, NEAR_FACTOR * radius, FAR);

    // Third-person camera behind and above the player
    matrixView = camera.getViewMatrix(player.position, radius);
}

// Start the drag and remember where the mouse is
function onMouseDown(e) {
    mouseDown = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
}

// Stop the drag
function onMouseUp(e) {
    mouseDown = false;
}

// Rotate the camera around the player while the mouse is dragged
// We change only the camera, the balls stay where they are
function onMouseMove(e) {
    if (!mouseDown) {
        return;
    }
    // How many pixels the mouse moved since the last event
    var dx = e.clientX - lastMouseX;
    var dy = e.clientY - lastMouseY;

    // Moving left or right turns the camera around the player
    camera.yaw += dx * MOUSE_SENSITIVITY;

    // Moving up or down raises or lowers the camera, but only between the limits
    camera.heightFactor -= dy * HEIGHT_SENSITIVITY;
    camera.heightFactor = Math.min(Math.max(camera.heightFactor, CAMERA_HEIGHT_MIN), CAMERA_HEIGHT_MAX);

    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
}

// Put SPHERE_COUNT balls at random places on the plane, no two of them can touch
// We pick a random place and radius, if it touches another ball we throw it away and try again
function placeSpheres() {
    spheres = [];
    var attempts = 0;
    while (spheres.length < SPHERE_COUNT && attempts < MAX_ATTEMPTS) {
        attempts++;
        var r = SPHERE_MIN_RADIUS + Math.random() * (SPHERE_MAX_RADIUS - SPHERE_MIN_RADIUS);
        var angle = Math.random() * 2.0 * Math.PI;
        // sqrt() spreads the balls evenly, without it most of them end up near the centre
        var dist = Math.sqrt(Math.random()) * (SKY_RADIUS - PLAY_MARGIN - r);
        // Turn the angle and distance into x and z on the plane
        var x = dist * Math.cos(angle);
        var z = dist * Math.sin(angle);
        // y is the radius so the ball sits on the plane, not inside it
        var y = r;
        // New ball to check
        var candidate = new Sphere(vec3(x, y, z), r);

        // The start position of the player must stay empty
        var free = !candidate.intersects(vec3(0.0, PLAYER_RADIUS, 0.0), PLAYER_RADIUS + START_GAP);
        for (var k = 0; free && k < spheres.length; k++) {
            if (candidate.intersects(spheres[k].position, spheres[k].radius)) {
                free = false;
            }
        }
        if (free) {
            spheres.push(candidate);
        }
    }
    console.log("placeSpheres: " + spheres.length + " spheres after " + attempts + " attempts");
}

// pass the object's model-view matrix to the shader
function setModelView(modelMatrix) {
    matrixModelview = mult(matrixView, modelMatrix);
    // Send the model-view matrix to the shader
    gl.uniformMatrix4fv(uModelView, false, flatten(matrixModelview));
}

function render() {
    // Time since the last frame in seconds, not bigger than MAX_DT
    var now = Date.now();
    var dt = Math.min((now - lastTime) / 1000.0, MAX_DT);
    lastTime = now;

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    transform();
    gl.uniformMatrix4fv(uProjection, false, flatten(matrixProjection));

    // The plane vertices in world coordinates
    setModelView(mat4());
    planeMesh.draw();

    // Draw all the random balls
    for (var i = 0; i < spheres.length; i++) {
        spheres[i].draw();
    }

    // Draw the katamari after the other balls
    player.draw();

    requestAnimFrame(render);
}