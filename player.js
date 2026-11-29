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

    constructor(position, radius) {
        // Call the Sphere constructor to set position and radius
        super(position, radius);

        // Volume of a sphere is 4/3 * PI * r^3
        this.totalVolume = 4.0 / 3.0 * Math.PI * Math.pow(radius, 3);
    }

    // Radius of a ball with the same volume as the whole katamari.
    // The camera moves back as the katamari grows.
    effectiveRadius() {
        return Math.cbrt(3.0 * this.totalVolume / (4.0 * Math.PI));
    }
}
