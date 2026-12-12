# {Poetic/Project name}
Presented in partial fulfillment of the requirements of the CSCI 2408: Computer Graphics course at [ADA University School of IT and Engineering](https://www.ada.edu.az/site).

|     |     |     |
|:--- |:--- |:--- |
| **Team member** | **Contribution to the project** | **Estimated %** |
| {Student Name 1} | {Description of the work contributed} | {X}% |
| {Student Name 2} | {Description of the work contributed} | {X}% |
| {Student Name 3} | {Description of the work contributed} | {X}% |
| {Student Name 4} | {Description of the work contributed} | {X}% |

Underlined paragraphs describe discussions and decisions. The other paragraphs record development work and AI assistance.

25 November 2026
---
<ins>Based on today's online team discussion the team agreed to aim for at least two meaningful commits on each working day. They would also keep the Developer Log up to date. This would make it easier to follow each member's contribution as the project developed. The record needed to explain what had changed and why the change was useful.</ins>

<ins>They also agreed to share links to AI conversations when they used AI for help. This would show what help they had received and give the others a way to follow the explanation. Staying in contact was part of the plan too. If someone needed another person's code or became stuck, they would discuss how to continue.</ins>

<ins>The shared log would bring their separate tasks into one record. A reader should be able to see how one person's work connected to the next step. For that reason, the entries needed to distinguish completed work from plans and open questions. This would also help the team explain their progress when reviewing the project together.</ins>

26 November 2026
---
<ins>After watching the gameplay together, the team started with the parts needed to get a WebGL scene running. Lala worked on the page, the canvas and the shaders. These were the starting point for the rest of the game. Before adding movement or collection, the team needed a working place to draw the objects.</ins>

<ins>They also needed a clear way to inspect the shapes. Lala used the direction of each surface to give it a colour. Different sides of a ball could then appear in different colours. This helped the team see its shape before they had lighting or textures. The colours were useful for checking the scene at this early stage.</ins>

<ins>The first version therefore kept the appearance simple. Adding materials and highlights would bring more calculations into the shaders. The initial setup let the team work on getting the objects onto the screen first. Once the scene was in place, they could build on the same page and shaders as the game developed.</ins>

&emsp;Lala renamed the main HTML and JavaScript files to use the team name, C2. She adjusted the canvas to fill the browser window and set up the vertex and fragment shaders. At this stage, the shaders used normals to colour the objects. This helped the team check their shapes before adding lighting.

The vertex and fragment shaders formed the first rendering path. The vertex shader handled the vertex data, while the fragment shader supplied the visible colour. Using normals for that colour gave the team an early view of the sphere's surface directions. The full-window canvas also established the space that the later viewport-resizing code would use.

27 November 2026
---
<ins>Gunel worked on the shapes, while Khavar worked on showing them in the scene. Their code needed to fit together. Gunel's mesh provided the data for a sphere and a plane. Khavar used that data with the camera and object positions. This gave them a simple scene to build on before introducing more balls.</ins>

<ins>For this step, the ball needed to look as though it rested on the ground. Khavar placed its centre one radius above the plane. She also enabled depth testing so closer surfaces appeared in front. The canvas and viewport needed to resize together when the browser window changed. A fixed camera was enough to view this first scene.</ins>

<ins>The sphere mesh could be reused instead of being generated separately for every ball. Khavar could change the size and position of that shared shape when drawing it. This was useful for the next stage, where the scene would contain balls of different sizes. Gunel's geometry work therefore supported both the first ball and the later random scene.</ins>

&emsp;Khavar set up the WebGL scene using the existing shaders. She enabled depth testing so closer surfaces appear in front. She also made the canvas and viewport resize with the browser window. She used the mesh methods to create the sphere and ground plane, then uploaded both meshes to the GPU. She placed a fixed perspective camera behind and above the sphere. She raised the sphere by one radius so it rests on the ground. The render loop sends the matrices to the shader and draws both meshes each frame.

&emsp;Gunel implemented the `Mesh` class in `mesh.js`. She created the methods for generating sphere and ground plane geometry. For the sphere, she used stacks and slices to divide its surface into triangles. She also defined the vertex positions, normal vectors, and texture coordinates for both meshes. Additionally, she implemented the GPU buffer initialization and the drawing method to transfer the mesh data to the GPU and render the geometry using WebGL.

For the sphere, stacks divide the surface from top to bottom, and slices divide it around the centre. The triangles use vertex positions to define the shape. Normals describe the surface direction, and texture coordinates identify where an image will be sampled. The GPU buffers store these values for drawing. The model, view and projection matrices then place that shared geometry in the scene and on the screen.

28 November 2026
---
<ins>The team brought the initial scene work into the same branch as the shared Developer Log. They merged <code>sphere-mesh</code> into <code>main</code>. After discussing the workflow, they decided to continue on <code>main</code> for the time being because their changes were not interfering with one another. They left separate feature branches as an option if the work later required them.</ins>

<ins>Lala worked through random placement and the camera's field of view with Claude. Khavar provided the sphere class and its overlap check, while Fikrat updated the page to load it. The balls needed to be spread across the plane without occupying the same space. The player also needed a clear starting area. A temporary camera from above made the placement easier to inspect.</ins>

<ins>The placement code also needed a way to stop trying new positions. In a crowded area, many random choices could be rejected. Limiting the attempts allowed the function to finish in that situation. This check concerned the starting layout. The later collision work would handle what happened when balls touched after the player began moving.</ins>

<ins>At 11 p.m. on November 28, the team held a night meeting. Fikrat was showing the work he had saved locally before committing and pushing it. He shares a computer with his brother, and they have separate accounts on it. Since VS Code was open under his account, he expected the commit to use his own name. After the push, the team saw that it was attributed to his brother's username. Khavar quickly posted a message on the course discussion board to explain what had happened.</ins>

<ins>The professor replied on the discussion board. On the next lesson day, the team also approached him to explain the account issue more clearly. He asked for an email describing the situation, with the team copied. This conversation took place after the November 28 meeting and was a follow-up to the same incident.</ins>

&emsp;The team merged `sphere-mesh` into `main`. The branch contained the initial scene work in `katamari-C2.html`, `katamari-C2.js` and `mesh.js`. Developer Log updates had continued on `main` while that work was in progress.<br>
*AI discussion of merging and deleting the feature branch:* https://chatgpt.com/share/6b0b010e-e5c8-83ed-89c2-8585015f3b38

&emsp;Lala updated `katamari-C2.js` to add randomly placed spheres without overlaps. The scene now contained 40 balls with radii between 0.3 m and 3 m, alongside the player ball and ground plane.

She added `SKY_RADIUS`, `SPHERE_COUNT`, `SPHERE_MIN_RADIUS`, `SPHERE_MAX_RADIUS`, `PLAYER_RADIUS`, `START_GAP` and `MAX_ATTEMPTS`. She also made `PLANE_HALF_SIZE` depend on `SKY_RADIUS` so the ground would reach the future sky boundary.

She implemented `placeSpheres()` to choose a random position and radius for each ball. The function rejected a ball if it overlapped another ball or entered the reserved starting area. Each ball's height equalled its radius, placing its bottom on the plane. `MAX_ATTEMPTS` limited the number of placement attempts. She called the function from `init()` and updated `render()` to draw the player and free balls. She also added the temporary overview camera with a 60-degree field of view and an eye position of `(0, 70, 70)`.

She simplified parts of the code and rewrote comments for clarity.<br>
*Lala used Claude to discuss sphere placement, the overview camera and field-of-view calculations before coding:* https://claude.ai/share/df167a92-828e-4f2b-a06e-1132d8223507

&emsp;Khavar created `sphere.js` for the balls used by `placeSpheres()` in `katamari-C2.js`. The constructor stores each ball's centre and radius. `getModelMatrix()` scales the shared unit sphere and moves it to that centre. `intersects()` compares the distance between two centres with the sum of their radii to detect overlaps. `draw()` uses the saved position and radius unless another model matrix is supplied.<br>

The overlap test used the two balls' centres and radii. If the centre distance was smaller than the sum of the radii, the candidate occupied space already used by another ball. The starting-area check applied the same idea around the player, with extra space reserved by `START_GAP`. `Sphere.getModelMatrix()` then scaled and translated the shared mesh for each accepted ball. This kept geometry generation separate from placement.
*Khavar discussed the Sphere methods and distance calculations with AI and reviewed parts of the code:* https://chatgpt.com/share/6b0b1640-2d90-83ed-b3cc-11d226452f01

&emsp;Fikrat updated `katamari-C2.html`. He added `<script src="sphere.js">` before `katamari-C2.js` so the `Sphere` class loads first. He also changed the controls text to "Katamari: random spheres on the plane (temporary overview camera)".

29 November 2026
---
<ins>The view from above had helped with placement, but the game now needed a camera behind the Katamari. Khavar worked on keeping it behind and above the player while looking a little ahead. This gave the player a view of the area they were moving toward. The camera also needed to remain useful when the Katamari became larger.</ins>

<ins>Gunel prepared a size calculation based on the Katamari's total volume. It gave the camera one value to use when adjusting its distance and height. That value represented an equivalent sphere, rather than the farthest point of the collected shape. Lala connected the player and camera classes so the view could respond to this size. Ball collection had not yet been connected at this stage.</ins>

<ins>Lala also added mouse controls for turning the view and changing its height. Turning helped the player look in another direction. Raising or lowering the camera changed how much ground was visible. She kept the height within limits so dragging would stay within the intended range. This prepared the camera for movement controls that would follow its direction.</ins>

&emsp;Gunel created `player.js` with a `Player` class that extends `Sphere`. It inherits the sphere's position, radius and drawing functionality. She added `totalVolume` to track the combined volume and `effectiveRadius()` to convert that volume into an equivalent sphere radius. These values prepared the player class for collection and camera scaling.<br>
*Gunel discussed the Player class design, volume calculation and effective radius with AI:* https://chatgpt.com/share/6b0be8f4-6dbc-83ed-a454-6c24e1e0afba

&emsp;Khavar added `camera.js` for the following camera. Its constructor sets the starting yaw, height, distance and look-ahead factors. `getForward()` calculates the forward direction from the camera's yaw. `getViewMatrix(target, radius)` then calculates the eye position and the point the camera looks at. The target is the player's centre. The height, backward distance and look-ahead distance are each multiplied by the supplied radius. This makes the view scale with the Katamari's size.<br>
*Khavar asked AI about the camera methods, code logic and visual explanations:* https://chatgpt.com/share/6b0bf75e-fec8-83ed-8c0b-e353532aaee2

&emsp;Lala connected the `Player` and `Camera` classes in `katamari-C2.js` and loaded them from `katamari-C2.html`. She created both objects in `init()` and used `player.draw()` to draw the player. She updated `transform()` to use the following camera and keep the Katamari near the bottom centre of the view. The near clipping distance also increases with the effective radius.

She added `onMouseDown()`, `onMouseUp()` and `onMouseMove()`. Horizontal dragging rotates the camera. Vertical dragging changes its height, limited to between 1.5 and 8 ball radii. Dragging stops when the mouse button is released or the window loses focus. She also added the mouse instructions to the page.<br>

The initial volume used the sphere formula, `4 / 3 * Math.PI * Math.pow(radius, 3)`. `effectiveRadius()` applied the inverse relation to the stored total volume. At this stage, this gave the camera a consistent size value before collection was connected. In the camera calculation, `eye` described its location and `at` described its target. The forward direction determined both the backward offset and the point ahead of the player.
*Lala used Claude to discuss camera integration, mouse controls and the calculations:* https://claude.ai/share/5569038c-76ed-49e5-aa39-2775520b6f54

30 November 2026
---
<ins>After the camera could turn, the movement controls needed to follow that view. Khavar added the camera's right direction, and Gunel used it together with the forward direction for keyboard input. W could then move away from the camera even after the view turned. Gunel also added acceleration, friction and a speed limit so the ball could gain speed and slow down gradually.</ins>

<ins>The team also moved on from the temporary surface colours. Khavar prepared different material colours and shininess values for the balls. Gunel added Blinn-Phong lighting so those differences could appear on screen. Some balls could have broad, soft highlights, while others could have smaller, sharper ones. The light, surface and view calculations needed to agree for these highlights to appear correctly.</ins>

<ins>Gunel kept the held keys separate from the movement calculation. The keys described the direction the player wanted to move, and the player update changed velocity over time. She also cleared the keys when the browser window lost focus. Otherwise, switching windows could leave a key recorded as held after the user had released it.</ins>

&emsp;Khavar added `getRight()` to `camera.js`. It returns a direction on the XZ plane perpendicular to `getForward()`. For a yaw angle in radians, the formula is `R = (cos(angle), 0, sin(angle))`. At a yaw of 90 degrees, forward is `(1, 0, 0)` and right is `(0, 0, 1)`. The planned controls use `R` for D and `-R` for A.<br>
*Khavar compared getRight() with getForward() and asked AI to review the code:* https://chatgpt.com/share/6b0d2cf9-5670-83eb-87ef-eb17f46e141f

She added `materialAmbient`, `materialDiffuse`, `materialSpecular` and `shininess` to `sphere.js`. Each ball receives one random colour for its ambient and diffuse material. These colours use `vec4`, with alpha set to 1.0. The balls share a neutral specular colour. Each ball has an equal chance of receiving matte shininess from 5 to 10 or glossy shininess from 80 to 120. Higher shininess produces a smaller, sharper highlight. The values were prepared for the lighting code. She also considered switching to `vec3` if that code required three-component colours.<br>
*Khavar continued the Sphere discussion with AI. She requested ideas and some code for the material properties, then reviewed parts of the implementation:* https://chatgpt.com/share/6b0d7ae8-2d28-83ed-a36b-18ee531a9077

&emsp;Gunel added velocity and `update(dt, direction)` to `player.js`. The method applies acceleration, exponential friction, a stopping threshold and a maximum speed. It updates position using velocity and the time between frames. She also gave the player its own ambient, diffuse and specular material values and shininess. The existing `totalVolume` and `effectiveRadius()` remained available for later growth.<br>
*Gunel discussed movement physics, speed limits and player materials with AI and reviewed the implementation:* https://chatgpt.com/share/6b0db276-b0a4-83ed-8896-53dfc720d82b

Gunel also added Blinn-Phong lighting and connected keyboard movement to the game. In `katamari-C2.html`, she replaced normal-based colouring with lighting shaders. The vertex shader transforms positions and normals into eye coordinates. It passes the light and eye vectors to the fragment shader. The fragment shader combines ambient, diffuse and specular light. Its specular calculation uses the halfway vector between the light and view directions. Surfaces facing away from the light receive no specular highlight. She also updated the controls text to include WASD and arrow keys.

In `katamari-C2.js`, she added the lighting uniform locations and a fixed point light in world coordinates. Each frame, the view matrix transforms the light into eye coordinates. `setModelView()` also sends the normal matrix for each object. This is the inverse transpose of the model-view matrix. `setMaterial()` multiplies the light and material colours component by component, then sends the results and shininess to the shader. She used it to give the ground a green, matte material.

For input, she stored held keys in `keysDown`. Lower-case key names allowed the controls to work with Caps Lock, and arrow keys no longer scrolled the page. `onWindowBlur()` cleared the keys and stopped mouse dragging when the window lost focus. This prevented movement from continuing after a missed key-release event. `getInputDirection()` combined the camera's forward and right vectors. The new main `update(dt)` passed that direction to `player.update()` before drawing. She also added `ACCELERATION`, `FRICTION`, `MAX_SPEED` and `STOP_SPEED`.<br>

The shader uniforms included `uNormalMatrix`, `uLightPosition`, `uAmbientProduct`, `uDiffuseProduct`, `uSpecularProduct` and `uShininess`. The vertex shader passed `vLight` and `vEye` to the fragment shader. Keeping these vectors in eye coordinates made their directions comparable. The normal matrix preserved the appropriate normal direction under the model-view transform. The fragment shader then used the material products to calculate each object's colour and highlight.
*Gunel discussed lighting, eye coordinates, the normal matrix, materials and keyboard movement with AI and reviewed the implementation:* https://chatgpt.com/share/6b0db733-265c-83eb-893a-9bd3cd818461

1 December 2026
---
<ins>When the game started or restarted, a checkerboard briefly appeared before the textures. The scene was being drawn while the image files were still loading. Lala changed the startup sequence so drawing began after all the textures were ready. This let the first frame show the intended images instead of the temporary pattern.</ins>

<ins>Khavar worked on keeping the camera inside the sky sphere as it moved farther from the player. She discussed two approaches with AI: adding a separate helper or placing a check in the existing camera calculation. She chose the existing calculation because the camera position was already available there. This kept the limit close to the code that placed the camera.</ins>

<ins>Khavar also changed the player's material from yellow to white. The earlier colour would tint the red satin image when the shader combined them. White allowed the texture to keep its original colour. The sky had another requirement. Since it surrounded the scene, its inside needed to remain visible. Lala used the texture without ordinary object lighting for that background.</ins>

&emsp;Lala added texture support to the shaders in `katamari-C2.html`. The fragment shader samples `uImage0` at `vTexCoord`. It multiplies the texture colour by the ambient and diffuse lighting, while the specular highlight stays white. She added `uUseLighting` so the sky could show its texture without object lighting. This avoided darkening the inside of the sky sphere, whose normals point outwards.

In `katamari-C2.js`, she stored the image paths in `TEXTURE_FILES` and added indices for grass, sky and player textures. The other balls selected from the remaining textures. `loadTexture()` first creates a 64-by-64 checkerboard. When the image loads, it replaces that placeholder and generates mipmaps. Rendering now waits until all textures have loaded. A loading error displays a message that suggests using a local server.

She also added the skybox: a sphere with radius `SKY_RADIUS` and the cloud texture, drawn first in `render()` with lighting turned off. The grass texture repeats 12 times on the plane, and the plane material is light grey so the grass keeps its colour.<br>
*Lala used Claude to understand the texture and skybox code:* https://claude.ai/share/14864661-d469-4ae7-ac86-22a9c666f06c

&emsp;Khavar added a check in `camera.js` to keep the camera inside the sky sphere. `eye` is the camera's position, and `length(eye)` measures its distance from the scene's origin. If that distance exceeds `CAMERA_MAX_FRACTION * SKY_RADIUS`, the code scales the position back to the limit.<br>
*Khavar compared an inline camera check with a separate helper and asked AI to avoid confusing variable names. This continued her earlier camera discussion:* https://chatgpt.com/share/6b0f0934-6254-83eb-9a63-6c2a780f36a8

She updated `sphere.js` so each ball draws with its assigned random texture.<br>

The image-loading callback bound the appropriate texture again before replacing its checkerboard data. It then generated mipmaps for drawing the image at smaller sizes. Texture selection remained separate from mesh geometry, so the same sphere mesh could display different images. The grass used repeated texture coordinates across the plane. The sky sphere was drawn first with lighting disabled, followed by the ordinarily lit scene objects.
*Khavar requested and checked the short texture update with AI:* https://chatgpt.com/share/6b0f0f28-1ee0-83eb-8284-cdd8547c8c37

She set the player texture to red satin, which was at texture index 2 in this version. She also changed the player's base material from yellow to white. Multiplying the texture colour by white preserves its original colour.

**Texture sources:** The texture images used at this stage (`nat-grass`, `nat-cloudsky`, `art-satin-red`, `nat-water`, `nat-marble`, `4-black-dots`, `nat-cowspots` and `art-circuit`, all `.bmp`) came from the CSCI 2408 Fall 2026 Lab 11 "gl-texture" material. They were provided by Araz Yusubov in `obj-files/textures/`. The team used these images without modification.

2 December 2026
---
<ins>The ball could already move across the plane, but it still needed to roll as it travelled. Khavar sent the player class to AI and worked through the suggested rotation code. She simplified the response and asked for another check. She also requested visual examples to understand which way the ball should turn when it changed direction.</ins>

<ins>The amount of turning needed to match both the distance travelled and the Katamari's size. Over the same distance, a small ball should turn more than a large one. Khavar used the effective radius for this calculation. This connected rolling to the size value already prepared for growth and the camera.</ins>

<ins>The ball also needed to keep the turns it had already made. Khavar stored its orientation and added each new rotation to it. This allowed the texture to continue turning as the ball moved in different directions. The same orientation would later help collected balls stay in place on the Katamari as it rolled.</ins>

&emsp;Khavar updated `player.js` with an orientation matrix and rolling calculations. She also updated the player's model matrix so the stored orientation affected drawing. The existing velocity still controlled movement across the ground.<br>

The distance for a frame came from speed multiplied by delta time. The code only applied a new roll when that distance was greater than zero. The cross product with the upward vector gave an axis across the movement direction. After calculating the angle, the code combined the new rotation with the existing orientation. The model matrix then applied scale, orientation and translation when drawing the ball.
*Khavar sent the Player class to AI and requested rolling code. She simplified the response, asked for another review and requested visual explanations of the axis and angle:* https://chatgpt.com/share/6b105dc8-9178-83ed-8000-abc0dd47bfa5

3 December 2026
---
<ins>Lala and Khavar met to bring their changes together. After pushing to <code>main</code>, they ran the project and saw a blank screen. They checked the combined code and found missing values for the sun's orbit and colours. Adding those values restored the scene. The problem became visible when they ran the changes together.</ins>

<ins>Khavar also reviewed the day-night calculations with AI. Some responses were longer than necessary and introduced numbers where the file already had suitable variables. She checked those suggestions against the existing code and worked on making the update shorter and clearer. The lighting needed warm colours near sunrise and sunset, with enough light left to see the scene at night.</ins>

<ins>Lala worked on what should happen when the Katamari touched another ball. A small enough ball could stick to it, while a larger ball would cause a bounce. Once collected, a ball needed to follow both the player's movement and its rolling. She stored it relative to the player for this reason. These methods still needed to be connected to the main collision checks and drawing loop.</ins>

&emsp;Khavar updated the day-night lighting in `katamari-C2.js`. Sunlight becomes warmer near sunrise and sunset. A small amount of ambient light keeps the scene visible at night.<br>
*Khavar sent the main file to AI for help with update(). She reviewed the suggestions and asked for shorter code that used the existing variables:* https://chatgpt.com/share/6b107e9a-fdb4-83ed-98ad-52da6b3a09b6

&emsp;Lala and Khavar restored the missing constants in `katamari-C2.js`. These defined the sun's 60-second orbit, distance, tilt and colours. The project displayed the scene again after the fix.

&emsp;Lala added ball attachment and collision methods to `player.js`. Smaller balls could attach and rotate with the Katamari. Each pickup increased its total volume. Larger balls caused a bounce response and a position correction to reduce overlap. She also added methods to calculate the world positions and model matrices of attached balls.<br>

The attachment methods stored a ball relative to the player instead of leaving it at a fixed world position. They could then calculate its current world position when needed. The attachment model matrix also included the player's orientation, making the collected ball roll with it. The bounce response handled a different case. It changed motion and corrected the player's position when a ball was too large to collect.
*Lala discussed bounce behaviour and overlap prevention with Claude:* https://claude.ai/share/3dd57cb7-693c-4f18-9495-eaef760a729b

4 December 2026
---
<ins>Khavar connected Lala's attachment and bounce methods to the main game loop. During the AI discussion, she realised that two required constants were missing. She had thought they were already in the file, so she checked before adding them. This was part of bringing the player methods and the main collision code together.</ins>

<ins>She also discussed when to get the list of the Katamari's parts. Getting it once before checking the free balls meant the loop could reuse that list. However, a bounce could move the player, and a pickup could add another part before the loop finished. Later checks could then use older information. Khavar kept the existing approach for the time being and left the question open for the team.</ins>

<ins>The two constants controlled different parts of the contact behaviour. One decided whether a ball was small enough to collect. The other controlled the bounce response when it was too large. Keeping those settings separate allowed the pickup rule and bounce strength to be adjusted independently. The code also needed to draw collected balls through the attachment list after removing them from the free balls.</ins>

&emsp;Khavar connected Lala's methods to `katamari-C2.js`. She added `ATTACH_RATIO = 1.0` for pickup eligibility and `RESTITUTION = 0.6` for the bounce response. She implemented `checkCollisions()` and called it after `player.update()`. The function checks free balls against the core and attached balls. A new loop in `render()` draws the attachments using their model matrices.<br>

The collision checks considered the player's core and every previously attached ball in the saved parts list. A successful pickup updated the player and removed that sphere from the free-ball list. The same ball then appeared through the attachment-rendering path. A ball that was too large used the bounce method instead. Calling this logic after movement meant the checks used the player's newly updated position at the start of the collision pass.
*Khavar requested collision and attachment-rendering code from AI. They also discussed the missing constants and the timing of getParts(), as described above:* https://chatgpt.com/share/6b1276e6-68a4-83eb-8e05-4e8e2cc10a87

7 December 2026
---
<ins>Fikrat worked on keeping the whole Katamari inside the sky boundary. Checking only the main ball would miss attachments that stuck out past it. The effective radius described the total volume, so it could not show the full outer reach. He added a measurement that included those attachments. The boundary check then ran after ball collisions, when new pickups had already been added.</ins>

<ins>He also added a helper for very slow movement after the player released the controls. At this stage, <code>settleOnGround()</code> brought the player to a stop. Despite its name, it did not yet move the Katamari up or down to rest on the grass. The height adjustment came in the later review of this work.</ins>

<ins>At the boundary, the player needed both a position correction and a change in motion. Changing velocity alone could leave part of the Katamari outside the allowed area for another frame. Moving it back without changing velocity could send it straight toward the edge again. Fikrat's boundary method combined these actions to produce the bounce.</ins>

&emsp;Fikrat added three methods to `player.js`. `settleOnGround(dt)` stops very slow movement when no movement key is pressed. `boundingRadius()` measures the player's outer size, including attached balls. `bounceOffSky()` makes the player bounce back at the sky boundary. He called the stopping helper after friction in `Player.update()`. In `katamari-C2.js`, he added `SETTLE_SPEED` to set the stopping threshold and called `player.bounceOffSky()` after `checkCollisions()`.<br>

`boundingRadius()` included the distance of each attachment from the player's centre and that attachment's own radius. This accounted for its farthest edge. `bounceOffSky()` compared the player's reach with `SKY_RADIUS` and applied a response at the boundary. These additions were separate from the camera's existing sky limit. One constrained the player's collected shape, while the other constrained the viewing position.
*Fikrat sent the latest player and main files to AI and requested code and explanations for attachment, collisions and the new helpers:* https://chatgpt.com/share/6b14e6b0-0444-83eb-a7f1-b7a46fd0c9a9?ogimg=plain

8 December 2026
---
<ins>Fikrat added a size display and a collected-ball counter so the player could follow their progress. The two numbers were useful for different reasons. Collecting several small balls would not add the same volume as collecting several large ones. The size value showed that difference, while the counter showed how many balls had been collected.</ins>

<ins>He also changed how the keyboard input was read. Using the physical positions of the movement keys allowed them to work with an Azerbaijani keyboard layout. The direction of movement still came from the camera. This addressed the keyboard-layout issue while keeping the controls consistent with the view.</ins>

<ins>The display needed to keep up as the Katamari collected balls. Fikrat updated it during drawing, so both values reflected the player's current state. He used effective radius for the size label. That gave the uneven collected shape one consistent size measurement, even though individual attached balls could extend farther from the centre.</ins>

&emsp;Fikrat added a size display to the `katamari-C2.html` file and placed it in the top right corner. In `katamari-C2.js`, he used `textContent` to display the current effective radius and `player.attachments.length` to show the number of collected balls. Both values are updated every frame in `render()`. He also changed `e.key` to `e.code` and updated the movement keys so they work on the Azerbaijani keyboard layout.<br>

The display used `player.effectiveRadius()` for size and `player.attachments.length` for the count. Assigning `textContent` updated the visible label without rebuilding the game objects. For keyboard input, `e.code` identified the physical key, such as `KeyW`. This differed from `e.key`, which depended on the active keyboard layout. The corresponding checks for movement were updated to use those physical-key names.
*Fikrat requested code and explanations of textContent and the attachments array length:* https://chatgpt.com/share/6b183f20-fafc-83ea-a96d-681063202ec8?ogimg=plain

9 December 2026
---
<ins>The team met to review Fikrat's recent changes, including stopping, the sky boundary, keyboard input and the display. They noticed that coming to a stop did not make the collected shape rest correctly on the grass. Some attached balls could go below the ground or remain above it while rolling. Lala worked on using the lowest ball to adjust the player's height.</ins>

<ins>They also noticed that the sky bounce could move the player vertically. Its direction included a height component, which could interfere with the ground adjustment. Lala changed the response to act along the ground. This let the ground-settling method handle height while the boundary method kept the player inside the playing area.</ins>

<ins>The updates needed to happen in a suitable order. A pickup could change which ball was lowest, so settling followed collection. The boundary check came afterward and preserved the adjusted height. Looking at this order helped explain why changing one method alone was not enough. The methods also needed to work together during the same frame.</ins>

&emsp;The review led to changes in `player.js` and `katamari-C2.js`. The existing friction and stopping condition remained in the movement code.

&emsp;Lala changed `settleOnGround()` to find the lowest point of the core and all attached balls. If a part goes below the ground, the Katamari moves up immediately. If the lowest point is above the ground, it moves down smoothly using delta time. She removed the redundant velocity threshold from this helper. She also changed `boundingRadius()` to use local offsets and made `bounceOffSky()` apply a horizontal response. The game loop now performs ground settling after ball collisions and before the sky boundary check. `SETTLE_SPEED` changed from `0.08` to `10.0` because it now controlled vertical settling instead of stopping speed.<br>

The lowest point was calculated as a part's centre height minus its radius. The helper compared this value across the core and attachments. A negative result meant some geometry was below the ground, so the player was raised by that amount. A positive result meant there was a gap. Multiplying that gap by a delta-time-based factor lowered the player gradually. The factor was limited so the correction would not move past the ground.
*Lala discussed the mathematics of ground settling and boundary collisions with Claude and evaluated the earlier algorithms:* https://claude.ai/share/ec9560c3-9952-4ebd-bc48-d4c2855f4f79

10 December 2026
---
<ins>Lala suggested splitting the player file because it had become harder to follow as features were added. The team agreed to keep movement, rolling and attachment in <code>player.js</code> and move collision methods to <code>playerCollision.js</code>. The aim was to make the code easier to read while keeping the same game behaviour. They also reviewed comments in the camera, sphere and player classes.</ins>

<ins>Fikrat discussed how to draw the stars with the team and AI. Each star could be drawn as a point, but the other objects still needed triangles. He added a drawing-mode option and kept triangles as the default. This meant the star code could request points without requiring changes to the existing drawing calls.</ins>

<ins>During the comment review, the team found explanations that needed to be clearer. Camera directions, attachment positions and rolling calculations were especially useful places to explain the purpose of a value. A formula alone could be difficult to connect to the game. Simpler comments helped readers follow how those calculations affected what appeared on screen.</ins>

&emsp;The player methods were split between `player.js` and `playerCollision.js`. `katamari-C2.html` was updated to load the new file. This kept the existing game logic while separating the collision methods.<br>
*Lala discussed splitting the player files with Claude while preserving game behaviour:* https://claude.ai/share/4ad16634-b88f-4bea-99e7-9f9fd0f3ecee

&emsp;The team updated comments in `camera.js`, `sphere.js` and `player.js` to explain the code more clearly.

&emsp;Fikrat added `makeSkySphere()` and `#addSkyPoint()` to `mesh.js` to generate the upper half of the sky sphere. He added `makeStars()` for stars with random positions and different brightness levels. Their texture coordinates allow the sky shader to hide stars behind clouds. He also added the optional `mode` parameter to `draw()`. Stars can use `gl.POINTS`, while existing calls continue to use the default `gl.TRIANGLES`.<br>

`playerCollision.js` added methods to the existing `Player` class through its prototype. The class therefore had to be loaded before those methods were defined. For stars, the optional mode let the mesh use point drawing rather than interpret each group of vertices as a triangle. The texture coordinates associated each point with a position in the sky texture. This prepared the data needed for cloud-based visibility.
*Fikrat sent mesh.js to AI and requested changes for an optional drawing mode. They discussed the existing mesh buffers and star texture coordinates:* https://chatgpt.com/share/6b1aca5f-db00-83eb-a878-21ccf4eda316?ogimg=plain

11 December 2026
---
<ins>The team discussed generating clouds in code instead of using the existing image. Khavar worked with several layers of value noise to give the texture larger shapes and smaller details. She chose cubic interpolation during her AI discussion to keep the calculation simpler. She first kept the functions in the main file. Lala later moved them into <code>clouds.js</code> during the wider reorganisation.</ins>

<ins>The cloud work also needed to account for the horizon. Fine details could become too small to show clearly there and appear to flicker as the view moved. Khavar used a footprint calculation to reduce those details. This helped the generated texture suit the way it would be seen in the sky, rather than keeping the same level of detail everywhere.</ins>

<ins>Lala connected the clouds to the wider sky work, with changing light, the moon and stars. The growth work also built on earlier methods. Calculating total volume was already possible, but the visible core now needed to grow with that value. Attached balls had to move with the part they were connected to so the collected shape stayed together as the core enlarged.</ins>

<ins>The team also met in person at the university on December 11 to test the game. During play, they noticed that a large free ball could hide the Katamari when the camera moved close to it or entered it. This made the view difficult to use. They identified the problem during this test, and the fading fix was implemented on December 12.</ins>

&emsp;Khavar added `smoothstep()`, `hash2()`, `valueNoise()`, `cloudNoise()` and `makeCloudTexture()` to `katamari-C2.js`. A footprint calculation reduces fine cloud details near the horizon to limit flickering. The generated texture stores cloud density in its red channel and thickness in its green channel. At the end of this initial step, the texture was ready for the shader but had not yet been connected to rendering.<br>
*Khavar reviewed value noise and fractal Brownian motion with AI using an earlier main file. She compared file organisation and interpolation options, discussed horizon flickering, and simplified calculations, texture settings and comments:* https://chatgpt.com/share/6b1b05cf-0790-83ed-8b8e-32ea6418e782

&emsp;Lala continued the sky work after the player-file split described on December 10. She developed `sky.js` to control the sun and moon, sky colours and scene lighting. She extended the shaders for sunlight glow, cloud shading and stars that appear gradually at night. The cloud texture was then connected to the sky rendering.

She moved constants into `config.js`, input handling into `input.js` and cloud generation into `clouds.js`. The JavaScript files were organised in the `js` folder, and the HTML script paths were updated. This later reorganisation moved the cloud functions out of the main file.

Lala also enlarged the playing area and adjusted the free balls into three size groups, with a target total of 150. The group counts were tuned during the day. The final configuration contains 30 small, 60 medium and 60 large balls. She improved how attachments fit together and set maximum movement speed to 20 m/s and acceleration to 40 m/s^2.<br>
*Lala used these AI conversations for ideas, reasoning, code generation and explanations:*

- Day and Night Cycle with Sun and Moon: https://claude.ai/share/2d9e03c5-dcb0-4670-9f32-a7f23c264841
- Katamari Game – Stuck Balls: https://claude.ai/share/b18082e1-332c-4b80-9aca-33f5f19a6707

&emsp;Gunel continued work on growth and attachment. The earlier `totalVolume`, `effectiveRadius()` and attachment methods were already part of the player class. The new growth behaviour enlarged the visible core using `CORE_GROW` and kept it from shrinking. Each attachment stored which part it was connected to. When the core grew, directly attached balls moved outward, and balls attached to those balls followed their parent. Local positions and rotations continued to keep the collected balls moving with the Katamari.

`ATTACH_RATIO` remained the pickup threshold. Collision handling now passed the touched part's index to `attach()`, allowing the attachment code to identify its parent. The existing rendering loop continued drawing the collected balls with their attachment model matrices.<br>

In the reorganised sky system, `initSky()` prepared the sky resources, `updateSky(dt)` advanced the changing sky and lighting, and `drawSky()` rendered its elements. The main game called those functions instead of keeping all sky logic in one place. For growth, `attach(s, part)` identified whether the new ball touched the core or an attachment. The saved parent index allowed connected balls to move together as the core expanded.
*Gunel discussed increasing the visible core radius as balls were collected:* https://chatgpt.com/c/6b1bdb14-c45c-83eb-a2da-0973f98ea832

&emsp;The team used [Google Gemini AI](https://share.gemini.google/X6WwP9Pp0kxN) to generate decorative ball textures. They combined these with textures from the lab material to add visual variety.

12 December 2026
---
<ins>Lala worked on the camera problem found during the previous day's university test. She discussed a fading solution with Claude so the camera could keep its existing movement. A free ball close to the camera would gradually become transparent. As the camera moved away, the ball would become visible again. This allowed the player to see the Katamari through the nearby ball.</ins>

<ins>Distance to the ball's surface was only part of the calculation. The camera could start cutting through the visible surface before reaching it because of the near clipping plane. The fade needed an extra margin so the ball disappeared before that cut became visible. This addressed the surface-clipping problem as well as the loss of the player's view.</ins>

<ins>The change affected how nearby free balls were drawn. The camera could still pass through one, but that ball would fade from view. The drawing order and transparency settings were therefore part of the fix. Those settings also needed to be restored afterward so other objects kept their normal appearance. The existing movement and collision rules stayed in place.</ins>

&emsp;Lala stored the camera's world position in `camera.js` and added `getBallAlpha()`. This function calculates opacity from the distance to a free ball's surface. It uses a 2-metre fading distance and a margin based on the near clipping plane. The fragment shader received `uAlpha` to control transparency alongside the existing lighting.

In `katamari-C2.js`, the rendering loop separates solid free balls from balls that need fading. It draws the solid balls, followed by the Katamari and its attachments. `drawFadingBalls()` then draws the fading balls over the completed scene. This order allows the Katamari to remain visible through them. The transparency pass changes how those free balls are drawn while leaving the existing movement and collision calculations in place.<br>

`getBallAlpha()` clamps opacity between 0 and 1. It subtracts the ball's radius and the near-plane margin from the camera-to-centre distance, then uses `FADE_DISTANCE` to determine the transition. During the fading pass, blending combines the ball colour with the scene behind it. Depth testing remains available, but depth writes are disabled for those balls. Afterwards, the code restores depth writes, disables blending and culling, and resets the opacity uniform.
*Lala discussed the camera clipping fix with Claude:* https://claude.ai/share/bc266cb6-191c-46c7-b31e-ae2b9defe8e6
