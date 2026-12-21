# Create an original asset from a brief

## Establish the design

1. Initialize a project using [the starter](first-asset.md). Fill in brief.json with the intended use, target camera, units, important dimensions, acceptable variation, palette and required views. Name the one feature a viewer should recognize from across the scene.
2. Pick a source. Draw your own plans, use an authorized image generator, or model in Blender with primitives. For downloaded material, record the source URL, author, version, terms, attribution and whether modification and redistribution are allowed. Preserve that evidence locally. Omit assets with unresolved rights from distribution.
3. Keep the first approved view as reference/hero.png or an equivalent drawing. Add a scale diagram and notes on immutable features. If the operator has not reviewed it, label it provisional.

### Example prompt for a new character

> Design one original adult coastal courier, 1.72 m tall in boots, with realistic athletic proportions. A short ochre rain shell has a fixed hood folded flat, two straight zipped pockets and one ivory stripe on the left sleeve only. Slate trousers, dark gloves and sturdy boots. Stand in a relaxed A pose with separated fingers and feet hip-width apart. Show the complete figure including soles, with clear margins, level camera, diffuse neutral light, plain background, no lettering or props. Make the garment seams and shoulder volume legible.

### Follow-up for reconstruction

> Use the approved courier as the identity reference. Produce a single full-length left profile of exactly the same static pose. Rotate the camera only. Maintain the camera height, scale, lens, asymmetrical sleeve stripe, boot soles and hood. Keep every limb in its original position and retain clear margins on all four sides.

Repeat for front and rear, then the other side if supported. For an object, substitute measured dimensions and signature details such as a hinge on the left. For an environment, request a floor plan and separate views of **one module** at a time. A beauty shot of a room is a composition guide.

Compare views against a shared baseline at sole, knee, belt, shoulder and crown. Check handedness, equipment anchors, clothing and lighting. Split contact sheets into individual files and inspect the edges for cropped limbs, neighboring hands or repeated objects. Exclude close-ups, mismatched views and different moments of an action. When views disagree, correct them or start with a single reliable view.

## Choose one construction path

**Local modeling.** Set Blender to metric units. Add a reference cube matching the subject's known dimensions. In front and side orthographic views, block the largest forms first. For a character, join connected garment surfaces around the shoulder and hips, add bending loops and keep equipment separate. For a prop, model moving parts separately and set pivots at real hinges. Save the blockout, compare it to the references and refine only what is visible at the target distance.

**Optional hosted reconstruction.** Follow the [official setup links](tools.md) in a client authorized by the operator. Confirm which operations the connected service exposes. Check authentication, balance, estimated cost, rights, retention and permission to upload those specific images. If cost or authority is uncertain, stay local.

1. Choose one still view or the documented multiview operation. Match the service's view order exactly. Upload only the permitted images for this one pose.
2. Submit one job. Save the job identifier, model version, input order and settings privately. Poll the existing job until terminal status. Check it before retrying a timeout.
3. Retrieve the original mesh and textures into reference/raw/. Open them before links expire. Record actual cost or mark unknown. Keep signed links, credentials and account details out of shared records.
4. Inspect the back, undersides, wrists and attachment points. Reject duplicate body parts and broken silhouettes. Fix local errors in Blender before considering a new paid job.

## Clean up a working copy

Import with the source format's importer. Set a ground or mounting origin. Record the forward axis and measure a rigid feature. Apply a single uniform scale before rigging. In Edit Mode inspect loose geometry, internal faces and normals. Weld only intended seams. Check UVs and textures after each change. Save named materials and pack external resources where permitted. Use a separate export copy for simplification. Follow [motion](motion.md) or [worlds](worlds.md), then [verify](verification.md).
