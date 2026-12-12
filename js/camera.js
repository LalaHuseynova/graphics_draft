/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/

"use strict";

// camera follows the player from behind and above
class Camera {
    
    // camere rotation around Y axis in degrees
    // at 0 degrees, camera looks towards -Z
    yaw;
    heightFactor;
    distanceFactor;
    aheadFactor;

    // camera position in the world coordinates, saved every frame
    eye;

    constructor() {
        this.yaw = 0.0;
        this.heightFactor = CAMERA_HEIGHT;
        this.distanceFactor = CAMERA_DISTANCE;
        this.aheadFactor = CAMERA_AHEAD;
        this.eye = vec3(0.0, 0.0, 0.0);
    }

    // get forward direction based on camera rotation
    getForward() {
        var angle = radians(this.yaw);
        // yaw starts at -Z, so the angle from +X is yaw - 90°.
        // x = cos(yaw - 90°) = sin(yaw)
        // z = sin(yaw - 90°) = -cos(yaw)

        // y is 0 because movement is on the XZ plane
        return vec3(Math.sin(angle), 0.0, -Math.cos(angle));
    }

    //get the right direction for the A and D keys
    getRight() {
        var angle = radians(this.yaw);
        return vec3(Math.cos(angle), 0.0, Math.sin(angle));
    }

    // calculate the view matrix based on  player position and size
    getViewMatrix(target, radius) {
        var forward = this.getForward();

        // move the camera behind the player
        var back = scale(-this.distanceFactor * radius, forward);

        // move the camera higher as the player grows
        var up = vec3(0.0, this.heightFactor * radius, 0.0); 

        // calcualte camera position
        var eye = add(target, add(back, up));

         // camera looks a little ahead of the player
        var at = add(target, scale(this.aheadFactor * radius, forward));

        // Keep the camera inside the sky sphere
        if (length(eye) > CAMERA_MAX_FRACTION * SKY_RADIUS) {
            eye = scale(CAMERA_MAX_FRACTION * SKY_RADIUS / length(eye), eye);
        }
        // save the camera position for ball transparency
        this.eye = eye;

        // y axis is the up direction of the camera
        return lookAt(eye, at, vec3(0.0, 1.0, 0.0));
    }

    // Calculate ball opacity,  1 = visible, 0 = invisible
    getBallAlpha(s, radius) {
        // hide the ball before the camera clips it
        var nearClip = NEAR_CORNER_FACTOR * NEAR_FACTOR * radius;

        // distance from the camera to the ball's surface, minus the near plane margin
        var distance = length(subtract(s.position, this.eye)) - s.radius - nearClip;
        // keep alpha between 0 and 1
        return Math.min(Math.max(distance / FADE_DISTANCE, 0.0), 1.0);
    }
}
