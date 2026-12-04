/*
    CSCI 2408 Computer Graphics Fall 2025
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
var uNormalMatrix;
var uLightPosition;
var uAmbientProduct;
var uDiffuseProduct;
var uSpecularProduct;
var uShininess;
var uImage0;
var uUseLighting;

// Meshes for the unit sphere and the ground plane
var sphereMesh;
var planeMesh;

// All random balls lying on the plane
var spheres = [];

// Sky sphere
var skySphere;

// WebGL texture objects, same order as TEXTURE_FILES
var textures = [];

// 64 x 64 checkerboard
var texArray;

// Number of loaded textures
var texturesLoaded = 0;

// The katamari ball and the third-person camera
var player;
var camera;

// Check if the mouse button is pressed
var mouseDown = false;

// Mouse position in the last event, in pixels
var lastMouseX = 0;
var lastMouseY = 0;

// Keys that are held down now, for example keysDown["w"] is true while W is pressed
var keysDown = {};

// Fixed light in world coordinates, w = 1 means it is a point light
var lightPosition = vec4(30.0, 40.0, 20.0, 1.0);
// Colours of the light
var lightAmbient = vec4(0.25, 0.25, 0.25, 1.0);
var lightDiffuse = vec4(1.0, 1.0, 1.0, 1.0);
var lightSpecular = vec4(1.0, 1.0, 1.0, 1.0);

var sunAngle = 0.3;//0=sunrise, PI/2 = noon, PI = sunset

// Time of the previous frame in milliseconds
var lastTime = 0;

// Limit dt(in sec) so objects don't jump when we return to the tab
const MAX_DT = 0.05;

const SPHERE_STACKS = 24; // bands from top to bottom
const SPHERE_SLICES = 48; // division around y-axis

// Size of the scene in metres, the sky later will have the same radius
const SKY_RADIUS = 60.0;

// Parameters for the sun's 60-second orbit and color change.
const SUN_SPEED = 2.0 * Math.PI / 60.0;
const SUN_DISTANCE = 0.8 * SKY_RADIUS;
const SUN_TILT = 15.0;
const SUN_COLOR_LOW = vec4(1.0, 0.55, 0.25, 1.0);
const SUN_COLOR_HIGH = vec4(1.0, 1.0, 0.95, 1.0);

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

const TEXTURE_FILES = [
    "textures/nat-grass.bmp",
    "textures/nat-cloudsky.bmp",
    "textures/art-satin-red.bmp",
    "textures/nat-water.bmp",
    "textures/nat-marble.bmp",
    "textures/4-black-dots.bmp",
    "textures/nat-cowspots.bmp",
    "textures/art-circuit.bmp"
];

// Index of each texture in TEXTURE_FILES
const GRASS_TEXTURE = 0;
const SKY_TEXTURE = 1;
const PLAYER_TEXTURE = 2;

// The balls pick a random texture from this index to the end
const FIRST_BALL_TEXTURE = 3;

// Grass texture repeats
const PLANE_TILES = 12;

// Stop trying after this many random positions
const MAX_ATTEMPTS = 10000;

// Third-person camera variables
// FOVY 60 keeps the ball at the bottom centre and reduces edge distortion compared to 90.
const FOVY = 60.0;

// Near clipping plane in ball radii, it grows with the katamari
const NEAR_FACTOR = 0.1;

// Far clipping plane in metres, must be bigger than the sky so we can see all of it
const FAR = 3.0 * SKY_RADIUS;

// Maximum camera distance from the scene centre
const CAMERA_MAX_FRACTION = 0.95;

// How far behind the ball the camera is, in ball radii
const CAMERA_DISTANCE = 6.0;

// How high above the ball the camera is, in ball radii
const CAMERA_HEIGHT = 4.0;

// How far in front of the ball the camera looks, in ball radii
const CAMERA_AHEAD = 6.0;


// Degrees the camera turns for each pixel the mouse moves left or right
const MOUSE_SENSITIVITY = 0.3;

// Change of camera height (in ball radii) for each pixel the mouse moves up or down
const HEIGHT_SENSITIVITY = 0.01;

// Lowest camera height, so the camera stays above the ground
const CAMERA_HEIGHT_MIN = 1.5;
// Highest camera height, so the camera never looks straight down (lookAt would fail)
const CAMERA_HEIGHT_MAX = 8.0;

// How fast the ball speeds up while a key is held, in m/s^2
const ACCELERATION = 20.0;

// Friction, in 1/s, the speed gets smaller by exp(-FRICTION * dt) every frame
const FRICTION = 1.5;

// Top speed of the ball in m/s
const MAX_SPEED = 10.0;

// Below this speed (m/s) and with no key pressed, the ball stops
const STOP_SPEED = 0.05;

// A ball sticks if its radius is smaller than ATTACH_RATIO * katamari radius
const ATTACH_RATIO = 1.0;

// How much speed is kept after bouncing off a big ball: 0 = no bounce, 1 = full bounce
const RESTITUTION = 0.6;

// How fast the katamari moves to its new height on the ground, in 1/s
const SETTLE_SPEED = 10.0;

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
    // Stop the drag and forget the keys if we switch to another window
    window.onblur = onWindowBlur;

    // Keyboard handlers to move the player
    window.onkeydown = onKeyDown;
    window.onkeyup = onKeyUp;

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
    uNormalMatrix = gl.getUniformLocation(program, "uNormalMatrix");
    uLightPosition = gl.getUniformLocation(program, "uLightPosition");
    uAmbientProduct = gl.getUniformLocation(program, "uAmbientProduct");
    uDiffuseProduct = gl.getUniformLocation(program, "uDiffuseProduct");
    uSpecularProduct = gl.getUniformLocation(program, "uSpecularProduct");
    uShininess = gl.getUniformLocation(program, "uShininess");
    uImage0 = gl.getUniformLocation(program, "uImage0");
    uUseLighting = gl.getUniformLocation(program, "uUseLighting");

    // Fill the default array for texture
    texArray = new Uint8Array(4 * 64 * 64);
    for (var i = 0; i < 64; i++) {
        for (var j = 0; j < 64; j++) {
            for (var k = 0; k < 3; k++) {
                if ((Math.floor(i / 8) + Math.floor(j / 8)) % 2 == 0) {
                    texArray[4 * 64 * i + 4 * j + k] = 255;
                } else {
                    texArray[4 * 64 * i + 4 * j + k] = 0;
                }
            }
            texArray[4 * 64 * i + 4 * j + 3] = 255;
        }
    }

    // We only use texture unit 0
    gl.activeTexture(gl.TEXTURE0);

    // Load all textures before the balls are made, so every ball can get one
    for (var t = 0; t < TEXTURE_FILES.length; t++) {
        textures.push(loadTexture(TEXTURE_FILES[t]));
    }

    // Build meshes and load them into the GPU
    sphereMesh = new Mesh();
    sphereMesh.makeSphere(SPHERE_STACKS, SPHERE_SLICES);
    sphereMesh.loadToGPU();

    planeMesh = new Mesh();
    // Repeat the grass texture
    planeMesh.makePlane(PLANE_HALF_SIZE, PLANE_TILES);
    planeMesh.loadToGPU();

    // Put the random balls on the plane
    placeSpheres();

    // Create the katamari at the start position and the camera behind it
    player = new Player(vec3(0.0, PLAYER_RADIUS, 0.0), PLAYER_RADIUS);
    camera = new Camera();

    // Create the sky sphere
    skySphere = new Sphere(vec3(0.0, 0.0, 0.0), SKY_RADIUS);
    skySphere.texture = textures[SKY_TEXTURE];

    console.log("init... End");
}

// Resize the canvas and viewport to fit the window
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
}

// Create one texture, show the checkerboard first, then the image when the file is loaded
function loadTexture(fileName) {
    var texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, texArray);
    gl.generateMipmap(gl.TEXTURE_2D);

    var image = new Image();
    image.onload = function () {

        // Bind this texture again, because another texture may be bound now
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

        // Make the mipmaps again from the loaded image
        gl.generateMipmap(gl.TEXTURE_2D);

        // Start rendering when all textures are loaded
        texturesLoaded++;
        if (texturesLoaded == TEXTURE_FILES.length) {
            lastTime = Date.now();
            render();
        }
    };

    // The browser blocks the images when the page is opened from file://
    image.onerror = function () {
        alert("Could not load " + fileName + ", open the page with a local server");
    };
    
    image.src = fileName;
    return texture;
}

// Update the projection and view matrices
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

// When the window loses focus we stop the drag and forget all keys
// otherwise the ball would keep moving because the keyup never comes
function onWindowBlur() {
    mouseDown = false;
    keysDown = {};
}

// Remember that a key is pressed
function onKeyDown(e) {
    keysDown[e.key.toLowerCase()] = true;
    // Stop the arrow keys from scrolling the page
    if (e.key.startsWith("Arrow")) {
        e.preventDefault();
    }
}

// Remember that a key is released
function onKeyUp(e) {
    keysDown[e.key.toLowerCase()] = false;
}

// Direction the keys push the player, relative to the camera
// so W always means "away from the camera", even after rotating with the mouse
function getInputDirection() {
    var forward = camera.getForward();
    var right = camera.getRight();
    var direction = vec3(0.0, 0.0, 0.0);

    if (keysDown["w"] || keysDown["arrowup"]) {
        direction = add(direction, forward);
    }
    if (keysDown["s"] || keysDown["arrowdown"]) {
        direction = subtract(direction, forward);
    }
    if (keysDown["d"] || keysDown["arrowright"]) {
        direction = add(direction, right);
    }
    if (keysDown["a"] || keysDown["arrowleft"]) {
        direction = subtract(direction, right);
    }
    return direction;
}

// Game logic for one frame, called in render() before drawing
function update(dt) {
    player.update(dt, getInputDirection());

    // Pick up small balls and bounce off big ones
    checkCollisions();

    // Keep the lowest stuck ball on the ground, this makes the katamari wobble
    player.settleOnGround(dt);

    // Bounce back from the sky
    player.bounceOffSky();

    sunAngle += SUN_SPEED * dt;
    lightPosition = vec4(SUN_DISTANCE * Math.cos(sunAngle), SUN_DISTANCE * Math.sin(sunAngle), SUN_TILT, 1.0);

    var daylight = Math.max(Math.sin(sunAngle), 0.0);

    var sunColor = mix(SUN_COLOR_LOW, SUN_COLOR_HIGH, daylight);//orange when it is near sunset
    lightDiffuse = vec4(daylight * sunColor[0], daylight * sunColor[1], daylight * sunColor[2], 1.0);
    lightSpecular = vec4(daylight, daylight, daylight, 1.0);
}

// Check the katamari and every stuck ball against every free ball
function checkCollisions() {
    var parts = player.getParts();
    // Go backwards, so splice() does not skip the next ball
    for (var i = spheres.length - 1; i >= 0; i--) {
        var s = spheres[i];
        for (var k = 0; k < parts.length; k++) {
            if (s.intersects(parts[k].position, parts[k].radius)) {
                if (s.radius < ATTACH_RATIO * player.effectiveRadius()) {
                    // Small ball: stick it on and remove it from the free balls
                    player.attach(s);
                    spheres.splice(i, 1);
                } else {
                    // Big ball: bounce back
                    player.bounceOff(parts[k], s);
                }
                // This ball is handled, go to the next one
                break;
            }
        }
    }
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

    // Normal matrix is the inverse transpose of the model-view
    // true means we only take the top left 3x3 part
    gl.uniformMatrix3fv(uNormalMatrix, false, flatten(normalMatrix(matrixModelview, true)));
}

// Send the material of the next object to the shader
// mult() of two vec4 multiplies them component by component 
function setMaterial(ambient, diffuse, specular, shininess) {
    gl.uniform4fv(uAmbientProduct, flatten(mult(lightAmbient, ambient)));
    gl.uniform4fv(uDiffuseProduct, flatten(mult(lightDiffuse, diffuse)));
    gl.uniform4fv(uSpecularProduct, flatten(mult(lightSpecular, specular)));
    gl.uniform1f(uShininess, shininess);
}

function render() {
    // Time since the last frame in seconds, not bigger than MAX_DT
    var now = Date.now();
    var dt = Math.min((now - lastTime) / 1000.0, MAX_DT);
    lastTime = now;

    // Move the player before drawing
    update(dt);

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    transform();
    gl.uniformMatrix4fv(uProjection, false, flatten(matrixProjection));

    // The light is fixed in the world, so we move it to camera coordinates with the view matrix only
    gl.uniform4fv(uLightPosition, flatten(mult(matrixView, lightPosition)));

    // Use texture unit 0
    gl.uniform1i(uImage0, 0);

    // Draw the sky without lighting
    gl.uniform1f(uUseLighting, 0.0);
    skySphere.draw();
    gl.uniform1f(uUseLighting, 1.0);

    // Draw the grass
    setMaterial(vec4(0.9, 0.9, 0.9, 1.0), vec4(0.9, 0.9, 0.9, 1.0), vec4(0.1, 0.1, 0.1, 1.0), 5.0);
    gl.bindTexture(gl.TEXTURE_2D, textures[GRASS_TEXTURE]);

    // The plane vertices in world coordinates
    setModelView(mat4());
    planeMesh.draw();

    // Draw all the random balls
    for (var i = 0; i < spheres.length; i++) {
        spheres[i].draw();
    }

    // Draw the katamari after the other balls
    player.draw();

    // Draw the stuck balls, they turn together with the katamari
    for (var k = 0; k < player.attachments.length; k++) {
        var att = player.attachments[k];
        att.sphere.draw(player.getAttachmentModelMatrix(att));
    }

    requestAnimFrame(render);
}