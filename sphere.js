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

    // Material colours of the ball for the lighting
    materialAmbient;
    materialDiffuse;
    materialSpecular;
    // Bigger shininess gives a smaller and sharper highlight
    shininess;

    constructor(position, radius) {
        this.position = position;
        this.radius = radius;

        // Random colour for every ball
        this.materialAmbient = vec4(Math.random(), Math.random(), Math.random(), 1.0);
        this.materialDiffuse = this.materialAmbient;
        // White highlight
        this.materialSpecular = vec4(0.6, 0.6, 0.6, 1.0);
        // Half of the balls are matte (5 to 10), half are glossy (80 to 120)
        if (Math.random() < 0.5) {
            this.shininess = 5.0 + Math.random() * 5.0;
        } else {
            this.shininess = 80.0 + Math.random() * 40.0;
        }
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
        setModelView(modelMatrix);
        sphereMesh.draw();
    }
}
