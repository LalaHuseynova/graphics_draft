/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
*/

"use strict";

class Player extends Sphere {
    totalVolume;
    velocity;
    orientation;

    constructor(position, radius) {
        super(position, radius);

        this.totalVolume = 4.0 / 3.0 * Math.PI * Math.pow(radius, 3);

        this.velocity = vec3(0.0, 0.0, 0.0);
        this.orientation = mat4();//at start not turned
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

        var distance = length(this.velocity) * dt;
        if (distance > 0.0) {
            var axis = cross(vec3(0.0, 1.0, 0.0), this.velocity);
            var angle = distance / this.effectiveRadius() * 180.0 / Math.PI;
            // Multiply on the left because the axis is in world coordinates
            this.orientation = mult(rotate(angle, axis), this.orientation);
        }                
    }

    getModelMatrix() {
        return mult(translate(this.position), mult(this.orientation, scalem(this.radius, this.radius, this.radius)));
    }  

    // Radius of a ball with the same volume as the whole katamari.
    effectiveRadius() {
        return Math.cbrt(3.0 * this.totalVolume / (4.0 * Math.PI));
    }
}