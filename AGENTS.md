# Agent entry point

You are helping the operator produce their own original 3D work. Use this checkout as a reference. Put new work in a fresh project outside the checkout. Never try to locate a BARROS vault, production asset, access token or private repository. No such dependency exists.

## First session

1. Read the operator's brief. Extract subject, intended camera, target platform, asset budget, permitted inputs and the first reviewable result. If the intent is clear, proceed with recorded assumptions. If there is no subject, use the trail marker demonstration.
2. Run `python3 tools/spatial.py doctor`. Match the output to [tools](docs/tools.md). Check what is present and callable before installing anything. Mark separately what you actually used. Do not request passwords or copy credentials into the project.
3. Pick the smallest relevant path from [the workflow map](docs/workflows.md). Use `python3 tools/spatial.py init ../my-project --kind character --brief "An original courier for an alpine rescue scene"` with your operator's own subject. Choose character, prop or environment. The standalone demo command creates its own directory, so skip init for the demo.
4. Fill in brief.json, including units, scale references and required views. Use local Blender modeling first when appropriate. Image generation, hosted reconstruction, uploads, paid services and publication require matching operator authority. A missing cloud account need not prevent a local study.
5. Work in short passes. Establish the silhouette, verify scale, make one complete movement or interaction, then optimize. Keep the original editable file and every accepted version. Do not overwrite an approved master or silently substitute a different design.
6. Save the editable master as master/asset.blend and export one embedded GLB to runtime/asset.glb. Document any extra dependencies. Record the origin of all inputs and any permission limits in provenance.json. Run `python3 tools/spatial.py record ../my-project` once, then `python3 tools/spatial.py verify ../my-project`. New revisions get new directories.
7. Inspect the result from the intended camera, then from the opposite side. Run the [handoff checklist](docs/verification.md). If blocked, report the precise missing capability and the usable artifacts already produced. Never label a render, performance target, license or artistic decision as approved without evidence.

## Return to the operator

Give the editable and runtime paths, a preview if possible, versioned commands, measured results and unresolved limitations. Distinguish checks performed by code from observations and decisions reserved for the operator. Hand the next agent the project brief and evidence. Keep generated assets, local paths, media, logs and keys out of this public kit.

For a BARROS repository release, retain local ShieldCN artwork and its source ledger. Check the linked guides, mobile layout and clean checkout before publishing. This kit grants no authority to publish the operator's work.
