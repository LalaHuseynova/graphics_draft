/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/

"use strict";

// Mesh class to store the triangles of a shape and their webgl buffers
class Mesh {
    // Arrays to store vertex data- every 3 vertices make one triangle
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

        // sphere's position as its normal
        this.normals.push(vec3(x, y, z));
        this.texCoords.push(vec2(j / slices, i / stacks));
    }
    
    // Create only the upper half of the sphere for the sky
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

        // Theta goes from 0 to 90 degrees for the upper half
        var theta = i * 0.5 * Math.PI / stacks;

        // Longitude angle around the y-axis
        var phi = j * 2.0 * Math.PI / slices;
        var x = Math.sin(theta) * Math.cos(phi);
        var y = Math.cos(theta);
        var z = Math.sin(theta) * Math.sin(phi);
        this.vertices.push(vec4(x, y, z, 1.0));

        // Keep the normals even though the sky does not use lighting
        this.normals.push(vec3(x, y, z));
        this.texCoords.push(vec2(j / slices, i / stacks));
    }

    // Create random stars on the upper half of the sphere
    makeStars(count) {
        for (var k = 0; k < count; k++) {

            // Choose random y and phi to distribute stars evenly
            var y = 0.03 + 0.97 * Math.random();
            var phi = Math.random() * 2.0 * Math.PI;
            var r = Math.sqrt(1.0 - y * y);
            var x = r * Math.cos(phi);
            var z = r * Math.sin(phi);
            this.vertices.push(vec4(x, y, z, 1.0));

            // give stars different brightness levels, with fewer bright stars
            var brightness = 0.25 + 0.75 * Math.pow(Math.random(), 4.0);

            // Store brightness in normal.x
            this.normals.push(vec3(brightness, 0.0, 0.0));

            // Match the sky texture coordinates to hide stars behind clouds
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

    // Connect the mesh buffers to the shader and draw the mesh
    draw(mode) {
        // Use triangles if no mode is given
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