/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/

"use strict";

// solve player collisions and keep it on the ground
// bounce back when the player touches a bigger ball
Player.prototype.bounceOff = function(part, s) {

    // direction from the big ball to the part it touches
    var n = subtract(part.position, s.position);

    // katamari stays on the ground
    n[1] = 0.0;

    if (length(n) == 0.0) {
        return;
    }

    n = normalize(n);

    // Speed towards the big ball
    var vn = dot(this.velocity, n);

    // Only bounce if we move into the ball
    if (vn < 0.0) {
        this.velocity = subtract(this.velocity, scale((1.0 + RESTITUTION) * vn, n));
    }

    // Push the katamari out so the balls do not overlap
    var overlap = s.radius + part.radius - length(subtract(part.position, s.position));
    this.position = add(this.position, scale(overlap + 0.01, n));
};

// kept the lowest ball on the grass so the katamari goes up and down when it rolls
Player.prototype.settleOnGround = function(dt) {
    var parts = this.getParts();

    // Find the lowest point of the katamari
    var lowest = parts[0].position[1] - parts[0].radius;

    for (var k = 1; k < parts.length; k++) {
        lowest = Math.min(lowest, parts[k].position[1] - parts[k].radius);
    }

    if (lowest < 0.0) {
        // A ball is under the grass, so lift the katamari up
        this.position[1] -= lowest;

    } else {
        this.position[1] -= lowest * Math.min(1.0, SETTLE_SPEED * dt);
    }
};

// Find the outer radius of the katamari, includes all attached balls
Player.prototype.boundingRadius = function() {
    var result = this.radius;

    for (var k = 0; k < this.attachments.length; k++) {
        var att = this.attachments[k];
        result = Math.max(result, length(att.localOffset) + att.sphere.radius);
    }

    return result;
};

// bounce off the inside of the sky sphere (its centre is at the origin)
Player.prototype.bounceOffSky = function() {

    // How far from the centre the katamari reaches
    var reach = length(this.position) + this.boundingRadius();

    // flat direction back to the centre
    var n = vec3(-this.position[0], 0.0, -this.position[2]);

    // only if we touch the sky, and n is not zero
    if (reach > SKY_RADIUS && length(n) > 0.0) {
        n = normalize(n);

        // Speed towards the sky
        var vn = dot(this.velocity, n);

        // Only bounce if we move into the sky, same formula as bounceOff
        if (vn < 0.0) {
            this.velocity = subtract(this.velocity, scale((1.0 + RESTITUTION) * vn, n));
        }
        // Push the katamari back inside
        this.position = add(this.position, scale(reach - SKY_RADIUS, n));
    }
};