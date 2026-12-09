/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2) 
    Submitted in partial fulfillment of the requirements of the course.
*/
"use strict";

// Sky, sun, moon, stars and the day-night cycle (Requirements A4 and B4).
// Uses gl, program, SKY_RADIUS, SPHERE_STACKS, SPHERE_SLICES, setModelView(), smoothstep()
// and makeCloudTexture() from katamari-C2.js, so this file is loaded after it.
// It sets lightPosition, lightAmbient, lightDiffuse and lightSpecular for the ground and balls.

// Shader uniform locations for the sky and the stars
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

// Sky sphere, its mesh (the upper half of a sphere) and its cloud texture made in code
var skySphere;
var skyMesh;
// Stars as points on the sky, they show at night
var starMesh;
var cloudTexture;

var sunAngle = 0.3;//0=sunrise, PI/2 = noon, PI = sunset

// Sky for the current time of day, set in updateSky() and sent to the shader in drawSky()
var sunDirection = vec3(0.0, 1.0, 0.0);
var zenithColor = vec3(0.0, 0.0, 0.0);
var horizonColor = vec3(0.0, 0.0, 0.0);
var cloudColor = vec3(0.0, 0.0, 0.0);
var sunsetAmount = 0.0;
var sunDiscColor = vec3(0.0, 0.0, 0.0);
var moonDiscColor = vec3(0.0, 0.0, 0.0);
var starAmount = 0.0;

// parameters for the sun's 60-second orbit and color change.
// The sun moves slower by day and faster at night, so the day is longer and the night shorter.
// Half an orbit above the horizon takes about 40 s and below it about 20 s: one day is still about 60 s.
// That gives about 25 s of full daylight, 10 s for each sunrise and sunset, and 15 s of full night.
const DAY_SUN_SPEED = Math.PI / 40.0;
const NIGHT_SUN_SPEED = Math.PI / 20.0;
// Around the horizon the speed changes smoothly between these sun heights, so it does not jump
const SUN_SPEED_BLEND = 0.2;
const SUN_DISTANCE = 0.8 * SKY_RADIUS;
const SUN_TILT = 15.0;
const SUN_COLOR_LOW = vec4(1.0, 0.55, 0.25, 1.0);
const SUN_COLOR_HIGH = vec4(1.0, 1.0, 0.95, 1.0);

// ---- Sky colours. Each one has a day, a sunset and a night value, updateSky() blends them.
// Sky straight up: deep blue by day, a deeper blue at sunset (not purple), almost black at night
const ZENITH_DAY = vec3(0.13, 0.33, 0.72);
const ZENITH_SUNSET = vec3(0.12, 0.24, 0.52);
const ZENITH_NIGHT = vec3(0.01, 0.02, 0.06);
// Sky at the horizon: lighter and hazier than the top.
// At sunset a warm pale grey, the orange and pink come only from the glow around the sun.
const HORIZON_DAY = vec3(0.62, 0.76, 0.90);
const HORIZON_SUNSET = vec3(0.70, 0.68, 0.68);
const HORIZON_NIGHT = vec3(0.05, 0.07, 0.14);
// Clouds: white by day, warm grey at sunset (near the sun the glow colours them), dark grey at night
const CLOUD_DAY = vec3(0.97, 0.97, 1.0);
const CLOUD_SUNSET = vec3(0.56, 0.52, 0.53);
const CLOUD_NIGHT = vec3(0.07, 0.08, 0.12);
// Sunset glow around the sun: orange close to it, pink further away
const GLOW_INNER = vec3(1.0, 0.55, 0.2);
const GLOW_OUTER = vec3(0.92, 0.42, 0.52);
// Ambient light on the ground and balls, it follows the sky colour
const AMBIENT_DAY = vec3(0.25, 0.26, 0.29);
const AMBIENT_SUNSET = vec3(0.22, 0.19, 0.20);
const AMBIENT_NIGHT = vec3(0.10, 0.11, 0.17);

// Sun height, as sin(sunAngle), where it is fully day.
// With the 60 s day, sunrise and sunset each take about 10 s (6 s above and 4 s below the horizon).
const DAY_HEIGHT = 0.6;
// Sun depth below the horizon, as -sin(sunAngle), where it is fully night
const NIGHT_DEPTH = 0.4;
// The sun (or moon) light fades in from the horizon up to this height, so there is no jump
const LIGHT_FADE = 0.3;

// Moonlight: the moon is opposite the sun, its weak blue light keeps the night playable
const MOON_LIGHT = vec3(0.28, 0.32, 0.48);
const MOON_SPECULAR = 0.3;
// Colour of the moon disc, and the height where it is fully visible
const MOON_DISC = vec3(0.85, 0.88, 0.95);
const MOON_RISE = 0.1;

// Number of stars in the half sky
const STAR_COUNT = 1500;
// Size of an average star in pixels
const STAR_SIZE = 5.0;
// Stars are a little inside the sky sphere, so they are drawn in front of it
const STAR_DISTANCE = 0.995;

// Get the sky uniforms, build the sky and star meshes and set the sky for the start time.
// Called once from init(), after the shaders are loaded.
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

    // These never change, so we send them once
    gl.uniform3fv(uGlowInner, flatten(GLOW_INNER));
    gl.uniform3fv(uGlowOuter, flatten(GLOW_OUTER));
    gl.uniform1f(uPointSize, STAR_SIZE);
    gl.uniform1f(uDrawStars, 0.0);

    // Make the sharp cloud texture for the sky
    cloudTexture = makeCloudTexture();

    skyMesh = new Mesh();
    skyMesh.makeSkySphere(SPHERE_STACKS, SPHERE_SLICES);
    skyMesh.loadToGPU();

    starMesh = new Mesh();
    starMesh.makeStars(STAR_COUNT);
    starMesh.loadToGPU();

    // Create the sky sphere
    skySphere = new Sphere(vec3(0.0, 0.0, 0.0), SKY_RADIUS);
    skySphere.texture = cloudTexture;

    // Sky colours and light for the start time
    updateSky(0.0);
}

// Blend the day, sunset and night value of a colour with their weights (they add up to 1)
function blendSky(dayColor, sunsetColor, nightColor, day, sunset, night) {
    return add(add(scale(day, dayColor), scale(sunset, sunsetColor)), scale(night, nightColor));
}

// Move the sun on its orbit and set the sky colours and the light (Requirement B4).
// Smooth phases: day -> sunset -> night, the weights change with smoothstep, so nothing jumps.
function updateSky(dt) {
    // Slow speed while the sun is up, fast while it is down, blended smoothly near the horizon
    var up = smoothstep(-SUN_SPEED_BLEND, SUN_SPEED_BLEND, Math.sin(sunAngle));
    var speed = NIGHT_SUN_SPEED + (DAY_SUN_SPEED - NIGHT_SUN_SPEED) * up;
    sunAngle += speed * dt;

    // Sun height: 1 at noon, 0 at the horizon, negative at night
    var height = Math.sin(sunAngle);
    var sunPosition = vec3(SUN_DISTANCE * Math.cos(sunAngle), SUN_DISTANCE * height, SUN_TILT);
    // normalize() in MV.js changes the vector it gets, so we give it a copy
    sunDirection = normalize(vec3(sunPosition[0], sunPosition[1], sunPosition[2]));

    // Weights of the three phases, at every moment they add up to 1
    var day = smoothstep(0.0, DAY_HEIGHT, height);
    var night = smoothstep(0.0, -NIGHT_DEPTH, height);
    sunsetAmount = (1.0 - day) * (1.0 - night);

    zenithColor = blendSky(ZENITH_DAY, ZENITH_SUNSET, ZENITH_NIGHT, day, sunsetAmount, night);
    horizonColor = blendSky(HORIZON_DAY, HORIZON_SUNSET, HORIZON_NIGHT, day, sunsetAmount, night);
    cloudColor = blendSky(CLOUD_DAY, CLOUD_SUNSET, CLOUD_NIGHT, day, sunsetAmount, night);

    // The ground and balls get ambient light in the colour of the sky
    var ambient = blendSky(AMBIENT_DAY, AMBIENT_SUNSET, AMBIENT_NIGHT, day, sunsetAmount, night);
    lightAmbient = vec4(ambient[0], ambient[1], ambient[2], 1.0);

    // Sun colour: orange near the horizon, white when it is high
    var sunColor = mix(SUN_COLOR_LOW, SUN_COLOR_HIGH, day);
    // after sunset its glare fades out, so there is no orange light at night
    var sunVisible = smoothstep(-0.15, 0.0, height);
    sunDiscColor = vec3(sunVisible * sunColor[0], sunVisible * sunColor[1], sunVisible * sunColor[2]);
    // The moon disc appears when the sun has set
    moonDiscColor = scale(smoothstep(0.0, -MOON_RISE, height), MOON_DISC);
    // Stars come out as the sky gets dark, at the same time as the night colours
    starAmount = night;

    // By day the light is the sun, at night the moon on the opposite side.
    // Both are 0 at the horizon, so switching between them does not jump.
    var sunLight = smoothstep(0.0, LIGHT_FADE, height);
    var moonLight = smoothstep(0.0, LIGHT_FADE, -height);
    if (height >= 0.0) {
        lightPosition = vec4(sunPosition[0], sunPosition[1], sunPosition[2], 1.0);
    } else {
        lightPosition = vec4(-sunPosition[0], -sunPosition[1], -sunPosition[2], 1.0);
    }
    lightDiffuse = vec4(sunLight * sunColor[0] + moonLight * MOON_LIGHT[0],
                        sunLight * sunColor[1] + moonLight * MOON_LIGHT[1],
                        sunLight * sunColor[2] + moonLight * MOON_LIGHT[2], 1.0);
    var specular = sunLight + moonLight * MOON_SPECULAR;
    lightSpecular = vec4(specular, specular, specular, 1.0);
}

// Send the sky colours to the shader and draw the sky, then the stars at night.
// Called from render() before the grass and balls; lighting is turned back on at the end.
function drawSky() {
    // Sky colours for the time of day
    gl.uniform3fv(uSunDir, flatten(sunDirection));
    gl.uniform3fv(uZenithColor, flatten(zenithColor));
    gl.uniform3fv(uHorizonColor, flatten(horizonColor));
    gl.uniform3fv(uCloudColor, flatten(cloudColor));
    gl.uniform1f(uSunsetAmount, sunsetAmount);
    gl.uniform3fv(uSunDiscColor, flatten(sunDiscColor));
    gl.uniform3fv(uMoonDiscColor, flatten(moonDiscColor));

    // Draw the sky without lighting, with the half-sphere mesh and the cloud texture
    gl.uniform1f(uUseLighting, 0.0);
    gl.bindTexture(gl.TEXTURE_2D, skySphere.texture);
    setModelView(skySphere.getModelMatrix());
    skyMesh.draw();

    // Stars at night: added on top of the sky (blending ONE + ONE), the clouds texture is still bound
    if (starAmount > 0.0) {
        gl.uniform1f(uDrawStars, 1.0);
        gl.uniform1f(uStarAmount, starAmount);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        // stars do not need to hide anything, so they do not write depth
        gl.depthMask(false);
        setModelView(scalem(STAR_DISTANCE * SKY_RADIUS, STAR_DISTANCE * SKY_RADIUS, STAR_DISTANCE * SKY_RADIUS));
        starMesh.draw(gl.POINTS);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.uniform1f(uDrawStars, 0.0);
    }
    gl.uniform1f(uUseLighting, 1.0);
}
