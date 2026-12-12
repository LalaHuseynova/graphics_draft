/*
    CSCI 2408 Computer Graphics Fall 2026
    (c)2026 by Lala Huseynova, Khavar Jabbarli, Gunel Zeynalzada, Fikrat Rustamli (team C2)
    Submitted in partial fulfillment of the requirements of the course.
    Claude and GPT helped for code completion and some part of logic, while team also contributed to the structure.
*/
"use strict";

// Limit dt to prevent sudden jumps when returning to the tab
const MAX_DT = 0.05;

// Number of horizontal bands in a sphere
const SPHERE_STACKS = 24;

// Number of divisions around the Y axis
const SPHERE_SLICES = 48;

// Radius of the sky sphere in metres
const SKY_RADIUS = 200.0;

// Sun position and colours
const SUN_DISTANCE = 0.8 * SKY_RADIUS;
const SUN_TILT = 15.0;
const SUN_COLOR_LOW = vec4(1.0, 0.55, 0.25, 1.0);
const SUN_COLOR_HIGH = vec4(1.0, 1.0, 0.95, 1.0);

// Cloud texture size in pixels powers of 2 for mipmaps
const CLOUD_TEX_WIDTH = 1024;
const CLOUD_TEX_HEIGHT = 256;

// Higher scale creates smaller clouds
const CLOUD_SCALE = 4.0;

// Number of noise layers used to create clouds
const CLOUD_OCTAVES = 6;

// Higher cover value means fewer clouds
const CLOUD_COVER = 0.5;

// Controls how soft the cloud edges are
const CLOUD_SOFTNESS = 0.1;

// Half size of the ground plane
const PLANE_HALF_SIZE = SKY_RADIUS;

// Keep balls away from the sky boundary so the player can reach them
const PLAY_MARGIN = 15.0;

// Number of small, medium and large balls
const SPHERE_COUNTS = [30, 60, 60];

// Total number of balls
const SPHERE_COUNT = SPHERE_COUNTS[0] + SPHERE_COUNTS[1] + SPHERE_COUNTS[2];

// Minimum and maximum radius for each ball size, in metres
const SPHERE_SIZES = [
    [0.5, 1.0],
    [1.0, 2.0],
    [2.0, 4.0]
];

// staring radius of the player
const PLAYER_RADIUS = 1.0;

// Empty space around the player's starting position
const START_GAP = 3.0;

// Texture files used in the game
const TEXTURE_FILES = [
    "textures/nat-grass.bmp",
    "textures/art-satin-red.bmp",
    "textures_generated/pic_1.jpeg",
    "textures_generated/pic_2.jpeg",
    "textures_generated/pic_3.jpeg",
    "textures_generated/pic_4.jpeg",
    "textures/nat-cowspots.bmp"
];

// Texture indices (cloud texture was generated separately)
const GRASS_TEXTURE = 0;
const PLAYER_TEXTURE = 1;

// Random balls use textures from this index onwards
const FIRST_BALL_TEXTURE = 2;

// Number of grass texture repeats
const PLANE_TILES = 40;

// Maximum attempts to place balls without overlapping
const MAX_ATTEMPTS = 10000;

// Vertical field of view in degrees
const FOVY = 60.0;

// Near clipping distance increases as the player grows
const NEAR_FACTOR = 0.1;

// Far clipping distance, large enough to see the whole sky
const FAR = 3.0 * SKY_RADIUS;

// Keep the camera inside this fraction of the sky radius
const CAMERA_MAX_FRACTION = 0.985;

// Camera distance behind the player in ball radii
const CAMERA_DISTANCE = 6.0;

// Camera height above the player in ball radii
const CAMERA_HEIGHT = 4.0;

// How far ahead of the player the camera looks
const CAMERA_AHEAD = 6.0;

// Distance over which a ball fades in metres
const FADE_DISTANCE = 2.0;

// extra margin to prevent clipping at the corners of the near plane
const NEAR_CORNER_FACTOR = 2.0;

// Camera rotation per pixel of mouse movement in degrees
const MOUSE_SENSITIVITY = 0.3;

// Camera height change per pixel of mouse movement
const HEIGHT_SENSITIVITY = 0.01;

// min camera height to stay above the ground
const CAMERA_HEIGHT_MIN = 1.5;

// max camera height to limit the viewing angle
const CAMERA_HEIGHT_MAX = 8.0;

// Player acceleration in m/s^2
const ACCELERATION = 40.0;

// Friction slows the player down when moving
const FRICTION = 1.5;

// max player speed in m/s
const MAX_SPEED = 20.0;

// Stop the player below this speed when no key is pressed
const STOP_SPEED = 0.05;

// Controls how quickly the katamari settles on the ground
const SETTLE_SPEED = 10.0;

// Controls which balls are small enough to collect
const ATTACH_RATIO = 1.0;

// Speed kept after bouncing: 0 = no bounce, 1 = full bounce
const RESTITUTION = 0.6;

// The red core grows to this fraction of the effective radius
const CORE_GROW = 0.8;

// How far an attached ball sinks into another ball
// 0 means the balls only touch
const STICK_DEPTH = 1.0;

// Sun speed during day and night
// Day lasts about 40 seconds and night about 20 seconds
const DAY_SUN_SPEED = Math.PI / 40.0;
const NIGHT_SUN_SPEED = Math.PI / 20.0;

// Smooth the sun's speed change near the horizon
const SUN_SPEED_BLEND = 0.2;

// Sky colours at the top
const ZENITH_DAY = vec3(0.13, 0.33, 0.72);
const ZENITH_SUNSET = vec3(0.12, 0.24, 0.52);
const ZENITH_NIGHT = vec3(0.01, 0.02, 0.06);

// Sky colours near the horizon
const HORIZON_DAY = vec3(0.62, 0.76, 0.90);
const HORIZON_SUNSET = vec3(0.70, 0.68, 0.68);
const HORIZON_NIGHT = vec3(0.05, 0.07, 0.14);

// Cloud colours during day, sunset and night
const CLOUD_DAY = vec3(0.97, 0.97, 1.0);
const CLOUD_SUNSET = vec3(0.56, 0.52, 0.53);
const CLOUD_NIGHT = vec3(0.07, 0.08, 0.12);

// Orange glow close to the sun and pink glow farther away
const GLOW_INNER = vec3(1.0, 0.55, 0.2);
const GLOW_OUTER = vec3(0.92, 0.42, 0.52);

// Ambient lighting during day, sunset and night
const AMBIENT_DAY = vec3(0.25, 0.26, 0.29);
const AMBIENT_SUNSET = vec3(0.22, 0.19, 0.20);
const AMBIENT_NIGHT = vec3(0.10, 0.11, 0.17);

// Sun height needed for full daylight
const DAY_HEIGHT = 0.6;

// how far below the horizon the sun must be for full night
const NIGHT_DEPTH = 0.4;

// Smooth the transition between sunlight and moonlight
const LIGHT_FADE = 0.3;

// Moonlight colour and strength of its highlights
const MOON_LIGHT = vec3(0.28, 0.32, 0.48);
const MOON_SPECULAR = 0.3;

// Colour of the moon
const MOON_DISC = vec3(0.85, 0.88, 0.95);

// Controls how quickly the moon becomes visible
const MOON_RISE = 0.1;

// Number of stars in the sky
const STAR_COUNT = 1500;

// in pixels
const STAR_SIZE = 5.0;

// place the stars slightly inside the sky sphere
const STAR_DISTANCE = 0.995;