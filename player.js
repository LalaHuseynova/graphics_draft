/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
*/

"use strict";

class Player extends Sphere {
    totalVolume;
    velocity;
    // Rotation of the ball collected while it rolls
    orientation;

    constructor(position, radius) {
        super(position, radius);

        this.totalVolume = 4.0 / 3.0 * Math.PI * Math.pow(radius, 3);

        this.velocity = vec3(0.0, 0.0, 0.0);

        // At the start the ball is not turned
        this.orientation = mat4();

        // Use a white material so the red satin texture keeps its color.
        this.materialAmbient = vec4(1.0, 1.0, 1.0, 1.0);
        this.materialDiffuse = this.materialAmbient;
        this.materialSpecular = vec4(1.0, 1.0, 1.0, 1.0);
        this.shininess = 60.0;
        this.texture = textures[PLAYER_TEXTURE];//red
    }

    // dt is the time step in seconds, direction is where the keys push it (can be zero)
    update(dt, direction) {
        // We check the length first, because normalize() of a zero vector gives NaN
        if (length(direction) > 0.0) {
            this.velocity = add(this.velocity, scale(ACCELERATION * dt, normalize(direction)));
        }

        // exp() gives the same result for any frame rate
        this.velocity = scale(Math.exp(-FRICTION * dt), this.velocity);

        if (length(this.velocity) < STOP_SPEED && length(direction) == 0.0) {
            this.velocity = vec3(0.0, 0.0, 0.0);
        }

        if (length(this.velocity) > MAX_SPEED) {
            this.velocity = scale(MAX_SPEED / length(this.velocity), this.velocity);
        }

        this.position = add(this.position, scale(dt, this.velocity));

        // Rolling without slipping: the ball turns by distance / radius radians
        var distance = length(this.velocity) * dt;
        // If the ball does not move there is no axis, so we skip it
        if (distance > 0.0) {
            // The axis is perpendicular to up and to the direction of motion
            var axis = cross(vec3(0.0, 1.0, 0.0), this.velocity);
            // rotate() wants degrees, not radians
            var angle = distance / this.effectiveRadius() * 180.0 / Math.PI;
            // Multiply on the left because the axis is in world coordinates
            this.orientation = mult(rotate(angle, axis), this.orientation);
        }
    }

    // Same as Sphere, but the ball is also turned by its orientation
    getModelMatrix() {
        return mult(translate(this.position), mult(this.orientation, scalem(this.radius, this.radius, this.radius)));
    }

    // Radius of a ball with the same volume as the whole katamari.
    // The camera moves back as the katamari grows.
    effectiveRadius() {
        return Math.cbrt(3.0 * this.totalVolume / (4.0 * Math.PI));
    }
}