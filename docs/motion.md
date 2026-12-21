# One character across every pose

Start with the [editable master](art.md). Save a separate working copy. In a neutral pose record shoulder width, hip width, upper and lower limb lengths, helmet width and equipment dimensions. Mark the root, left and right hands, heels, toes and equipment anchors. Capture front, rear and profile views under one lighting setup. Preserve the construction seams and material slots between clips.

## Rig one movement first

1. In Blender add an armature. In Edit Mode place pelvis, spine, neck, head, upper and lower arm and leg joints inside the corresponding volumes. Mirror matching chains with .L and .R suffixes. Align bone rolls, bend knees and elbows slightly toward the desired bend plane, then verify in side view. A fitted [Rigify metarig](tools.md) is an alternative. Generate its control rig after fitting.
2. Select deforming meshes, select the rig last, then use Armature Deform with Automatic Weights. Bind rigid objects to their support bones with their world transforms preserved. Check for unrelated bone influences before polishing. A boot should move with the foot throughout a bend.
3. Animate idle → compression → reach → hold → release → recovery. For a two-bone reach, use an IK constraint with chain length two and a pole target for the elbow or knee. Move the object through its intended range. Check that the pole never crosses the chain. Key the influence in and out with matching world positions.
4. For board sports define leading and trailing hands by stance. Parent contact targets to the board. Keep boots centered on the bindings. Bring the board toward the torso through knee and hip flexion. Attach the intended palm to the selected edge and keep the other wrist aligned with the forearm. Spin the complete assembly about one root. Inspect contact during the entire turn.
5. Scrub shoulders, wrists, waist and knees in close-up. Normalize weights and remove influence across unrelated limbs. Correct collapsing fabric with a local shape key on the same topology. Animate its value across the bend, then inspect the return to neutral. Keep the base mesh unchanged.
6. In an export copy, bake the evaluated movement onto export bones with visual keying. Bake driven corrective values as animation where needed. Export skins, morphs and animations. Reimport and compare the held contact, starting pose, last frame and loop seam. Runtime support for constraints and drivers must be checked through the exported result.

## Retargeting and difficult poses

For an authorized motion library, preserve the source clip. Match rest pose, axes and units, map hips first, then spine and limbs. Separate root travel from in-place motion. Compare stride and hand contact after baking. Correct foot sliding at planted frames. Log the clip license and mapping.

If the rig still fails in an extreme pose, capture the specific failure. Author an example in equipment-local coordinates and compare matched entry, hold and exit frames. Independently reconstructed meshes can have incompatible vertex order. Transfer a correction to common topology before interpolating vertices. A held model swap needs matching landmarks, lighting and an immediate exit on interruption. Keep the rig available if alignment fails.

Review at normal speed and quarter speed from front, rear, side and gameplay camera. Compare rigid dimensions and bone lengths in local coordinates. A crouch changes total height. Never normalize the whole body to the standing bounding box.
