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
    
    // Balls stuck to the katamari
    attachments;

    constructor(position, radius) {
        super(position, radius);

        this.totalVolume = 4.0 / 3.0 * Math.PI * Math.pow(radius, 3);

        this.velocity = vec3(0.0, 0.0, 0.0);
        this.orientation = mat4();//at start not turned
        this.attachments = [];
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

    // stick ball s to the katamari
    //  offset is saved in the katamari's own frame, so the ball turns with it
    attach(s) {
        // For a rotation matrix the transpose is the inverse
        var inverse = transpose(this.orientation);
        // w = 0 because it is a direction, not a point
        var offset = mult(inverse, vec4(subtract(s.position, this.position), 0.0));
        this.attachments.push({
            sphere: s,
            localOffset: vec3(offset[0], offset[1], offset[2]),
            // So the texture of the ball does not jump when it sticks
            localRotation: inverse
        });
        // The katamari grows by the volume of the new ball
        this.totalVolume += 4.0 / 3.0 * Math.PI * Math.pow(s.radius, 3);
    }

    // Move ball s straight towards the katamari centre until it touches the core or a stuck ball.
    // Used for balls caught by the pickup zone in checkCollisions(), so they do not float in a gap.
    // The ball moves on the line centre + t * dir. It touches a part when its distance to that
    // part is the sum of both radii: t * t + 2 * b * t + c = 0, where b = dot(centre - part, dir)
    // and c = |centre - part|^2 - (sum of radii)^2. We keep the first contact on the way in.
    pullToSurface(s) {
        var toBall = subtract(s.position, this.position);
        var distance = length(toBall);
        if (distance == 0.0) {
            return;
        }
        // Direction from the katamari centre to the ball (scale, because normalize() changes its input)
        var dir = scale(1.0 / distance, toBall);
        var parts = this.getParts();
        // How far from the centre the ball stops, the core always stops it at the latest
        var stop = 0.0;
        for (var k = 0; k < parts.length; k++) {
            var q = subtract(this.position, parts[k].position);
            var touch = parts[k].radius + s.radius;
            var b = dot(q, dir);
            var disc = b * b - (dot(q, q) - touch * touch);
            // The line misses this part
            if (disc < 0.0) {
                continue;
            }
            var far = -b + Math.sqrt(disc);
            var near = -b - Math.sqrt(disc);
            if (far <= distance) {
                // The ball reaches this part on the way in
                stop = Math.max(stop, far);
            } else if (near <= distance) {
                // The ball already touches this part, it does not need to move
                stop = distance;
            }
        }
        s.position = add(this.position, scale(stop, dir));
    }

    // world position of a stuck ball
    getAttachmentPosition(att) {
        // Turn the offset with the katamari, then add the katamari position
        var offset = mult(this.orientation, vec4(att.localOffset, 0.0));
        return add(this.position, vec3(offset[0], offset[1], offset[2]));
    }

    // Model matrix of a stuck ball: it turns around the katamari centre
    getAttachmentModelMatrix(att) {
        var r = att.sphere.radius;
        return mult(translate(this.position), mult(this.orientation, mult(translate(att.localOffset), mult(att.localRotation, scalem(r, r, r)))));
    }

    // The core and all stuck balls as position, radius in world coordinates
    getParts() {
        var parts = [{ position: this.position, radius: this.radius }];
        for (var k = 0; k < this.attachments.length; k++) {
            parts.push({ position: this.getAttachmentPosition(this.attachments[k]), radius: this.attachments[k].sphere.radius });
        }
        return parts;
    }

    // Bounce off a big ball s that touches part
    bounceOff(part, s) {
        // Direction from the big ball to our part
        var n = subtract(part.position, s.position);
        //  katamari stays on the ground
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
    }

    // kept the lowest ball on the grass so the katamari goes up and down when it rolls
    settleOnGround(dt) {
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
            // In the air: come down only part of the way each frame, so it is smooth
            this.position[1] -= lowest * Math.min(1.0, SETTLE_SPEED * dt);
        }
    }

    boundingRadius() {
        var result = this.radius;
        for (var k = 0; k < this.attachments.length; k++) {
            var att = this.attachments[k];
            result = Math.max(result, length(att.localOffset) + att.sphere.radius);
        }
        return result;
    }

    // bounce off the inside of the sky sphere (its centre is at the origin)
    bounceOffSky() {
        // How far from the centre the katamari reaches
        var reach = length(this.position) + this.boundingRadius();
        // Flat direction back to the centre
        var n = vec3(-this.position[0], 0.0, -this.position[2]);

        // Only if we touch the sky, and n is not zero 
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
    }

    // Radius of a ball with the same volume as the whole katamari.
    effectiveRadius() {
        return Math.cbrt(3.0 * this.totalVolume / (4.0 * Math.PI));
    }
}