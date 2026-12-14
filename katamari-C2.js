/*
    CSCI 2408 Computer Graphics Fall 2025
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2) 
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/
"use strict";

var canvas;
var gl;
var program;

// camera space to clip space
var matrixProjection = mat4(); 
// world to camera space
var matrixView = mat4(); 
// matrixView * model matrix
var matrixModelview = mat4(); 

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
var uAlpha;

// Meshes for the unit sphere and the ground plane
var sphereMesh;
var planeMesh;

// All random balls lying on the plane
var spheres = [];
var textures = [];

// 64 x 64 checkerboard
var texArray;

// Number of loaded textures
var texturesLoaded = 0;

// The katamari ball and the third-person camera
var player;
var camera;

var sizeDisplay;

// Light in world coordinates, w = 1 means it is a point light
var lightPosition = vec4(30.0, 40.0, 20.0, 1.0);

// Colours of the light
var lightAmbient = vec4(0.25, 0.25, 0.25, 1.0);
var lightDiffuse = vec4(1.0, 1.0, 1.0, 1.0);
var lightSpecular = vec4(1.0, 1.0, 1.0, 1.0);

// Time of the previous frame in milliseconds
var lastTime = 0;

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

    // track mouse movement and release even outside the canvas
    window.onmouseup = onMouseUp;
    window.onmousemove = onMouseMove;
    // Stop the drag and forget the keys if we switch to another window
    window.onblur = onWindowBlur;

    // Keyboard handlers to move the player
    window.onkeydown = onKeyDown;
    window.onkeyup = onKeyUp;

    // Text element for the katamari size, updated every frame in render()
    sizeDisplay = document.getElementById("size");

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
    uAlpha = gl.getUniformLocation(program, "uAlpha");
    gl.uniform1f(uAlpha, 1.0); // everything is solid at the start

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

    // we only use texture unit 0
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

    // Sky, sun, moon and stars
    initSky();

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

// Game logic for one frame, called in render() before drawing
function update(dt) {
    player.update(dt, getInputDirection());

    checkCollisions();
    player.settleOnGround(dt);
    player.bounceOffSky();

    // Move the sun, then set the sky colours and the light for the new time of day
    updateSky(dt);
}

// Check collisions between the katamari and other balls
function checkCollisions() {
    var parts = player.getParts();

    // loops backwardsballs can be safely removed
    for (var i = spheres.length - 1; i >= 0; i--) {
        var s = spheres[i];
        // Check the main red ball and all attached balls
        for (var k = 0; k < parts.length; k++) {
            if (s.intersects(parts[k].position, parts[k].radius)) {
                // Collect smaller balls and remove them from the free balls
                if (s.radius < ATTACH_RATIO * player.effectiveRadius()) {
                    player.attach(s, k);
                    spheres.splice(i, 1);
                } else {
                    // Bounce back when touching a bigger ball
                    player.bounceOff(parts[k], s);
                }
                // Stop checking this ball after a collision
                break;
            }
        }
    }
}

// Place random balls on the plane without overlapping
function placeSpheres() {
    spheres = [];
    var attempts = 0;
    while (spheres.length < SPHERE_COUNT && attempts < MAX_ATTEMPTS) {
        attempts++;
        // Place all small balls first, then the medium ones, then the big ones
        var size = SPHERE_SIZES[2];
        if (spheres.length < SPHERE_COUNTS[0]) {
            size = SPHERE_SIZES[0];
        } else if (spheres.length < SPHERE_COUNTS[0] + SPHERE_COUNTS[1]) {
            size = SPHERE_SIZES[1];
        }
        var r = size[0] + Math.random() * (size[1] - size[0]);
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

// Multiply light and material colours and send them to the shader
function setMaterial(ambient, diffuse, specular, shininess) {
    gl.uniform4fv(uAmbientProduct, flatten(mult(lightAmbient, ambient)));
    gl.uniform4fv(uDiffuseProduct, flatten(mult(lightDiffuse, diffuse)));
    gl.uniform4fv(uSpecularProduct, flatten(mult(lightSpecular, specular)));
    gl.uniform1f(uShininess, shininess);
}

// Draw balls that become transparent near the camera
function drawFadingBalls(fading) {
    gl.enable(gl.BLEND);
    // mix the ball colour with the scene, but keep the canvas itself solid
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
    gl.depthMask(false);

    // our ball triangles are clockwise, so we hide the back (inner) side
    gl.frontFace(gl.CW);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    for (var i = 0; i < fading.length; i++) {
        var alpha = camera.getBallAlpha(fading[i], player.effectiveRadius());
        if (alpha > 0.0) {
            gl.uniform1f(uAlpha, alpha);
            fading[i].draw();
        }
    }

    // back to normal for the other objects
    gl.uniform1f(uAlpha, 1.0);
    gl.disable(gl.CULL_FACE);
    gl.frontFace(gl.CCW);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
}

function render() {
    var now = Date.now();
    var dt = Math.min((now - lastTime) / 1000.0, MAX_DT);
    lastTime = now;

    // update the player, collisions and the sky before drawing
    update(dt);

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    transform();
    gl.uniformMatrix4fv(uProjection, false, flatten(matrixProjection));

    // Convert the light position from world to camera coordinates
    gl.uniform4fv(uLightPosition, flatten(mult(matrixView, lightPosition)));

    // Use texture unit 0
    gl.uniform1i(uImage0, 0);

    // Draw the sky first 
    drawSky();

    // Draw the grass
    setMaterial(vec4(0.9, 0.9, 0.9, 1.0), vec4(0.9, 0.9, 0.9, 1.0), vec4(0.1, 0.1, 0.1, 1.0), 5.0);
    gl.bindTexture(gl.TEXTURE_2D, textures[GRASS_TEXTURE]);

    // The plane vertices in world coordinates
    setModelView(mat4());
    planeMesh.draw();

    // Draw all the solid balls, keep the ones near the camera for later
    var fading = [];
    for (var i = 0; i < spheres.length; i++) {
        if (camera.getBallAlpha(spheres[i], player.effectiveRadius()) < 1.0) {
            fading.push(spheres[i]);
        } else {
            spheres[i].draw();
        }
    }

    // Draw the katamari after the other balls
    player.draw();

    // Draw the stuck balls, they turn together with the katamari
    for (var k = 0; k < player.attachments.length; k++) {
        var att = player.attachments[k];
        att.sphere.draw(player.getAttachmentModelMatrix(att));
    }    

    // Draw the see-through balls last, so we can see the katamari through them
    drawFadingBalls(fading);

    // show the effective radius and number of collected balls
    sizeDisplay.textContent = "Size: " + player.effectiveRadius().toFixed(2) + " m · balls: " + player.attachments.length;

    requestAnimFrame(render);
}