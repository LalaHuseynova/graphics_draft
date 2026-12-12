/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/

"use strict";

// Player class extends the Sphere class
class Player extends Sphere {
    totalVolume;
    velocity;
    orientation;

    // Store collected balls
    attachments;

    constructor(position, radius) {
        super(position, radius);

        // intiial volume of the player
        this.totalVolume = 4.0 / 3.0 * Math.PI * Math.pow(radius, 3);

        // Start without movement or rotation
        this.velocity = vec3(0.0, 0.0, 0.0);
        this.orientation = mat4();
        this.attachments = [];

        // whitw material keeps the original texture colour
        this.materialAmbient = vec4(1.0, 1.0, 1.0, 1.0);
        this.materialDiffuse = this.materialAmbient;
        this.materialSpecular = vec4(1.0, 1.0, 1.0, 1.0);
        this.shininess = 60.0;

        // Red satin texture for the player
        this.texture = textures[PLAYER_TEXTURE];
    }

    // Update movement and rotation using the time between frames
    update(dt, direction) {

        // Increase velocity if there is a movement direction
        // A zero vector cannot be normalized
        if (length(direction) > 0.0) {
            this.velocity = add(this.velocity, scale(ACCELERATION * dt, normalize(direction)));
        }

        // Slow down the player using friction
        this.velocity = scale(Math.exp(-FRICTION * dt), this.velocity);

        // Stop when the speed is low and no key is pressed
        if (length(this.velocity) < STOP_SPEED && length(direction) == 0.0) {
            this.velocity = vec3(0.0, 0.0, 0.0);
        }

        // Limit the player's speed
        if (length(this.velocity) > MAX_SPEED) {
            this.velocity = scale(MAX_SPEED / length(this.velocity), this.velocity);
        }

        // Update the player's position
        this.position = add(this.position, scale(dt, this.velocity));

        // Distance travelled in this frame
        var distance = length(this.velocity) * dt;

        // Rotate the player when it moves
        if (distance > 0.0) {
            // Find the rotation axis
            var axis = cross(vec3(0.0, 1.0, 0.0), this.velocity);

            // Smaller balls rotate more for the same distance
            var angle = distance / this.effectiveRadius() * 180.0 / Math.PI;
            // Apply the new rotation in world coordinates
            this.orientation = mult(rotate(angle, axis), this.orientation);
        }
    }

    // Scale, rotate and position the player
    getModelMatrix() {
        return mult(translate(this.position), mult(this.orientation, scalem(this.radius, this.radius, this.radius)));
    }

    // Attach a new ball to the katamari
    // part = 0 for the main red ball, otherwise the attached ball index + 1
    attach(s, part) {
        // Get the inverse rotation using transpose
        var inverse = transpose(this.orientation);

        // Convert the ball's offset to local coordinates,  w = 0 because the offset is a direction
        var offset = mult(inverse, vec4(subtract(s.position, this.position), 0.0));

        var localOffset = vec3(offset[0], offset[1], offset[2]);

        // Find which ball the new ball attaches to
        var centre = vec3(0.0, 0.0, 0.0);
        var partRadius = this.radius;
        if (part > 0) {
            centre = this.attachments[part - 1].localOffset;
            partRadius = this.attachments[part - 1].sphere.radius;
        }

        // Move the ball inward so it does not just touch the surface
        var toBall = subtract(localOffset, centre);
        var stickDistance = (partRadius + s.radius) - STICK_DEPTH * Math.min(partRadius, s.radius);
        if (length(toBall) > stickDistance) {
            localOffset = add(centre, scale(stickDistance / length(toBall), toBall));
        }

        // Store the new attached ball
        this.attachments.push({
            sphere: s,
            localOffset: localOffset,

            // -1 means attached directly to the main red ball
            parent: part - 1,

            // Keep the original texture rotation when attaching
            localRotation: inverse
        });

        // Add the collected ball's volume
        this.totalVolume += 4.0 / 3.0 * Math.PI * Math.pow(s.radius, 3);

        // Grow katamari ball without making it smaller
        var oldRadius = this.radius;
        this.radius = Math.max(this.radius, CORE_GROW * this.effectiveRadius());

        // Move attached balls as the katamari ball grows
        // Each ball attached to another ball moves with its parent
        var grow = this.radius - oldRadius;
        var moves = [];
        for (var k = 0; k < this.attachments.length; k++) {
            var att = this.attachments[k];
            if (att.parent < 0) {
                moves.push(scale(grow / length(att.localOffset), att.localOffset));
            } else {
                moves.push(moves[att.parent]);
            }
            att.localOffset = add(att.localOffset, moves[k]);
        }
    }

    // Get the world position of an attached ball
    getAttachmentPosition(att) {
        // Rotate the local offset with the player
        var offset = mult(this.orientation, vec4(att.localOffset, 0.0));

        return add(this.position, vec3(offset[0], offset[1], offset[2]));
    }

    // Make the attached ball move and rotate with the player
    getAttachmentModelMatrix(att) {
        var r = att.sphere.radius;

        return mult(translate(this.position), mult(this.orientation, mult(translate(att.localOffset), mult(att.localRotation, scalem(r, r, r)))));
    }

    // Get all ball positions and radii for collision checks
    getParts() {
        var parts = [{ position: this.position, radius: this.radius }];

        for (var k = 0; k < this.attachments.length; k++) {
            parts.push({ position: this.getAttachmentPosition(this.attachments[k]), radius: this.attachments[k].sphere.radius });
        }

        return parts;
    }

    // Radius of a sphere with the same total volume
    effectiveRadius() {
        return Math.cbrt(3.0 * this.totalVolume / (4.0 * Math.PI));
    }
}