/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/

"use strict";

// Player class inherits from the Sphere class
class Player extends Sphere {
    totalVolume;
    velocity;
    orientation;

    // store the balls attached to the player
    attachments;

    constructor(position, radius) {
        super(position, radius);

        // calculate the initial volume of the player
        this.totalVolume = 4.0 / 3.0 * Math.PI * Math.pow(radius, 3);

        // At the beginning the player is not moving or rotated
        this.velocity = vec3(0.0, 0.0, 0.0);
        this.orientation = mat4();
        this.attachments = [];

        // Use white material to keep the original texture colour
        this.materialAmbient = vec4(1.0, 1.0, 1.0, 1.0);
        this.materialDiffuse = this.materialAmbient;
        this.materialSpecular = vec4(1.0, 1.0, 1.0, 1.0);
        this.shininess = 60.0;

        // Use the red satin texture for the player
        this.texture = textures[PLAYER_TEXTURE];
    }

    // Update player movement and rotation,  dt is the time between frames
    update(dt, direction) {

        // Increase velocity in the direction of movement
        // check the length because we cannot normalize a zero vector
        if (length(direction) > 0.0) {
            this.velocity = add(this.velocity, scale(ACCELERATION * dt, normalize(direction)));
        }

        // Slow down the player using friction and dt
        this.velocity = scale(Math.exp(-FRICTION * dt), this.velocity);

        // Stop the player if the speed is small and no key is pressed
        if (length(this.velocity) < STOP_SPEED && length(direction) == 0.0) {
            this.velocity = vec3(0.0, 0.0, 0.0);
        }

        // limit the maximum speed of the player
        if (length(this.velocity) > MAX_SPEED) {
            this.velocity = scale(MAX_SPEED / length(this.velocity), this.velocity);
        }

        // Update position based on velocity and time
        this.position = add(this.position, scale(dt, this.velocity));

        // Calculate the distance travelled
        var distance = length(this.velocity) * dt;

        // Rotate the player only when it is moving
        if (distance > 0.0) {


            // Find the rotation axis using the up vector and velocity
            var axis = cross(vec3(0.0, 1.0, 0.0), this.velocity);

            // Calculate the rotation angle in degrees
            var angle = distance / this.effectiveRadius() * 180.0 / Math.PI;

            // Multiply from the left because the axis is in world coordinates
            this.orientation = mult(rotate(angle, axis), this.orientation);
        }
    }

    // Scale, rotate and move the player to its position
    getModelMatrix() {
        return mult(translate(this.position), mult(this.orientation, scalem(this.radius, this.radius, this.radius)));
    }

    // Attach a new ball to the player
    // part = 0 for the core, otherwise the index of the attached ball + 1
    attach(s, part) {
        // For rotation matrices, transpose gives the inverse
        var inverse = transpose(this.orientation);

        // find the ball's offset relative to the player
        // use w = 0 because it is a direction, not a position
        var offset = mult(inverse, vec4(subtract(s.position, this.position), 0.0));

        var localOffset = vec3(offset[0], offset[1], offset[2]);

        // centre and radius of what the ball sticks to: the core or another stuck ball
        var centre = vec3(0.0, 0.0, 0.0);
        var partRadius = this.radius;
        if (part > 0) {
            centre = this.attachments[part - 1].localOffset;
            partRadius = this.attachments[part - 1].sphere.radius;
        }

        // pull the ball in so it sinks a little, instead of only touching the surface
        var toBall = subtract(localOffset, centre);
        var stickDistance = (partRadius + s.radius) - STICK_DEPTH * Math.min(partRadius, s.radius);
        if (length(toBall) > stickDistance) {
            localOffset = add(centre, scale(stickDistance / length(toBall), toBall));
        }

        // save the attached ball with its local offset and rotation
        this.attachments.push({
            sphere: s,
            localOffset: localOffset,

            // what the ball is stuck to: -1 is the core, otherwise the index of another stuck ball
            parent: part - 1,

            // keep the texture from suddenly rotating when the ball attaches
            localRotation: inverse
        });

        // add the volume of the new ball to the total volume
        this.totalVolume += 4.0 / 3.0 * Math.PI * Math.pow(s.radius, 3);

        // The core grows to CORE_GROW of the katamari radius, but it never gets smaller
        var oldRadius = this.radius;
        this.radius = Math.max(this.radius, CORE_GROW * this.effectiveRadius());

        // Move attached balls as the core grows so they stay connected.
        // Balls attached to other balls move with their parent.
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

    // calculate the world position of an attached ball
    getAttachmentPosition(att) {
        // rotate the offset based on the player's rotation
        var offset = mult(this.orientation, vec4(att.localOffset, 0.0));

        // Add the player's position to the rotated offset
        return add(this.position, vec3(offset[0], offset[1], offset[2]));
    }

    // caluclate the model matrix of an attached ball
    getAttachmentModelMatrix(att) {
        var r = att.sphere.radius;

        // Make the attached ball move and rotate with the player
        return mult(translate(this.position), mult(this.orientation, mult(translate(att.localOffset), mult(att.localRotation, scalem(r, r, r)))));
    }

    // Get the position and radius of the main ball and attached balls
    getParts() {
        var parts = [{ position: this.position, radius: this.radius }];

        // Add the position and radius of each attached ball
        for (var k = 0; k < this.attachments.length; k++) {
            parts.push({ position: this.getAttachmentPosition(this.attachments[k]), radius: this.attachments[k].sphere.radius });
        }

        return parts;
    }

    // Calculate the radius of a sphere with the same total volume
    effectiveRadius() {
        return Math.cbrt(3.0 * this.totalVolume / (4.0 * Math.PI));
    }
}