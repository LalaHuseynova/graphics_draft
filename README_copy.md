# {Poetic/Project name}
Presented in partial fulfillment of the requirements of the CSCI 2408: Computer Graphics course at [ADA University School of IT and Engineering](https://www.ada.edu.az/site).
|     |     |     |
|:--- |:--- |:--- |
| **Team member** | **Contribution to the project** | **Estimated %** |
| {Student Name 1} | {Description of the work contributed} | {X}% |
| {Student Name 2} | {Description of the work contributed} | {X}% |
| {Student Name 3} | {Description of the work contributed} | {X}% |
| {Student Name 4} | {Description of the work contributed} | {X}% |

25 November 2026
---

<ins>We set a goal of at least two meaningful commits each working day including developer log update so there would be a record of our progress. We also agreed to share the work and stay in touch while we did it. That way, if someone got stuck or needed another person's code, we could work it out together.</ins>

We discussed how we would organize our work as a team and agreed to aim for at least two meaningful commits each working day. We also agreed to stay in regular contact, share responsibilities, and help each other understand and solve problems whenever any of us faces difficulties.

26 November 2026
---

<ins>Watching the gameplay together gave us a starting point for working out how the main mechanics could work in WebGL. The first step was getting a full-window canvas and simple shaders in place. We used the direction each surface faces to colour it, so we could see the shape of an object before adding lighting.</ins>

We watched the Katamari Damacy gameplay together and discussed how we could implement the main game mechanics in WebGL.

Lala renamed the main HTML and JavaScript files according to our team name (C2) and worked on the initial HTML setup. She adjusted the canvas to fill the browser window,  and set up the vertex and fragment shaders. For now, we use normals to colour the objects and check their appearance before adding lighting.

27 November
---

<ins>The first scene needed to show a single ball resting on a plane. Gunel made the two shapes and Khavar put them on screen. Depth testing made the closer surfaces show in front, and raising the ball by its radius put its bottom at ground level. We used a fixed camera behind and above the ball for this setup.</ins>

Khavar set up the WebGL scene using the existing shaders. She enabled depth testing so closer surfaces appear in front. She also made the canvas and viewport resize with the browser window. She used the mesh methods to create the sphere and ground plane, then uploaded both meshes to the GPU. She placed a fixed perspective camera behind and above the sphere. She raised the sphere by one radius so it rests on the ground. The render loop sends the matrices to the shader and draws both meshes each frame.

Gunel implemented the `Mesh` class in `mesh.js`. She created the methods for generating sphere and ground plane geometry. For the sphere, she used stacks and slices to divide its surface into triangles. She also defined the vertex positions, normal vectors, and texture coordinates for both meshes. Additionally, she implemented the GPU buffer initialization and the drawing method to transfer the mesh data to the GPU and render the geometry using WebGL.

28 November
---

<ins>We merged <code>sphere-mesh</code> and agreed to work on <code>main</code> for now because our changes were fitting together. For the next scene, we wanted randomly placed balls with room left around the player's starting spot. Lala worked through the overlap check and the field of view with Claude. A temporary view from above let us see the whole field to check the placement. The camera that follows the player would come next.</ins>

&emsp;Initially, we planned to create a separate branch for each feature and merge it into `main` once completed. While the initial WebGL work was being done on the `sphere-mesh` branch, we continued updating `README.md` on `main`, since the Developer Log is shared across the entire team and covers everyone's daily progress, regardless of which branch they work on. The work on `sphere-mesh` included `katamari-C2.html`, `katamari-C2.js`, and `mesh.js`. We have now successfully merged that branch into `main`. After discussing our workflow, we decided to continue working directly on `main` for now, as our changes are not interfering with one another. We can introduce separate feature branches later if the need arises.<br>
*Link of AI chat where the branch marging and deleting decision was discussed*: https://chatgpt.com/share/6b0b010e-e5c8-83ed-89c2-8585015f3b38 

&emsp;Lala worked on `katamari-C2.js` for the next step, which completes part of the minimum requirements: a large plane with randomly placed spheres that do not intersect each other. Before this step, the scene had only the green ground plane, the black background and one ball. Now, 40 balls with different radii (0.3 m to 3 m) are placed at random positions on the plane.

She added new constants for the scene size and the balls: `SKY_RADIUS`, `SPHERE_COUNT`, `SPHERE_MIN_RADIUS`, `SPHERE_MAX_RADIUS`, `PLAYER_RADIUS`, `START_GAP` and `MAX_ATTEMPTS`. `PLANE_HALF_SIZE` now uses `SKY_RADIUS`, so the ground will reach the sky later.

She implemented the `placeSpheres()` function, which randomly selects a position and radius for each ball and rejects it if it touches another ball or the player's starting position. Each ball's y-coordinate is equal to its radius, so it sits on the plane. `MAX_ATTEMPTS` prevents an infinite loop if there is no space left. The `init()` function now calls `placeSpheres()` after the meshes are loaded, and `render()` draws both the player ball and all the randomly placed balls. She also added a temporary camera from above (FOVY 60, eye at (0, 70, 70)) to show the whole scene and check the placement of the balls. The third-person camera will be implemented in the next step of our plan.

Additionally, she simplified parts of the code and rewrote the comments to make them easier to understand. Claude (claude.ai): Lala discussed the ideas before coding: how to place random spheres without overlap, how the overview camera should see the whole plane, and the maths of the field of view. Link: https://claude.ai/share/df167a92-828e-4f2b-a06e-1132d8223507

&emsp;Khavar created sphere.js for the random balls used by placeSpheres() in the kamatari-C2.js. The constructor(position, radius) saves a ball’s center and size. getModelMatrix() scales the shared unit sphere to that radius and moves it to the saved position. intersects(otherPosition, otherRadius) finds the distance between two centers and compares it with the sum of their radii, so placeSpheres() can reject overlapping balls. draw(modelMatrix) draws one ball using the shared sphereMesh. It uses the ball’s saved position and radius unless a different matrix is provided.<br>
*Link of AI chat for sphere.js where methods, functions, distance calculations are discussed and partial codes're reviewed*: https://chatgpt.com/share/6b0b1640-2d90-83ed-b3cc-11d226452f01

&emsp;Fikrat updated `katamari-C2.html`. He added `<script src="sphere.js">` before `katamari-C2.js` so the `Sphere` class loads first. He also changed the controls text to "Katamari: random spheres on the plane (temporary overview camera)".

29 November 2026
---

<ins>The view from above was for checking the field. For play, we switched to a camera that stays behind and above the Katamari and looks a little ahead so the player can see where they are going. We used the radius of one ball with the same volume as the main ball and its pickups together to set the camera distance and height. That gave the camera a way to move back and up as the Katamari grows. The player could also change the angle and height with the mouse.</ins>

&emsp;Gunel created `player.js` and implemented the `Player` class, which extends the existing `Sphere` class. Since the player is also a sphere, it inherits the existing position, radius, `getModelMatrix()` and `draw()` functionality. She added a `totalVolume` property to keep track of the Katamari's total volume. She also implemented the `effectiveRadius()` method, which calculates the radius of a sphere with the same volume as the entire Katamari. This will allow the game to represent the Katamari's growth as it collects other objects and provide the basis for adjusting the camera distance as the Katamari gets bigger.<br>
*Link of AI chat where the Player class design, volume calculation and effective radius implementation were discussed*: [https://chatgpt.com/share/6b0be8f4-6dbc-83ed-a454-6c24e1e0afba](https://chatgpt.com/share/6b0be8f4-6dbc-83ed-a454-6c24e1e0afba)

&emsp;Khavar added `camera.js` so the camera follows the ball from behind and above. They made it look a little ahead of the ball so the player can see where they’re going. The `constructor()` sets the camera’s starting angle (`yaw`), height (`heightFactor`), distance behind the ball (`distanceFactor`), and how far ahead it looks (`aheadFactor`). The `getForward()` function works out which way is forward after the player turns the camera with the mouse. The camera uses that direction to figure out where behind and ahead of the ball are. The `getViewMatrix(target, radius)` function works out where to put the camera (`eye`) and where to point it (`at`). Here, `target` is the ball’s center. In the code, `heightFactor * radius` sets how far up the camera goes, `distanceFactor * radius` sets how far back it goes, and `aheadFactor * radius` sets how far ahead it points. As the ball grows, the camera moves back and up so the ball still looks about the same size on screen.<br>
*Link of AI chat where needed methods discussed, asked and logic and code explanations were requested with visualizations*: https://chatgpt.com/share/6b0bf75e-fec8-83ed-8c0b-e353532aaee2 

&emsp;Lala worked on `katamari-C2.js` and `katamari-C2.html` to add the third-person camera and mouse controls. First, she connected the `Player` and `Camera` classes written by her teammates. She created both objects in `init()` and used `player.draw()` to draw the player ball. Next, she updated `transform()` to replace the old camera with a third-person camera. The camera stays behind and above the player, keeping the ball at the bottom centre of the screen. The camera moves back and the near clipping distance increases as the ball grows.

She also added mouse controls using `onMouseDown()`, `onMouseUp()` and `onMouseMove()`. Dragging the mouse left or right rotates the camera, while dragging it up or down changes the camera height. The height is limited between 1.5 and 8 ball radii. Dragging stops when the mouse button is released or the window loses focus. Finally, she updated `katamari-C2.html` to load `player.js` and `camera.js` and added instructions for mouse controls. <br> *Link of AI chat where needed methods discussed, asked and logic and code explanations were requested with visualizations*:
https://claude.ai/share/5569038c-76ed-49e5-aa39-2775520b6f54

30 November 2026
---

<ins>Once the mouse could turn the view, the movement keys needed to follow the camera. We used the camera's forward and right directions so W still moves the ball away from the camera after the view turns. Acceleration and friction let the ball build up speed and slow down again, with a limit on top speed. We switched from colouring by surface direction to Blinn-Phong lighting so the balls could show different materials and highlights.</ins>

&emsp;Khavar added `getRight()` to the `Camera` class in `camera.js`. It uses the camera’s yaw to calculate the right direction on the XZ plane, perpendicular to the direction returned by `getForward()`. The formula is `R = (cos(θ), 0, sin(θ))`, where `θ` is the yaw converted to radians. For example, at 90° yaw, forward is `F = (1, 0, 0)` and right is `R = (0, 0, 1)`. `R` for D and `-R` for A is planned so the player moves left and right relative to the camera.<br>
*Link of AI chat where `getRight()` logic is compared to `getForward()` and the code is reviewed* : https://chatgpt.com/share/6b0d2cf9-5670-83eb-87ef-eb17f46e141f

She also added `materialAmbient`, `materialDiffuse`, `materialSpecular`, and `shininess` to the `Sphere` class in `sphere.js`. Each sphere gets one random color for both ambient and diffuse lighting. The color uses `vec4` with random red, green, and blue values and alpha set to `1.0`. All spheres use the same neutral highlight color. Each sphere has an equal chance of being matte, with shininess from 5 to 10, or glossy, with shininess from 80 to 120. Higher shininess makes the highlight smaller and sharper. These properties will be used when we add lighting in `katamari-C2.js`. If the lighting code expects three color values and we run into a format mismatch, she’ll switch the material colors from `vec4` to `vec3`.
*Link of AI chat where added variables and functions ideas were gotten and discussed and partial of code're checked and some of them were required from AI. And this chat is branch of older sphere class chat, like continuation of it*: https://chatgpt.com/share/6b0d7ae8-2d28-83ed-a36b-18ee531a9077

&emsp;Gunel extended the `Player` class in `player.js` with movement and appearance functionality. Added a velocity vector initialized to zero and implemented an `update(dt, direction)` method that handles acceleration, exponential friction, stopping when the speed becomes sufficiently small, and limiting the maximum speed. The player's position is updated using velocity and delta time. Also initialized independent material properties (ambient, diffuse, specular, and shininess) to give the Katamari its own appearance. Retained `totalVolume` and `effectiveRadius()` to support future growth functionality.<br>

*Link to the AI chat where movement physics, acceleration, friction, maximum speed, and material properties are discussed and the implementation is reviewed:* https://chatgpt.com/share/6b0db276-b0a4-83ed-8896-53dfc720d82b

&emsp;Gunel added Blinn-Phong lighting and keyboard movement to the game. In the HTML file, she replaced the temporary normal-colour shading with Blinn-Phong lighting. In the vertex shader, she added the `uNormalMatrix` and `uLightPosition` uniforms. The vertex position is now computed in eye coordinates and the normal is transformed into eye space with the normal matrix. The vectors from the surface to the light (`vLight`) and to the camera (`vEye`) are passed to the fragment shader as varyings. In the fragment shader, she removed the normal-based colouring and implemented Blinn-Phong shading with the halfway vector between the light and eye directions. The final colour is the sum of the ambient, diffuse and specular terms, taken from the `uAmbientProduct`, `uDiffuseProduct`, `uSpecularProduct` and `uShininess` uniforms. The specular highlight is turned off on surfaces facing away from the light. She also updated the on-screen controls text to show the new movement keys (W A S D / arrows) along with mouse-drag rotation.<br>

&emsp;In `katamari-C2.js`, she got the locations of all the new lighting uniforms and defined a fixed point light in world coordinates, with its ambient, diffuse and specular colours. Every frame, the light position is converted to eye coordinates with the view matrix before it is sent to the shader. She extended `setModelView()` so it also computes and sends the normal matrix (the inverse transpose of the model-view matrix) for each object. She added a `setMaterial()` helper that multiplies the light colours by the material colours, component by component, and sends the resulting products and the shininess to the shader. She used it to give the ground plane a green, matte material. For movement, she added keyboard handlers that store the currently held keys in a `keysDown` object. Key names are converted to lower case so the controls also work with Caps Lock, and the arrow keys are prevented from scrolling the page. A new `onWindowBlur()` handler stops the mouse drag and clears all keys when the window loses focus, so the ball doesn't keep moving after a missed keyup event. `getInputDirection()` builds the movement direction from the camera's forward and right vectors, so W always moves the ball away from the camera, even after the view is rotated. A new `update(dt)` function passes this direction to `player.update()` and is called in `render()` before drawing. Finally, she added the `ACCELERATION`, `FRICTION`, `MAX_SPEED` and `STOP_SPEED` constants for the player's movement physics.<br>

*Link to the AI chat where Blinn-Phong lighting, eye-space calculations, the normal matrix, lighting uniforms and materials, camera-relative keyboard movement, and the game loop update are discussed and the implementation is reviewed:* https://chatgpt.com/share/6b0db733-265c-83eb-893a-9bd3cd818461


1 December 2026
---

<ins>A black-and-white checkerboard appeared each time the game started or restarted because the images were still loading. Lala fixed this by waiting for the textures before drawing the first frame. Khavar also needed to keep the camera inside the sky sphere as it moved back. She went over two options with AI, a check in the existing camera calculation or a separate function. She put the check where the camera position was already available.</ins>

&emsp;Lala added textures and the skybox to the shaders in `katamari-C2.html`. In the fragment shader she added a `sampler2D uImage0` that reads the texture colour with `texture2D(uImage0, vTexCoord)`. The texture colour multiplies the ambient and diffuse part of the Blinn-Phong lighting, while the specular highlight stays white. She also added a `uUseLighting` switch: when it is 0.0 the shader shows only the texture and returns, which is used for the sky, because its normals point outwards and its inside would be dark with lighting.

In `katamari-C2.js` she wrote the texture loading. The image paths are kept in a `TEXTURE_FILES` array with index constants for the grass, sky and player textures, and the balls pick a random texture from the rest. `loadTexture()` creates each texture with a 64x64 checkerboard first, then replaces it with the image in `image.onload`, binding the texture again and generating mipmaps. Initially, a black-and-white checkerboard appeared every time the game was started or restarted. Fixed this by starting rendering only after all textures are loaded. Also added an error message if a texture fails to load, suggesting the use of a local server.

She also added the skybox: a sphere with radius `SKY_RADIUS` and the cloud texture, drawn first in `render()` with lighting turned off. The grass texture repeats 12 times on the plane, and the plane material is light grey so the grass keeps its colour.

Discussion to understand the texture and skybox code:</br> https://claude.ai/share/14864661-d469-4ae7-ac86-22a9c666f06c 

&emsp;Khavar in `camera.js` added an if condition for camera not to go outside of sky. As we use `eye` for distance from center, wrote an if where `length(eye)` cannot go over of limit percentage(`CAMERA_MAX_FRACTION`)*radii.<br>
*Link of AI chat where she discussed to choose if condition or new funtion would be enough, and asked code in a way that it wouldn't cause variable confusion with kamatari-C2.js. Additionally, this chat is the second branch fo designing camera functions chat* :https://chatgpt.com/share/6b0f0934-6254-83eb-9a63-6c2a780f36a8  

Also, she updated `sphere.js` so each ball pickas a random texture when it's drawn.
*Link of AI chat where those 3 lines code're checked and asked. And made sure of simplicity of code is not broken*: https://chatgpt.com/share/6b0f0f28-1ee0-83eb-8284-cdd8547c8c37

Lastly, she updated `player.js` so player ball's texture is red satin which is texture[2]. She changed the base material from yellow to white so the texture keeps its original color(multiplying each value by 1 keep it the same).

**Texture sources:** All texture images (`nat-grass`, `nat-cloudsky`, `art-satin-red`, `nat-water`, `nat-marble`, `4-black-dots`, `nat-cowspots`, and `art-circuit`, all `.bmp`) were taken from the CSCI 2408 Fall 2026 Lab 11 "gl-texture" material (`obj-files/textures/`), provided by Araz Yusubov. We used these images without modifying them.


2 December
---

<ins>The ball could already move across the ground, and this step made it turn as it travelled. Khavar used the direction of movement to find the line the ball turns around. She divided the distance travelled by the effective radius to get the angle, so a bigger Katamari turns less over the same distance. She sent the full player class to AI, shortened the suggested code, then asked for a check and visual examples of the axis and angle.</ins>

&emsp;Khavar updated `player.js` by adding orientation, its calculating function by adding axis and angle calculation. The code now calculates which way the ball rolls and how fair the ball turns. For the same distance traveled, small ball turns more, big one turns less.<br>
*Link of AI chat where she wanted code by sending whole player class code. Addtionally, she changed code AI gave a little bit to make code much clear and less and confirmed it again to same chat.Also, requested some visualizations again to understand axis and angle calculations' logic*: https://chatgpt.com/share/6b105dc8-9178-83ed-8000-abc0dd47bfa5

3 December
---

<ins>Lala and Khavar met to bring their work together. After pushing to <code>main</code> and running the project, they saw a blank screen. They found the missing sun settings for the 60-second orbit, distance, tilt and colours, and added them to fix it. Khavar checked AI's longer suggestions for the day-night update against the variables already in the file. The lighting used warm sunlight near sunrise and sunset and kept some light at night. For collisions, smaller balls would stick and turn with the Katamari, while larger ones would cause a bounce.</ins>

&emsp;Khavar updated `katamari-C2.js` so it has day-night cycle: sunlight becomes orange when it is nearer to sunrise and sunset, and a little backgorund light keeps the scene still viisble not full dark.<br>
*Link of AI chat where she sent our katamri-C2.js code to chat for updating update() function. It was longer chat than expected as AI was giving longer codes with full of numbers while it may give with ready variables from the whole code. Checking was needed for making code also simpler and shorter.*:https://chatgpt.com/share/6b107e9a-fdb4-83ed-98ad-52da6b3a09b6

&emsp;Lala and Khavar met to discuss their progress and synchronize their work. After pushing their changes to the main branch and running the project, they noticed that nothing was displayed on the screen. After checking the code, they found that the constants for the sun's 60-second orbit, distance, tilt, and color change were missing from katamari-c2.js. They added the missing constants to fix the issue.
&emsp;Today Lala worked on ball attachment and collision handling in Player.js. She made smaller balls stick to the katamari and rotate with it. She also updated the total volume when a new ball is collected. When the katamari hits a larger ball, it bounces back to prevent overlapping. She also added methods to calculate the positions and model matrices of the attached balls to display them correctly. <br> *AI conversation link to get ideas on how to implement the bounce-off behavior and prevent balls from overlapping.* https://claude.ai/share/3dd57cb7-693c-4f18-9495-eaef760a729b 

4 December
---

<ins>Khavar asked ChatGPT about connecting the collision and drawing code. She thought the pickup and bounce constants were already in the file. A check showed both were missing, so she added them. ChatGPT suggested getting the Katamari's parts inside the collision loop. Khavar first agreed, then shared a version that got the list once before the loop. After a bounce, that list can still have old positions, and a new attachment joins the list on the next frame. Khavar kept the one-list version for now and left the question open for the team.</ins>

&emsp;Khavar connected Lala’s ball attachment and bounce code from `player.js` to `katamari-C2.js`. She added `ATTACH_RATIO = 1.0` to set which balls are small enough to pick up and `RESTITUTION = 0.6` to control the bounce. She added `checkCollisions()` and called it right after `player.update()`. It checks whether a free ball touches the Katamari’s core or any attached ball. She also added a loop in `render()` so the attached balls are drawn as the Katamari rolls. **BUT** here we have one thing to keep in mind and will discuss later with the team: Khavar first agreed with ChatGPT’s suggestion to call `player.getParts()` inside the outer loop. She then shared a version that gets the parts once before the loop so every free ball can use the same list. ChatGPT pointed out that after a bounce, later checks in the same frame can use old positions, and newly attached balls only count starting the next frame.They discussed the their reasonings. However, Khavar kept the call before the loop for now. The team will discuss whether to move it inside.

*Link of AI chat where Khavar required code for `checkCollisions()` function and implementation code for drawing. Addtionally, she realised during chat she actually didn't add `ATTACH_RATIO` and `RESTITUTION` to her code in `katamari-C2.js` although she thought she has. After checking the code, she made sure she does not have and confirmed to add with the chat. It was the confusion with the chat happened while writing `checkCollisions()`. Not to forget, she left chat with the issue described above. She has decided to keep the code in a way where `player.getParts()` is before the outer loop in `checkCollisions()`. After discussion with the team, they may change it. Lastly, probably because she has said some azerbaijani exclamatories with her microphone in her first prompt which also led some misspelling, GPT named the chat as `Katamari Kodunu Bağlama`. Renaming chat didn't work when sharing public link so that she couldn't make it name of the chat clearer* : https://chatgpt.com/share/6b1276e6-68a4-83eb-8e05-4e8e2cc10a87


7 December
---

<ins>As balls attach, some stick out past the main ball. Fikrat measured the outer reach of the whole Katamari so the bounce at the edge would account for those balls. The game checked the boundary after ball collisions, when any new pickups were already attached. The first version of the settling helper handled coming to a full stop when the ball was moving slowly and no key was held.</ins>

&emsp;Fikrat added three methods to `player.js`. `settleOnGround(dt)` stops very slow movement when no movement key is pressed. `boundingRadius()` measures the player's outer size, including attached balls. `bounceOffSky()` makes the player bounce back at the sky boundary. He called the stopping helper after friction in `Player.update()`. In `katamari-C2.js`, he added `SETTLE_SPEED` to set the stopping threshold and called `player.bounceOffSky()` after `checkCollisions()`.

*Lınk of AI chat where Fikrat asked for explanations of ball attachment, collisions, and the new functions. He also asked the code by sending last versions of `player.js` and `katamari-C2.js`* : https://chatgpt.com/share/6b14e6b0-0444-83eb-a7f1-b7a46fd0c9a9?ogimg=plain

8 December 
---

<ins>The player needed to see how large the Katamari had grown and how many balls it had picked up. The radius and the count show different things, since a large pickup can change the size more than a small one. Updating the display as the game draws each frame keeps both numbers current. Fikrat used the physical key positions so the movement controls would work when the keyboard was set to Azerbaijani.</ins>

&emsp;Fikrat added a size display to the `katamari-C2.html` file and placed it in the top right corner. In `katamari-C2.js`, he used `textContent` to display the current Katamari radius and `player.attachments.length` to show the number of collected balls. Both values are updated every frame in `render()`. He also changed `e.key` to `e.code` and updated the movement keys so they work on the Azerbaijani keyboard layout.

*Link of AI chat where Fikrat asked for the code, also, explanation of how `textContent` works and how to count the collected balls using the length of the `attachments` array* : https://chatgpt.com/share/6b183f20-fafc-83ea-a96d-681063202ec8?ogimg=plain 

9 December
---

<ins>We reviewed the stopping helper, boundary bounce, Azerbaijani keyboard controls and size display together. The settling helper stopped movement, but attached balls could still go below the ground or float above it. The boundary bounce could also change the Katamari's height. We kept stopping in the movement code and used the lowest ball to set the height after pickups. The Katamari moves up immediately if a ball goes below the grass and comes down smoothly if it is too high. The boundary bounce acts sideways so it preserves that height.</ins>

&emsp;Today, we had a team meeting and reviewed our code together, especially the recent changes made by Fikrat, including the player stopping helper, sky boundary collision, Azerbaijani keyboard controls, and the Katamari size and ball counter During the review, we noticed that the existing settling function only stopped the player's velocity instead of adjusting its height. As a result, some attached balls could go below the ground or float above it while rolling. We also noticed that the sky boundary collision could change the player's vertical position because it used a full 3D normal vector.

&emsp;Lala worked on improving the existing physics and collision algorithms. She modified `settleOnGround()` to calculate the lowest point of the main sphere and all attached balls, allowing the Katamari to move up immediately when it goes below the ground and move down smoothly using delta time. She removed the redundant velocity threshold while keeping the existing friction and stopping condition. She also optimized `boundingRadius()` by using local offsets instead of calculating world positions and improved Fikrat's `bounceOffSky()` method so that the Katamari bounces horizontally without changing its height. Additionally, she updated the game loop to perform ground settling every frame after ball collisions and before sky boundary collision. She changed `SETTLE_SPEED` from `0.08` to `10.0` because it now controls vertical settling rather than the player's stopping speed. She modified files: `Player.js` and `katamari-C2.js`. <br>*Lala also used AI to discuss the mathematical reasoning behind these improvements, evaluate the previous algorithms*: https://claude.ai/share/ec9560c3-9952-4ebd-bc48-d4c2855f4f79 

10 December
---

<ins>Lala suggested splitting the player code so it would be easier to follow. We kept movement, rolling and attachments in <code>player.js</code> and moved the collision methods to <code>playerCollision.js</code>. We also went through the camera, sphere and player code together and rewrote comments that needed more explanation. For the sky, Fikrat checked with the team and AI how to draw each star as a point using the existing mesh buffers. The mesh can now draw points for stars and still uses triangles by default for the other objects.</ins>

&emsp;After our group discussion, Lala suggested dividing `player.js` into two separate files, `player.js` and `playerCollision.js`, to make the code more organized and easier to understand. We decided to keep the movement, rotation and attachment functions in `player.js` and move the collision-related functions to `playerCollision.js`. We also updated `katamari-C2.html` to include the new file. The game logic remained the same.<br> *Link to the AI chat where Lala discussed how to divide `player.js` into two separate files without changing the game logic:* https://claude.ai/share/4ad16634-b88f-4bea-99e7-9f9fd0f3ecee

&emsp;After that, we went through the `Camera`, `Sphere` and `Player` classes together as a team. We noticed that some comments were not clear enough and some parts needed more explanation. We updated the comments in `camera.js`, `sphere.js` and `player.js` using simpler language to make the code easier for everyone to understand.

&emsp;Fikrat updated `mesh.js` by adding `makeSkySphere()` and `#addSkyPoint()` to create the upper half of the sphere for the sky. He also added `makeStars()` to generate stars with random positions and different brightness levels. He also calculated texture coordinates for each star so they can hide stars that are behind clouds. After discussing it with the team and checking the idea with AI, Fikrat modified `draw()` to accept a `mode` parameter. Before this change, all meshes could only be drawn as triangles. Since they want to draw each star as a single point, the team needed to support `gl.POINTS` as well. They decided to keep `gl.TRIANGLES` as the default when no mode is passed. This way, they do not need to change the existing draw calls for other objects.<br>
*Link of AI chat where Fikrat asked how to add a `mode` parameter to `draw()` and keep `gl.TRIANGLES` as the default. He also sent his current `mesh.js` and asked which parts of the code needed to be changed. They discussed using the existing mesh buffers for stars and how to use the sky texture coordinates for them*: https://chatgpt.com/share/6b1aca5f-db00-83eb-a878-21ccf4eda316?ogimg=plain 

11 December
---

<ins>We chose to generate clouds by mixing layers of value noise so the shapes would look more natural. AI suggested a separate <code>clouds.js</code> file. Khavar kept the functions in <code>katamari-C2.js</code> and picked cubic interpolation from the cubic and quintic options to keep the code simpler. They went over how a flat cloud layer makes clouds look smaller near the horizon and how to reduce detail that can flicker there. The generated texture stores cloud density and thickness for the shader. Gunel connected the sky setup, day-night lighting and drawing to the main game.</ins>

&emsp;Khavar updated `katamari-C2.js` by adding functions to generate clouds instead of using a cloud image. Based on discussion with the team, she used value noise and combined several noise layers to make the clouds look more natural. She added `smoothstep()`, `hash2()`, `valueNoise()` and `cloudNoise()`. She also added a footprint calculation to reduce small cloud details that could cause flickering near the horizon. Then she added `makeCloudTexture()` to generate the cloud texture. She stored cloud density in the red channel and cloud thickness in the green channel so that these values can be used later in the shader. The generated texture is not used in the rendering part yet.<br>
*Link of AI chat where Khavar reviewed cloud generation using value noise and fractal Brownian motion by sending the older version of `katamari-C2.js`. AI suggested creating a separate `clouds.js` file, but Khavar preferred to keep the functions in `katamari-C2.js`. She also preferred cubic interpolation instead of quintic interpolation to keep the code simpler. They discussed using a flat cloud layer to make clouds near the horizon look smaller and how to reduce flickering. Khavar also simplified some calculations, removed unnecessary texture settings and shortened comments after reviewing the code*:https://chatgpt.com/share/6b1b05cf-0790-83ed-8b8e-32ea6418e782

&emsp; Gunel updated `katamari-C2.js` to integrate the day-night cycle into the main game. She replaced the previous sky initialization with `initSky()`, moved the sun movement and lighting calculations into `updateSky(dt)`, and used `drawSky()` to render the sky elements. These changes allow the sky, sun, moon, stars, and dynamic lighting to be managed by the sky system. She also updated the texture indices in `config.js` because the cloud texture is now generated separately.



{X} December 2026
---
{Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.}
