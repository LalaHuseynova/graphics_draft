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

// Same grid coordinates always give the same random value
function hash2(ix, iz) {
    var h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967295;
}

// Smooth interpolation between four grid points
function valueNoise(x, z) {
    var ix = Math.floor(x);
    var iz = Math.floor(z);
    var fx = x - ix;
    var fz = z - iz;
    var ux = fx * fx * (3.0 - 2.0 * fx);
    var uz = fz * fz * (3.0 - 2.0 * fz);
    var a = hash2(ix, iz);
    var b = hash2(ix + 1, iz);
    var c = hash2(ix, iz + 1);
    var d = hash2(ix + 1, iz + 1);
    return (a + (b - a) * ux) * (1.0 - uz) + (c + (d - c) * ux) * uz;
}

// Combine noise layers to add smaller cloud details.
// Reduce details smaller than a pixel to avoid flickering.
function cloudNoise(x, z, footprint) {
    var sum = 0.0;
    var amplitude = 0.5;
    var frequency = 1.0;
    var total = 0.0;
    for (var o = 0; o < CLOUD_OCTAVES; o++) {
        var keep = Math.min(Math.max(1.5 - 2.0 * frequency * footprint, 0.0), 1.0);
        // the offset moves each layer, so the layers do not line up at the origin
        var n = valueNoise(x * frequency + 17.3 * o, z * frequency + 5.1 * o);
        sum += amplitude * (keep * n + (1.0 - keep) * 0.5);
        total += amplitude;
        amplitude *= 0.5;
        frequency *= 2.0;
    }
    return sum / total;
}

// Uses the same mapping as Mesh.makeSkySphere().
// Flat cloud layer makes distant clouds look smaller.
// Red = density, green = thickness for cloud shading.
function makeCloudTexture() {
    var data = new Uint8Array(4 * CLOUD_TEX_WIDTH * CLOUD_TEX_HEIGHT);
    // angle of one pixel row, from the top (0) down to the horizon (90 degrees)
    var rowAngle = 0.5 * Math.PI / CLOUD_TEX_HEIGHT;

    for (var row = 0; row < CLOUD_TEX_HEIGHT; row++) {
        var theta = (row + 0.5) * rowAngle;
        var up = Math.cos(theta);
        var out = Math.sin(theta);
        // limit distance near the horizon, cloud layer at height 1
        var t = 1.0 / Math.max(up, 0.05);
        var footprint = CLOUD_SCALE * rowAngle * t * t;
        var horizonFade = smoothstep(0.03, 0.25, up);

        for (var col = 0; col < CLOUD_TEX_WIDTH; col++) {
            var phi = (col + 0.5) * 2.0 * Math.PI / CLOUD_TEX_WIDTH;
            var x = out * Math.cos(phi) * t * CLOUD_SCALE;
            var z = out * Math.sin(phi) * t * CLOUD_SCALE;
            var n = cloudNoise(x, z, footprint);

            var density = smoothstep(CLOUD_COVER, CLOUD_COVER + CLOUD_SOFTNESS, n) * horizonFade;
            var thickness = Math.min(Math.max((n - CLOUD_COVER) / (1.0 - CLOUD_COVER), 0.0), 1.0);

            var k = 4 * (row * CLOUD_TEX_WIDTH + col);
            data[k] = Math.round(255 * density);
            data[k + 1] = Math.round(255 * thickness);
            data[k + 2] = 0;
            data[k + 3] = 255;
        }
    }

    var texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, CLOUD_TEX_WIDTH, CLOUD_TEX_HEIGHT, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
}