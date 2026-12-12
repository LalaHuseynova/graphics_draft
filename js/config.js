// Limit dt(in sec) so objects don't jump when we return to the tab
const MAX_DT = 0.05;

const SPHERE_STACKS = 24; // bands from top to bottom
const SPHERE_SLICES = 48; // division around y-axis

// Size of the scene in metres, the sky later will have the same radius
const SKY_RADIUS = 200.0;

// Parameters for the sun's orbit and color change
const SUN_DISTANCE = 0.8 * SKY_RADIUS;
const SUN_TILT = 15.0;
const SUN_COLOR_LOW = vec4(1.0, 0.55, 0.25, 1.0);
const SUN_COLOR_HIGH = vec4(1.0, 1.0, 0.95, 1.0);

// Upper sky texture, powers of 2 for mipmaps
const CLOUD_TEX_WIDTH = 1024;
const CLOUD_TEX_HEIGHT = 256;

// Higher scale means smaller clouds
const CLOUD_SCALE = 4.0;
const CLOUD_OCTAVES = 6;

// Higher value means fewer clouds
const CLOUD_COVER = 0.5;
const CLOUD_SOFTNESS = 0.1;

// Half size of the ground plane, same as the sky so the ground reaches it
const PLANE_HALF_SIZE = SKY_RADIUS;

// Empty space in metres between the balls and the sky
// A big katamari bounces off the sky early, so balls closer than this could not be reached
const PLAY_MARGIN = 15.0;

// Number of small, medium and big balls at the start
const SPHERE_COUNTS = [30, 60, 60];

// Number of all balls at the start
const SPHERE_COUNT = SPHERE_COUNTS[0] + SPHERE_COUNTS[1] + SPHERE_COUNTS[2];

// Smallest and largest radius in metres for small, medium and big balls
// SPHERE_COUNTS says how many balls each size gets
const SPHERE_SIZES = [
    [0.5, 1.0],
    [1.0, 2.0],
    [2.0, 4.0]
];

// Radius of the player ball at the start
const PLAYER_RADIUS = 1.0;

// Keep this much empty space around the start position
const START_GAP = 3.0;

const TEXTURE_FILES = [
    "textures/nat-grass.bmp",
    "textures/art-satin-red.bmp",
    "textures_generated/pic_1.jpeg",
    "textures_generated/pic_2.jpeg",
    "textures_generated/pic_3.jpeg",
    "textures_generated/pic_4.jpeg",
    "textures/nat-cowspots.bmp"
];

// Texture indices (cloud texture is generated separately)
const GRASS_TEXTURE = 0;
const PLAYER_TEXTURE = 1;

// The balls pick a random texture from this index to the end
const FIRST_BALL_TEXTURE = 2;

// Grass texture repeats
const PLANE_TILES = 40;

// Stop trying after this many random positions
const MAX_ATTEMPTS = 10000;

// Third-person camera variables
// FOVY 60 keeps the ball at the bottom centre and reduces edge distortion compared to 90.
const FOVY = 60.0;

// Near clipping plane in ball radii, it grows with the katamari
const NEAR_FACTOR = 0.1;

// Far clipping plane in metres, must be bigger than the sky so we can see all of it
const FAR = 3.0 * SKY_RADIUS;

// Maximum camera distance from the scene centre
const CAMERA_MAX_FRACTION = 0.985;

// How far behind the ball the camera is, in ball radii
const CAMERA_DISTANCE = 6.0;

// How high above the ball the camera is, in ball radii
const CAMERA_HEIGHT = 4.0;

// How far in front of the ball the camera looks, in ball radii
const CAMERA_AHEAD = 6.0;

// A ball starts to fade out when the camera is this close to its surface, in metres
const FADE_DISTANCE = 2.0;

// The near plane corners are up to about 1.8 times further than its centre, 2.0 to be safe
const NEAR_CORNER_FACTOR = 2.0;

// Degrees the camera turns for each pixel the mouse moves left or right
const MOUSE_SENSITIVITY = 0.3;

// Change of camera height (in ball radii) for each pixel the mouse moves up or down
const HEIGHT_SENSITIVITY = 0.01;

// Lowest camera height, so the camera stays above the ground
const CAMERA_HEIGHT_MIN = 1.5;

// Highest camera height, so the camera never looks straight down (lookAt would fail)
const CAMERA_HEIGHT_MAX = 8.0;

// How fast the ball speeds up while a key is held, in m/s^2
const ACCELERATION = 40.0;

// Friction, in 1/s, the speed gets smaller by exp(-FRICTION * dt) every frame
const FRICTION = 1.5;

// Top speed of the ball in m/s
const MAX_SPEED = 20.0;

// Below this speed (m/s) and with no key pressed, the ball stops
const STOP_SPEED = 0.05;

const SETTLE_SPEED = 10.0;

// A ball sticks if its radius is smaller than ATTACH_RATIO * katamari radius
const ATTACH_RATIO = 1.0;

// How much speed is kept after bouncing off a big ball: 0 = no bounce, 1 = full bounce
const RESTITUTION = 0.6;
// The red core grows to this part of the katamari radius, the stuck balls cover the rest
const CORE_GROW = 0.8;

// How deep a ball sinks in when it sticks, as a part of the smaller ball's radius: 0 = only touching
const STICK_DEPTH = 1.0;

// Sun movement during the day and night
// Day takes about 40 seconds and night takes about 20 seconds
const DAY_SUN_SPEED = Math.PI / 40.0;
const NIGHT_SUN_SPEED = Math.PI / 20.0;

// Smooth speed change near the horizon
const SUN_SPEED_BLEND = 0.2;

// Colours at the top of the sky
const ZENITH_DAY = vec3(0.13, 0.33, 0.72);
const ZENITH_SUNSET = vec3(0.12, 0.24, 0.52);
const ZENITH_NIGHT = vec3(0.01, 0.02, 0.06);

// Colours near the horizon
const HORIZON_DAY = vec3(0.62, 0.76, 0.90);
const HORIZON_SUNSET = vec3(0.70, 0.68, 0.68);
const HORIZON_NIGHT = vec3(0.05, 0.07, 0.14);

// Cloud colours during day, sunset and night
const CLOUD_DAY = vec3(0.97, 0.97, 1.0);
const CLOUD_SUNSET = vec3(0.56, 0.52, 0.53);
const CLOUD_NIGHT = vec3(0.07, 0.08, 0.12);

// Orange glow near the sun and pink further away
const GLOW_INNER = vec3(1.0, 0.55, 0.2);
const GLOW_OUTER = vec3(0.92, 0.42, 0.52);

// Ambient light colours for the ground and balls
const AMBIENT_DAY = vec3(0.25, 0.26, 0.29);
const AMBIENT_SUNSET = vec3(0.22, 0.19, 0.20);
const AMBIENT_NIGHT = vec3(0.10, 0.11, 0.17);

// Sun height for full daylight
const DAY_HEIGHT = 0.6;

// Sun depth for full night
const NIGHT_DEPTH = 0.4;

// Controls the smooth change in light intensity
const LIGHT_FADE = 0.3;

// Moonlight colour and specular intensity
const MOON_LIGHT = vec3(0.28, 0.32, 0.48);
const MOON_SPECULAR = 0.3;

// Moon colour and visibility height
const MOON_DISC = vec3(0.85, 0.88, 0.95);
const MOON_RISE = 0.1;

// Number of stars
const STAR_COUNT = 1500;

// Base star size in pixels
const STAR_SIZE = 5.0;

// Keep the stars slightly inside the sky sphere
const STAR_DISTANCE = 0.995;