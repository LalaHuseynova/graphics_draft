/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
*/

"use strict";

// Third-person view from behind and above, with the ball below screen centre.
class Camera {

    yaw; // rotation around Y in degrees. At 0, forward is -Z
    heightFactor;
    distanceFactor;
    aheadFactor;

    constructor() {
        this.yaw = 0.0;
        this.heightFactor = CAMERA_HEIGHT;
        this.distanceFactor = CAMERA_DISTANCE;
        this.aheadFactor = CAMERA_AHEAD;
    }

    // Forward direction on the XZ plane.
    getForward() {
        var angle = radians(this.yaw);
        // yaw starts at -Z, so the angle from +X is yaw - 90°.
        // x = cos(yaw - 90°) = sin(yaw)
        // z = sin(yaw - 90°) = -cos(yaw)
        return vec3(Math.sin(angle), 0.0, -Math.cos(angle));
    }

    // Used for the A and D keys, and right is 90 degrees clockwise from 'forward'
    getRight() {
        var angle = radians(this.yaw);
        return vec3(Math.cos(angle), 0.0, Math.sin(angle));
    }

    // As the ball grows, move the camera back so the ball looks the same size.
    getViewMatrix(target, radius) {
        var forward = this.getForward();

        var back = scale(-this.distanceFactor * radius, forward);
        // Raise the camera as the ball grows. For lookAt, Y is always up.
        var up = vec3(0.0, this.heightFactor * radius, 0.0); //we use it for eye so we don't write (0,1,0)
        var eye = add(target, add(back, up));
        var at = add(target, scale(this.aheadFactor * radius, forward));

        // Keep the camera inside the sky, otherwise we would see the sky from outside
        if (length(eye) > CAMERA_MAX_FRACTION * SKY_RADIUS) {
            eye = scale(CAMERA_MAX_FRACTION * SKY_RADIUS / length(eye), eye);
        }

        return lookAt(eye, at, vec3(0.0, 1.0, 0.0));
    }
}
