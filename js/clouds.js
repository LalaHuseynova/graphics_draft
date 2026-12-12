/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/

"use strict";

// Smooth transition between 0 and 1, also works with reversed edges
function smoothstep(e0, e1, x) {
    var t = Math.min(Math.max((x - e0) / (e1 - e0), 0.0), 1.0);
    return t * t * (3.0 - 2.0 * t);
}

// ---- Cloud texture ----
// The clouds are made with value noise added in several layers (fractal Brownian motion).
// Idea: K. Perlin, "An Image Synthesizer", SIGGRAPH 1985, and
// P. Gonzalez Vivo and J. Lowe, "The Book of Shaders", chapters 11 and 13 (thebookofshaders.com).
// Hash constants from xxHash32 (Y. Collet)

// Generate a value between 0 and 1 based on grid coordinates.
// The same coordinates always produce the same value.
function hash2(ix, iz) {
    var h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967295;
}

// Smooth interpolation between four grid points
function valueNoise(x, z) {

    // find the grid cell containing the point
    var ix = Math.floor(x);
    var iz = Math.floor(z);

    // positon of the point inside the grid cell
    var fx = x - ix;
    var fz = z - iz;

    // smooth the interpolation
    var ux = fx * fx * (3.0 - 2.0 * fx);
    var uz = fz * fz * (3.0 - 2.0 * fz);

    // random values at the four corners
    var a = hash2(ix, iz);
    var b = hash2(ix + 1, iz);
    var c = hash2(ix, iz + 1);
    var d = hash2(ix + 1, iz + 1);
    // mix the four values 
    return (a + (b - a) * ux) * (1.0 - uz) + (c + (d - c) * ux) * uz;
}

// Combine noise layers to add smaller cloud details.
function cloudNoise(x, z, footprint) {
    var sum = 0.0;
    var amplitude = 0.5;
    var frequency = 1.0;
    var total = 0.0;
    for (var i = 0; i < CLOUD_OCTAVES; i++) {
        // reduce tiny details to prevent flickering
        var keep = Math.min(Math.max(1.5 - 2.0 * frequency * footprint, 0.0), 1.0);

        // change each noise layer to create different patterns
        var n = valueNoise(x * frequency + 17.3 * i, z * frequency + 5.1 * i);

         // Add the current noise layer
        sum += amplitude * (keep * n + (1.0 - keep) * 0.5);
        total += amplitude;

        // decrease strength and increase detail for the next layer
        amplitude *= 0.5;
        frequency *= 2.0;
    }

    // normalize
    return sum / total;
}

// Create  cloud texture to fit the sky mesh, clouds look smaller as they get farther away
// Red = cloud density, green = cloud thickness.
function makeCloudTexture() {
    var data = new Uint8Array(4 * CLOUD_TEX_WIDTH * CLOUD_TEX_HEIGHT);

    // angle between rows from the top of the sky to the horizon
    var rowAngle = 0.5 * Math.PI / CLOUD_TEX_HEIGHT;

    for (var row = 0; row < CLOUD_TEX_HEIGHT; row++) {
        var theta = (row + 0.5) * rowAngle;
        var up = Math.cos(theta);
        var out = Math.sin(theta);

        // limit the cloud distance near the horizon
        var t = 1.0 / Math.max(up, 0.05);

        // calculate the area covered by a pixel to reduce flickering
        var footprint = CLOUD_SCALE * rowAngle * t * t;
        var horizonFade = smoothstep(0.03, 0.25, up);

        for (var col = 0; col < CLOUD_TEX_WIDTH; col++) {
            var phi = (col + 0.5) * 2.0 * Math.PI / CLOUD_TEX_WIDTH;

            // Find the position on the flat cloud layer
            var x = out * Math.cos(phi) * t * CLOUD_SCALE;
            var z = out * Math.sin(phi) * t * CLOUD_SCALE;
            var n = cloudNoise(x, z, footprint);

            // Calculate cloud density and thickness from noise
            var density = smoothstep(CLOUD_COVER, CLOUD_COVER + CLOUD_SOFTNESS, n) * horizonFade;
            var thickness = Math.min(Math.max((n - CLOUD_COVER) / (1.0 - CLOUD_COVER), 0.0), 1.0);

            // store density in red and thickness in green
            var k = 4 * (row * CLOUD_TEX_WIDTH + col);
            data[k] = Math.round(255 * density);
            data[k + 1] = Math.round(255 * thickness);
            data[k + 2] = 0;
            data[k + 3] = 255;
        }
    }

    // Create the texture and upload the pixel data to the GPU
    var texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, CLOUD_TEX_WIDTH, CLOUD_TEX_HEIGHT, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);

    // Generate smaller texture versions for distant viewing
    gl.generateMipmap(gl.TEXTURE_2D);

    // Smooth the texture when viewed from a distance
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    // Prevent the texture from repeating vertically
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
}