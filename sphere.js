/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
*/

"use strict";

// Sphere class for every ball in the scene.Each ball uses the shared sphere mesh with its own position and size.
class Sphere {
    position;
    radius;

    materialAmbient;
    materialDiffuse;
    materialSpecular;
    shininess; //higher shininess makes highlights smaller and sharper.

    // WebGL texture of the ball
    texture;

    constructor(position, radius) {
        this.position = position;
        this.radius = radius;

        // Random colour, mixed with white so it does not make the texture too dark
        var colour = vec4(Math.random(), Math.random(), Math.random(), 1.0);
        this.materialAmbient = mix(vec4(1.0, 1.0, 1.0, 1.0), colour, 0.3);
        this.materialDiffuse = this.materialAmbient;
        this.materialSpecular = vec4(0.6, 0.6, 0.6, 1.0);
        // Each sphere has 50/50 chance of being matte or glossy.
        if (Math.random() < 0.5) {
            this.shininess = 5.0 + Math.random() * 5.0;
        } else {
            this.shininess = 80.0 + Math.random() * 40.0;
        }

        // Random texture from the ball textures (from FIRST_BALL_TEXTURE to the end of the list)
        this.texture = textures[FIRST_BALL_TEXTURE + Math.floor(Math.random() * (textures.length - FIRST_BALL_TEXTURE))];
    }

    getModelMatrix() {
        return mult(translate(this.position), scalem(this.radius, this.radius, this.radius));
    }

    intersects(otherPosition, otherRadius) {
        var distance = length(subtract(this.position, otherPosition)); //distance between 2 centers
        var minDistance = this.radius + otherRadius;
        return distance < minDistance;
    }

    // Draw this ball's position and size by default()-if no modelMatrix given
    draw(modelMatrix) {
        if (modelMatrix === undefined) {
            modelMatrix = this.getModelMatrix();
        }
        setMaterial(this.materialAmbient, this.materialDiffuse, this.materialSpecular, this.shininess);
        // Use the texture of this ball
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        setModelView(modelMatrix);
        sphereMesh.draw();
    }
}
