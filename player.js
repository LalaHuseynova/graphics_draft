/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
*/

"use strict";

// Player class for the katamari ball
// It is a Sphere, so it already has position, radius, getModelMatrix() and draw()
class Player extends Sphere {
    // Volume of the core ball and all attached balls in cubic metres
    totalVolume;

    // Speed and direction of the ball in metres per second
    velocity;

    constructor(position, radius) {
        // Call the Sphere constructor to set position and radius
        super(position, radius);

        // Volume of a sphere is 4/3 * PI * r^3
        this.totalVolume = 4.0 / 3.0 * Math.PI * Math.pow(radius, 3);

        // The ball does not move at the start
        this.velocity = vec3(0.0, 0.0, 0.0);

        // The katamari has its own material and texture, not random ones
        // White material so the red satin texture keeps its colour
        this.materialAmbient = vec4(1.0, 1.0, 1.0, 1.0);
        this.materialDiffuse = this.materialAmbient;
        this.materialSpecular = vec4(1.0, 1.0, 1.0, 1.0);
        this.shininess = 60.0;
        this.texture = textures[PLAYER_TEXTURE];
    }

    // Move the ball for one frame
    // dt is the time step in seconds, direction is where the keys push it (can be zero)
    update(dt, direction) {
        // Speed up in the pressed direction
        // We check the length first, because normalize() of a zero vector gives NaN
        if (length(direction) > 0.0) {
            this.velocity = add(this.velocity, scale(ACCELERATION * dt, normalize(direction)));
        }

        // Friction slows the ball down a little every frame
        // exp() gives the same result for any frame rate
        this.velocity = scale(Math.exp(-FRICTION * dt), this.velocity);

        // Stop completely when it is very slow and no key is pressed
        if (length(this.velocity) < STOP_SPEED && length(direction) == 0.0) {
            this.velocity = vec3(0.0, 0.0, 0.0);
        }

        // Do not go faster than the top speed
        if (length(this.velocity) > MAX_SPEED) {
            this.velocity = scale(MAX_SPEED / length(this.velocity), this.velocity);
        }

        // Slide the ball: new position = old position + velocity * dt
        this.position = add(this.position, scale(dt, this.velocity));
    }

    // Radius of a ball with the same volume as the whole katamari.
    // The camera moves back as the katamari grows.
    effectiveRadius() {
        return Math.cbrt(3.0 * this.totalVolume / (4.0 * Math.PI));
    }
}