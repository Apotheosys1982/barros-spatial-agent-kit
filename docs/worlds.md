# From one module to a playable world

Try a harbor walkway. Define a 12 m by 3 m deck, 1 m rail, six posts and a contrasting shelter at the far end. Put the walking surface at Z = 0 in Blender. Place the origin at the center of the entrance. Use a 1 m cube for scale and view the scene from eye height. Save the deck as an editable module. Place linked copies along the shore and check the joins from both directions.

## Geometry and movement

- Keep detailed visual geometry separate from simple collision surfaces. Name them clearly and document which objects the runtime should hide. Check edge contact, thresholds, slope changes and the path back to safe ground.
- For terrain, draw the centerline, mark elevations and sample width along it. Build cross-sections perpendicular to the path. Use matching vertices at section boundaries. Use one height source for rendering and physics. Sample ground contacts across the full rigid footprint and align to the fitted slope while grounded.
- Test the fastest supported movement across every seam. Check for camera penetration, clipping, coincident faces and holes. Keep a safe fallback position. Record the coordinates of every failure.

## Light and detail

Start with one sun and a low-intensity sky. Lock exposure and camera position for comparisons. Use distinct values for rough wet wood, painted metal and stone. Bake procedural details into portable maps if required. Treat base color as sRGB and roughness, metalness and normal maps as data. Repeat the lighting test after export in the actual viewer.

Measure a baseline with full geometry. Instance repeated objects and test a second version with simplified distant modules. Retain the near silhouette, collision and shadows. Move past the transition at different speeds. Check for popping and cost at the same camera positions. Keep the simpler version only if it meets the brief.

## Camera and replay

Keep control and camera independent. Record simulation timestamp, pose, position, orientation, inputs needed for reconstruction and discrete events alongside a course and asset version. Use time-based position interpolation and quaternion interpolation for orientation. Preserve accumulated turns separately for spins. Seek to the same timestamp from different directions and compare results.

For a race, commit the result once at the finish plane. Continue movement through a clear runout. Track the rider from a side arc, then brake and emit particles at the contact edge. Restore a stable shot before results. Provide skip and reduced-motion choices. Test whether replay, rival timing and scores agree when camera and playback speed change.

## Delivery

Start with [Blender reimport](first-asset.md). For an existing browser application, load the exported file through its local [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html), add the scene to the render tree and advance the animation mixer using elapsed seconds. Pin dependencies, bundle required decoders and serve resources locally for the offline test. Check the network log for unexpected requests.
