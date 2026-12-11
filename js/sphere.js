/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/

"use strict";

// All balls use the same mesh but have different positions and sizes
class Sphere {
    position;
    radius;

    // Material variables for lighting
    materialAmbient;
    materialDiffuse;
    materialSpecular;
    shininess;
    texture;

    constructor(position, radius) {

        // set the position and size of the ball
        this.position = position;
        this.radius = radius;

        // generate random colours for each ball
        var colour = vec4(Math.random(), Math.random(), Math.random(), 1.0);
        this.materialAmbient = vec4(Math.random(), Math.random(), Math.random(), 1.0);

        // Use the same colour for ambient and diffuse lighting
        this.materialDiffuse = this.materialAmbient;
        this.materialSpecular = vec4(0.6, 0.6, 0.6, 1.0);

        // each ball has a 50% chance of being matte or glossy
        // low shininess gives wider highlights high shininess gives sharper ones
        if (Math.random() < 0.5) {
            this.shininess = 5.0 + Math.random() * 5.0;
        } else {
            this.shininess = 80.0 + Math.random() * 40.0;
        }

        // choose a random texture from the available ball textures
        // we skip textures that belong to the grass, sky and player
        this.texture = textures[FIRST_BALL_TEXTURE + Math.floor(Math.random() * (textures.length - FIRST_BALL_TEXTURE))];
    }

    // model matrix using the sphere's position and radius
    getModelMatrix() {

        // Set size of the sphere first after move it to its position
        return mult(translate(this.position), scalem(this.radius, this.radius, this.radius));
    }

    // check if this ball intersects with another ball or not
    intersects(otherPosition, otherRadius) {

        // find the distance between the centers of two balls
        var distance = length(subtract(this.position, otherPosition));

        // add the radii of both balls
        var minDistance = this.radius + otherRadius;

        // balls intersect if the distance is smaller than the sum of radii
        return distance < minDistance;
    }

    // Draw the ball
    draw(modelMatrix) {

        // if no model matrix is given- calculate it
        if (modelMatrix === undefined) {
            modelMatrix = this.getModelMatrix();
        }

        // set the material variables before drawing the sphere
        setMaterial(this.materialAmbient, this.materialDiffuse, this.materialSpecular, this.shininess);

        // bind the texture that belongs to this ball
        gl.bindTexture(gl.TEXTURE_2D, this.texture);

        setModelView(modelMatrix);

        // draw the ball using the shared sphere mesh
        sphereMesh.draw();
    }
}