/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/

"use strict";

// All balls share the same mesh but have different positions and sizes
class Sphere {
    position;
    radius;

    // Material properties for lighting
    materialAmbient;
    materialDiffuse;
    materialSpecular;
    shininess;
    texture;

    constructor(position, radius) {

        // Set the ball's position and radius
        this.position = position;
        this.radius = radius;

        // generate random colours
        var colour = vec4(Math.random(), Math.random(), Math.random(), 1.0);
        this.materialAmbient = vec4(0.5 + 0.5 * Math.random(), 0.5 + 0.5 * Math.random(), 0.5 + 0.5 * Math.random(), 1.0);

        // use the same colour for ambient and diffuse lighting
        this.materialDiffuse = this.materialAmbient;
        this.materialSpecular = vec4(0.6, 0.6, 0.6, 1.0);

        // Each ball has an equal chance of being matte or shiny
        // Low shininess gives wider highlights, high shininess gives sharper ones
        if (Math.random() < 0.5) this.shininess = 5.0 + Math.random() * 5.0;
         else this.shininess = 80.0 + Math.random() * 40.0;

        // choose a random texture, excluding the grass and player textures
        this.texture = textures[FIRST_BALL_TEXTURE + Math.floor(Math.random() * (textures.length - FIRST_BALL_TEXTURE))];
    }

    // Calculate the ball's model matrix
    getModelMatrix() {

        // Scale the ball and then move it to its position
        return mult(translate(this.position), scalem(this.radius, this.radius, this.radius));
    }

    // Check if two balls overlap
    intersects(otherPosition, otherRadius) {

        // Distance between the two ball centres
        var distance = length(subtract(this.position, otherPosition));

        // Sum of both radii
        var minDistance = this.radius + otherRadius;

        // Balls overlap if the distance is smaller than the sum of their radii
        return distance < minDistance;
    }

    // Draw the ball
    draw(modelMatrix) {

        // Calculate the model matrix if none is given
        if (modelMatrix === undefined) {
            modelMatrix = this.getModelMatrix();
        }

        // Set the ball's material for lighting
        setMaterial(this.materialAmbient, this.materialDiffuse, this.materialSpecular, this.shininess);
        // Use the ball's texture
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        setModelView(modelMatrix);
        // Draw the ball using the shared sphere mesh
        sphereMesh.draw();
    }
}