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
25 November 2026
---
We discussed how we would organize our work as a team and agreed to aim for at least two meaningful commits each working day. We also agreed to stay in regular contact, share responsibilities, and help each other understand and solve problems whenever any of us faces difficulties.

26 November 2026
---
We watched the Katamari Damacy gameplay together and discussed how we could implement the main game mechanics in WebGL.

Lala renamed the main HTML and JavaScript files according to our team name (C2) and worked on the initial HTML setup. She adjusted the canvas to fill the browser window,  and set up the vertex and fragment shaders. For now, we use normals to colour the objects and check their appearance before adding lighting.

27 November
---
Khavar set up the WebGL scene using the existing shaders. She enabled depth testing so closer surfaces appear in front. She also made the canvas and viewport resize with the browser window. She used the mesh methods to create the sphere and ground plane, then uploaded both meshes to the GPU. She placed a fixed perspective camera behind and above the sphere. She raised the sphere by one radius so it rests on the ground. The render loop sends the matrices to the shader and draws both meshes each frame.

Gunel implemented the `Mesh` class in `mesh.js`. She created the methods for generating sphere and ground plane geometry. For the sphere, she used stacks and slices to divide its surface into triangles. She also defined the vertex positions, normal vectors, and texture coordinates for both meshes. Additionally, she implemented the GPU buffer initialization and the drawing method to transfer the mesh data to the GPU and render the geometry using WebGL.

28 November
---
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
Gunel created `player.js` and implemented the `Player` class, which extends the existing `Sphere` class. Since the player is also a sphere, it inherits the existing position, radius, `getModelMatrix()` and `draw()` functionality. She added a `totalVolume` property to keep track of the Katamari's total volume. She also implemented the `effectiveRadius()` method, which calculates the radius of a sphere with the same volume as the entire Katamari. This will allow the game to represent the Katamari's growth as it collects other objects and provide the basis for adjusting the camera distance as the Katamari gets bigger.<br>
*Link of AI chat where the Player class design, volume calculation and effective radius implementation were discussed*: [https://chatgpt.com/share/6b0be8f4-6dbc-83ed-a454-6c24e1e0afba](https://chatgpt.com/share/6b0be8f4-6dbc-83ed-a454-6c24e1e0afba)

&emsp;Khavar added `camera.js` so the camera follows the ball from behind and above. They made it look a little ahead of the ball so the player can see where they’re going. The `constructor()` sets the camera’s starting angle (`yaw`), height (`heightFactor`), distance behind the ball (`distanceFactor`), and how far ahead it looks (`aheadFactor`). The `getForward()` function works out which way is forward after the player turns the camera with the mouse. The camera uses that direction to figure out where behind and ahead of the ball are. The `getViewMatrix(target, radius)` function works out where to put the camera (`eye`) and where to point it (`at`). Here, `target` is the ball’s center. In the code, `heightFactor * radius` sets how far up the camera goes, `distanceFactor * radius` sets how far back it goes, and `aheadFactor * radius` sets how far ahead it points. As the ball grows, the camera moves back and up so the ball still looks about the same size on screen.<br>
*Link of AI chat where needed methods discussed, asked and logic and code explanations were requested with visualizations*: https://chatgpt.com/share/6b0bf75e-fec8-83ed-8c0b-e353532aaee2 


{X} December 2026
---
{Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.}
