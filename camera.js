/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
*/

"use strict";

// Camera class for the third-person view
// The camera follows the player from behind and above,
// keeping the ball at the bottom centre of the screen
class Camera {

    // Angle around the y-axis in degrees, 0 means looking along -z
    yaw;

    // Height above the ball measured in ball radii
    heightFactor;

    // Distance behind the ball measured in ball radii
    distanceFactor;

    // How far in front of the ball the camera looks measured in ball radii
    aheadFactor;

    constructor() {
        this.yaw = 0.0;
        this.heightFactor = CAMERA_HEIGHT;
        this.distanceFactor = CAMERA_DISTANCE;
        this.aheadFactor = CAMERA_AHEAD;
    }

    // Direction the camera looks along the ground
    getForward() {
        var angle = radians(this.yaw);
        return vec3(Math.sin(angle), 0.0, -Math.cos(angle));
    }

    // Create the view matrix for the player.
    // Scale the camera distances with the radius to keep the ball the same size on screen.
    getViewMatrix(target, radius) {
        var forward = this.getForward();

        // Camera position; go back along forward, then go up
        var back = scale(-this.distanceFactor * radius, forward);
        var up = vec3(0.0, this.heightFactor * radius, 0.0);
        var eye = add(target, add(back, up));

        // Point the camera looks at; in front of the ball
        var at = add(target, scale(this.aheadFactor * radius, forward));

        return lookAt(eye, at, vec3(0.0, 1.0, 0.0));
    }
}