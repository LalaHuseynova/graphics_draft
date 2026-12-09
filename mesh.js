/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
*/

"use strict";

// Mesh class to store the triangles of a shape and their WebGL buffers
class Mesh {
    // Arrays to store vertex data, every 3 vertices make one triangle
    vertices;
    normals;
    texCoords; 

    // WebGL buffers for the vertex data
    bufferVertexId;
    bufferNormalId;
    bufferTexCoordId;

    constructor() {
        this.vertices = new Array();
        this.normals = new Array();
        this.texCoords = new Array();
    }

    // Create a unit sphere centered at the origin
    makeSphere(stacks, slices) {
        for (var i = 0; i < stacks; i++) {
            for (var j = 0; j < slices; j++) {
                // Split each quad of the grid into two triangles
                this.#addSpherePoint(i,j,stacks, slices);
                this.#addSpherePoint(i + 1, j, stacks, slices);
                this.#addSpherePoint(i + 1, j + 1, stacks, slices);
                this.#addSpherePoint(i, j, stacks, slices);
                this.#addSpherePoint(i + 1, j + 1, stacks, slices);
                this.#addSpherePoint(i, j + 1, stacks, slices);
            }
        }
    }

    // Add a point of the sphere grid
    #addSpherePoint(i, j, stacks, slices) {
        // Latitude angle from the top
        var theta = i * Math.PI / stacks;
        // Longitude angle around the y-axis
        var phi = j * 2.0 * Math.PI / slices;
        var x = Math.sin(theta) * Math.cos(phi);
        var y = Math.cos(theta);
        var z = Math.sin(theta) * Math.sin(phi);
        this.vertices.push(vec4(x, y, z, 1.0));

        // Use sphere's position as its normal
        this.normals.push(vec3(x, y, z));
        this.texCoords.push(vec2(j / slices, i / stacks));
    }

    // Create the sky: only the upper half of a unit sphere, the lower half is under the grass.
    // v goes from 0 at the top to 1 at the horizon, u from 0 to 1 around the y-axis,
    // the same mapping makeCloudTexture() in katamari-C2.js uses to make the clouds.
    makeSkySphere(stacks, slices) {
        for (var i = 0; i < stacks; i++) {
            for (var j = 0; j < slices; j++) {
                // Same two triangles per quad as in makeSphere
                this.#addSkyPoint(i, j, stacks, slices);
                this.#addSkyPoint(i + 1, j, stacks, slices);
                this.#addSkyPoint(i + 1, j + 1, stacks, slices);
                this.#addSkyPoint(i, j, stacks, slices);
                this.#addSkyPoint(i + 1, j + 1, stacks, slices);
                this.#addSkyPoint(i, j + 1, stacks, slices);
            }
        }
    }

    // Add a point of the sky grid
    #addSkyPoint(i, j, stacks, slices) {
        // Latitude angle from the top, only down to the horizon (90 degrees)
        var theta = i * 0.5 * Math.PI / stacks;
        // Longitude angle around the y-axis
        var phi = j * 2.0 * Math.PI / slices;
        var x = Math.sin(theta) * Math.cos(phi);
        var y = Math.cos(theta);
        var z = Math.sin(theta) * Math.sin(phi);
        this.vertices.push(vec4(x, y, z, 1.0));

        // The sky is not lit, but the shader still needs a normal
        this.normals.push(vec3(x, y, z));
        this.texCoords.push(vec2(j / slices, i / stacks));
    }

    // Create the stars: random points on the upper half of a unit sphere, drawn with gl.POINTS.
    // The texture coordinate of each star uses the same mapping as makeSkySphere,
    // so the shader can read the cloud texture there and hide stars behind clouds.
    // A star has no surface to light, so its normal is not needed: normal.x holds its brightness.
    makeStars(count) {
        for (var k = 0; k < count; k++) {
            // y from 0.03 to 1: uniform y gives the same number of stars everywhere on the sphere
            var y = 0.03 + 0.97 * Math.random();
            var phi = Math.random() * 2.0 * Math.PI;
            var r = Math.sqrt(1.0 - y * y);
            var x = r * Math.cos(phi);
            var z = r * Math.sin(phi);
            this.vertices.push(vec4(x, y, z, 1.0));

            // Many faint stars and a few bright ones
            var brightness = 0.25 + 0.75 * Math.pow(Math.random(), 4.0);
            this.normals.push(vec3(brightness, 0.0, 0.0));

            // theta is the angle from the top, as in #addSkyPoint
            var theta = Math.acos(y);
            this.texCoords.push(vec2(phi / (2.0 * Math.PI), theta / (0.5 * Math.PI)));
        }
    }

    // Create a flat square plane on the ground(y = 0)
    makePlane(halfSize, tiles) {
        var corners = [
            vec4(-halfSize, 0.0, -halfSize, 1.0),
            vec4(-halfSize, 0.0, halfSize, 1.0),
            vec4(halfSize, 0.0, halfSize, 1.0),
            vec4(halfSize, 0.0, -halfSize, 1.0)
        ];
        var uvs = [vec2(0.0, 0.0), vec2(0.0, tiles), vec2(tiles, tiles), vec2(tiles, 0.0)];
       // Create two triangles using the corners
        var order = [0, 1, 2, 0, 2, 3];
        for (var k = 0; k < order.length; k++) {
            this.vertices.push(corners[order[k]]);
            // All normals of the plane point up
            this.normals.push(vec3(0.0, 1.0, 0.0));
            this.texCoords.push(uvs[order[k]]);
        }
    }


    loadToGPU() {
        // Create and initalize a WebGL buffer for the vertex positions
        this.bufferVertexId = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufferVertexId);
        gl.bufferData(gl.ARRAY_BUFFER, flatten(this.vertices), gl.STATIC_DRAW);

        // Load the vertex normal data into the GPU
        this.bufferNormalId = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufferNormalId);
        gl.bufferData(gl.ARRAY_BUFFER, flatten(this.normals), gl.STATIC_DRAW);

        // Load the vertex texture coordinate data into the GPU
        this.bufferTexCoordId = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufferTexCoordId);
        gl.bufferData(gl.ARRAY_BUFFER, flatten(this.texCoords), gl.STATIC_DRAW);
    }

    // Connect the mesh buffers to the shader and draw the mesh.
    // mode is optional: gl.TRIANGLES if it is not given, gl.POINTS for the stars
    draw(mode) {
        if (mode === undefined) {
            mode = gl.TRIANGLES;
        }
       // Connect vertex positions to the shader
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufferVertexId);
        gl.vertexAttribPointer(aPosition, 4, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(aPosition);

        // Bind vertex normal buffer to the shader attribute
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufferNormalId);
        gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(aNormal);

        // skip texure coordinates if the attribute is not used by the shader
        if (aTexCoord != -1) {
            gl.bindBuffer(gl.ARRAY_BUFFER, this.bufferTexCoordId);
            gl.vertexAttribPointer(aTexCoord, 2, gl.FLOAT, false, 0, 0);
            gl.enableVertexAttribArray(aTexCoord);
        }

        // Render primitives from the array data
        gl.drawArrays(mode, 0, this.vertices.length);
    }
}