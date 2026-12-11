/*
    CSCI 2408 Computer Graphics Fall 2025
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2) 
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/
"use strict";

var mouseDown = false;

// Mouse position in the last event, in pixels
var lastMouseX = 0;
var lastMouseY = 0;

// on the Azerbaijani layout 
var keysDown = {};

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
    keysDown[e.code] = true;
    
    // Stop the arrow keys from scrolling the page
    if (e.code.startsWith("Arrow")) {
        e.preventDefault();
    }
}

// Remember that a key is released
function onKeyUp(e) {
    keysDown[e.code] = false;
}

// Direction the keys push the player, relative to the camera
// so W always means "away from the camera", even after rotating with the mouse
function getInputDirection() {
    var forward = camera.getForward();
    var right = camera.getRight();
    var direction = vec3(0.0, 0.0, 0.0);

    if (keysDown["KeyW"] || keysDown["ArrowUp"]) {
        direction = add(direction, forward);
    }
    if (keysDown["KeyS"] || keysDown["ArrowDown"]) {
        direction = subtract(direction, forward);
    }
    if (keysDown["KeyD"] || keysDown["ArrowRight"]) {
        direction = add(direction, right);
    }
    if (keysDown["KeyA"] || keysDown["ArrowLeft"]) {
        direction = subtract(direction, right);
    }
    return direction;
}