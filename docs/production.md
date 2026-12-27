# Property production and visual review

Start with the [recovery procedure](https://github.com/Apotheosys1982/barros-spatial/tree/1bc8911d8c6cbfb2bc5bee536694804d1cfee207/09_Verification/Arroyo-Preflight/recovery). Use the shared parent, installed locked dependencies, approved engine branch and isolated Photo station described in the README. Preserve the original. Assemble the approved courtyard example first. Its evidence/library.json lists the actual packed assemblies from the station.

## Authoring bindings

A rooms-1 package supplies reviewed modeling and placement code, materials, spatial data, movement bindings and light rig. Browser entry, world rendering, shared effects and transport verification belong to the kit. Do not ship a local src/render.js. Use the same RenderForge source for modeling imports, native transport and runtime. Keep surface and asset rights separate from this code. The template does not include privately held property source, scanned assets or the external film.

1. Supply the model, nav, scene, planting and rig modules. The model provides dimensions, camera targets and collision blocks. The placement module supplies plantingPlan and bank. The rig exports configure and rig for the Day and Twilight fields and Night presentation. Provide linear swatches, crown mesh and hybrid data, maps, material masters and approved motion adapter.
2. Declare assembly zones, planting and surface finishes. For each original zone/group key in the recovered library, bind coverage to a real target group in that zone. Use fittings with source, host, unique role, width, base, yaw and optional modular bay exclusions. Assign userData.fixtureRole on exclusive authored fixtures. Untagged primitives can still duplicate imported objects. Inspect the room as a whole. The comparisons report separates direct fitted mesh use from broad group coverage and flags missing material names. Only direct fitted groups enforce source mesh and material minima.
3. Supply lightingProfile with an exterior capture, one to three interior captures and matching volumes, facade, vegetation, indoor and skip groups, shadowSpan, shadowFar, shadowSize 4096, horizon colors and any cutaway groups. Optional accent indices and exteriorStart control direct light presentation. Day and night scales change response. They do not rebake transport. Record any difference between live and baked illumination.
4. For a fresh content copy with no fields, use assemble with --bake. Otherwise assembly verifies the supplied fields. Never overwrite a verified package. Transport uses the authored static scene, including bound runs. It excludes dynamic vegetation and final material substitutions. This is a coarse four-bounce approximation. Night still shares twilight indirect illumination.
5. Retain engine lock, source digests, actual runtime graph, pressure measurements and image evidence. Capture eight matched anchor views and six guided stops. Configure reviewTimes as six or more strictly increasing integer seconds in the tour. Use the same preselected route and viewport for the series. Keep mobile checks and continuous navigation separate.

## Reviewer commands

Use a trusted Node environment with playwright-core, Chrome and Python with Mitsuba, Dr.Jit and NumPy. Keep output outside source. The capture directory must already contain shots.json with the HTML digest, errors and view records including id, eye, quat, fov, light and SHA-256 of each named JPEG.

    node tools/reference/sequence.mjs PROJECT CAPTURES
    node tools/reference/export.mjs PROJECT ENGINE CONTENT CAPTURES/sequence.json FRESH_OUTPUT
    python3 tools/reference/reference.py FRESH_OUTPUT 64 kitchen walk-17
    python3 tools/reference/compare.py BASE/shots.json BASE_HTML R1/shots.json R1_HTML R2/shots.json R2_HTML R3/shots.json R3_HTML

Choose actual frame IDs. The comparison tool checks evidence, dimensions and poses only. The Mitsuba diagnostic decodes packed geometry and instancing and uses the recorded cameras, ten path-depth levels, a uniform sky, directional sun, point emitters, thin glass and averaged diffuse materials. It omits texture-level BRDFs, dynamic canopy and post effects. At low samples residual noise can dominate. It cannot certify a photograph or an interactive frame rate.

Follow the [Backyard critic brief](https://github.com/RezAIT00/agent-demos/blob/e10f51f88e4dcf0127054dd5504badad353a0dc7/prompts/backyard-pov/briefs/20-critic.md) as a quality target. Log frame, photographic cue, defect, owner, change, residual and rejection for each assembled round. Freeze the revision before motion checks. Require independent criticism, a distinct third project and operator approval through the Spatial gate. No blink simulation. The review command has no publication authority.

### Mobile delivery check

Run `python3 tools/preview.py PROJECT PINNED_ARROYO_CHECKOUT` on fresh output. Add `--gallery` only when packaging a public gallery at `/compare/`. Run `python3 tests/mobile-delivery.py PROJECT` before uploading. Require gzip, bounded 1.5 MB parts, timed body reads, retries and exact reconstruction of the approved offline scene with its safe area CSS. Open the authorized Netlify address anonymously with WebKit and Chrome, exercise walk mode and interrupt the transfer to check recovery. A successful desktop load does not establish physical phone access.

An explicit `?quality=balanced` initializes the existing quality selector to Balanced. Native remains the default. Verify the drawing buffer in both orientations and switch back to Native through Floor plan. Keep camera, light, content and display size fixed in comparisons. Do not report emulation as a measurement of a physical phone.
