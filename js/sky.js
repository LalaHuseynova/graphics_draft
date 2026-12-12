/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2) 
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/
"use strict";

// Uniform locations for the sky and stars
var uSunDir;
var uZenithColor;
var uHorizonColor;
var uCloudColor;
var uGlowInner;
var uGlowOuter;
var uSunsetAmount;
var uSunDiscColor;
var uMoonDiscColor;
var uPointSize;
var uDrawStars;
var uStarAmount;

// Sky sphere and its mesh
var skySphere;
var skyMesh;

// Star mesh and cloud texture
var starMesh;
var cloudTexture;

// Sun angle: 0 = sunrise, PI/2 = noon, PI = sunset
var sunAngle = 0.3;

// Sky colours and values that change during the day
var sunDirection = vec3(0.0, 1.0, 0.0);
var zenithColor = vec3(0.0, 0.0, 0.0);
var horizonColor = vec3(0.0, 0.0, 0.0);
var cloudColor = vec3(0.0, 0.0, 0.0);
var sunsetAmount = 0.0;
var sunDiscColor = vec3(0.0, 0.0, 0.0);
var moonDiscColor = vec3(0.0, 0.0, 0.0);
var starAmount = 0.0;

// Set up the sky, stars and shader uniforms
function initSky() {
    uSunDir = gl.getUniformLocation(program, "uSunDir");
    uZenithColor = gl.getUniformLocation(program, "uZenithColor");
    uHorizonColor = gl.getUniformLocation(program, "uHorizonColor");
    uCloudColor = gl.getUniformLocation(program, "uCloudColor");
    uGlowInner = gl.getUniformLocation(program, "uGlowInner");
    uGlowOuter = gl.getUniformLocation(program, "uGlowOuter");
    uSunsetAmount = gl.getUniformLocation(program, "uSunsetAmount");
    uSunDiscColor = gl.getUniformLocation(program, "uSunDiscColor");
    uMoonDiscColor = gl.getUniformLocation(program, "uMoonDiscColor");
    uPointSize = gl.getUniformLocation(program, "uPointSize");
    uDrawStars = gl.getUniformLocation(program, "uDrawStars");
    uStarAmount = gl.getUniformLocation(program, "uStarAmount");

    // Set the glow colours and star size
    gl.uniform3fv(uGlowInner, flatten(GLOW_INNER));
    gl.uniform3fv(uGlowOuter, flatten(GLOW_OUTER));
    gl.uniform1f(uPointSize, STAR_SIZE);
    gl.uniform1f(uDrawStars, 0.0);

    // Generate our own cloud texture
    cloudTexture = makeCloudTexture();

    // Create the upper half of the sky sphere and load it to the GPU
    skyMesh = new Mesh();
    skyMesh.makeSkySphere(SPHERE_STACKS, SPHERE_SLICES);
    skyMesh.loadToGPU();

    // Create stars and load them to the GPU
    starMesh = new Mesh();
    starMesh.makeStars(STAR_COUNT);
    starMesh.loadToGPU();

    // Place the sky sphere at the origin and give it the cloud texture
    skySphere = new Sphere(vec3(0.0, 0.0, 0.0), SKY_RADIUS);
    skySphere.texture = cloudTexture;

    // Set the starting sky colours and lighting
    updateSky(0.0);
}

// Mix day, sunset and night colours based on their weights
function blendSky(dayColor, sunsetColor, nightColor, day, sunset, night) {
    return add(add(scale(day, dayColor), scale(sunset, sunsetColor)), scale(night, nightColor));
}

// Update the sun, sky colours and lighting each frame
function updateSky(dt) {

    // The sun moves slower during the day and faster at night
    var up = smoothstep(-SUN_SPEED_BLEND, SUN_SPEED_BLEND, Math.sin(sunAngle));
    var speed = NIGHT_SUN_SPEED + (DAY_SUN_SPEED - NIGHT_SUN_SPEED) * up;
    sunAngle += speed * dt;

    // Calculate the sun's height and position
    var height = Math.sin(sunAngle);
    var sunPosition = vec3(SUN_DISTANCE * Math.cos(sunAngle), SUN_DISTANCE * height, SUN_TILT);

    // get the sun's direction without changing its position
    sunDirection = normalize(vec3(sunPosition[0], sunPosition[1], sunPosition[2]));

    // Calculate how much day, sunset and night contribute to the sky
    var day = smoothstep(0.0, DAY_HEIGHT, height);
    var night = smoothstep(0.0, -NIGHT_DEPTH, height);
    sunsetAmount = (1.0 - day) * (1.0 - night);

    // Mix the colours for the top of the sky, horizon and clouds
    zenithColor = blendSky(ZENITH_DAY, ZENITH_SUNSET, ZENITH_NIGHT, day, sunsetAmount, night);
    horizonColor = blendSky(HORIZON_DAY, HORIZON_SUNSET, HORIZON_NIGHT, day, sunsetAmount, night);
    cloudColor = blendSky(CLOUD_DAY, CLOUD_SUNSET, CLOUD_NIGHT, day, sunsetAmount, night);

    // Update the ambient light for the ground and balls
    var ambient = blendSky(AMBIENT_DAY, AMBIENT_SUNSET, AMBIENT_NIGHT, day, sunsetAmount, night);
    lightAmbient = vec4(ambient[0], ambient[1], ambient[2], 1.0);

    // Orange sun near the horizon, white sun higher in the sky
    var sunColor = mix(SUN_COLOR_LOW, SUN_COLOR_HIGH, day);

    // Fade out the sun as it goes below the horizon
    var sunVisible = smoothstep(-0.15, 0.0, height);
    sunDiscColor = vec3(sunVisible * sunColor[0], sunVisible * sunColor[1], sunVisible * sunColor[2]);

    // Fade in the moon after sunset
    moonDiscColor = scale(smoothstep(0.0, -MOON_RISE, height), MOON_DISC);

    // Stars become more visible as the sky gets darker
    starAmount = night;

    // Calculate the strength of sunlight and moonlight
    // Both become zero when the sun is at the horizon
    var sunLight = smoothstep(0.0, LIGHT_FADE, height);
    var moonLight = smoothstep(0.0, LIGHT_FADE, -height);

    // Use the sun's position during the day and the opposite position at night
    if (height >= 0.0) {
        lightPosition = vec4(sunPosition[0], sunPosition[1], sunPosition[2], 1.0);
    } else {
        lightPosition = vec4(-sunPosition[0], -sunPosition[1], -sunPosition[2], 1.0);
    }

    // combine sunlight and moonlight for diffuse lighting
    lightDiffuse = vec4(sunLight * sunColor[0] + moonLight * MOON_LIGHT[0],sunLight * sunColor[1] + moonLight * MOON_LIGHT[1], sunLight * sunColor[2] + moonLight * MOON_LIGHT[2], 1.0);

    // Moonlight gives weaker highlights than sunlight
    var specular = sunLight + moonLight * MOON_SPECULAR;
    lightSpecular = vec4(specular, specular, specular, 1.0);
}

// Draw the sky and stars
function drawSky() {

    // Send the current sky values to the shader
    gl.uniform3fv(uSunDir, flatten(sunDirection));
    gl.uniform3fv(uZenithColor, flatten(zenithColor));
    gl.uniform3fv(uHorizonColor, flatten(horizonColor));
    gl.uniform3fv(uCloudColor, flatten(cloudColor));
    gl.uniform1f(uSunsetAmount, sunsetAmount);
    gl.uniform3fv(uSunDiscColor, flatten(sunDiscColor));
    gl.uniform3fv(uMoonDiscColor, flatten(moonDiscColor));

    // Draw the sky without normal object lighting
    gl.uniform1f(uUseLighting, 0.0);
    gl.bindTexture(gl.TEXTURE_2D, skySphere.texture);
    setModelView(skySphere.getModelMatrix());
    skyMesh.draw();

    // Draw stars only when they are visible
    if (starAmount > 0.0) {
        gl.uniform1f(uDrawStars, 1.0);
        gl.uniform1f(uStarAmount, starAmount);

        // add the star colours to the sky
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);

        // stars should not write to the depth buffer
        gl.depthMask(false);

        // place stars slightly inside the sky sphere
        setModelView(scalem(STAR_DISTANCE * SKY_RADIUS, STAR_DISTANCE * SKY_RADIUS, STAR_DISTANCE * SKY_RADIUS));

        // draw each star as a point instead of a triangle
        starMesh.draw(gl.POINTS);

        // restore normal rendering settings
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.uniform1f(uDrawStars, 0.0);
    }

    // turn lighting back on for the ground and balls
    gl.uniform1f(uUseLighting, 1.0);
}