# Make your first asset

Start with a three-second looping trail marker. The agent builds every part locally from geometry and color parameters. This exercises the whole export path before you invest time in a custom design.

## 1 · Prepare a clean workspace

Use [Download ZIP](https://github.com/Apotheosys1982/barros-spatial-agent-kit/archive/refs/heads/main.zip) and extract it, or clone the repository. Open a terminal in the folder containing AGENTS.md. Install [Python](https://www.python.org/downloads/) 3.10 or later and [Blender 4.5 LTS](https://download.blender.org/release/Blender4.5/) from their publishers if absent. Use the build for your OS and processor. Open Blender once to complete first launch. No Python packages or Blender extensions are required.

Run `python3 tools/spatial.py doctor`. On Windows use `py -3` in place of `python3`. If Blender is missing, set BLENDER to the executable in this terminal. Adjust the location for your installation.

**macOS**

```sh
export BLENDER="/Applications/Blender.app/Contents/MacOS/Blender"
"$BLENDER" --version
```

**Linux** with Blender installed on PATH

```sh
export BLENDER="$(command -v blender)"
"$BLENDER" --version
```

For a portable Linux build, set BLENDER to the absolute path of the extracted blender executable.

**Windows PowerShell**

```powershell
$env:BLENDER = "C:\Program Files\Blender Foundation\Blender 4.5\blender.exe"
& $env:BLENDER --version
py -3 tools/spatial.py doctor
```

## 2 · Generate

```sh
python3 tools/spatial.py demo ../my-marker --height 1.8 --color 168C81
python3 tools/spatial.py verify ../my-marker
```

Use 1.2 to 3 metres for post height and six hex digits for the enamel color. Try a saffron version with `demo ../saffron-marker --height 2.1 --color E8A325` after the script name. Each build requires a **new sibling folder**. A failed attempt may leave diagnostic files there. Keep those and choose a fresh name.

| File under my-marker | What to do |
| --- | --- |
| brief.json and provenance.json | Check design parameters, origin and Blender version |
| master/asset.blend | Open the editable project, frame all objects with Home, choose Material Preview and press Space |
| runtime/asset.glb | Import this portable copy into an empty scene and inspect the loop |
| evidence/integrity.json | Compare SHA-256 fingerprints and GLB object counts with verify |

## 3 · Inspect the result

Expect a stationary base and a swinging arrow, eight meshes, three materials and an animation. The pointer should pass through center and return to its starting angle after three seconds. To check the demo automatically on macOS or Linux with BLENDER set, run

```sh
"$BLENDER" --background --factory-startup --disable-autoexec --python-exit-code 1 --python tests/roundtrip.py -- ../my-marker
```

On Windows replace `"$BLENDER"` with `& $env:BLENDER`. This test imports the GLB in a disposable scene and checks that the arrow moves and returns. For authored work use [the review procedure](verification.md) instead. A hash check alone cannot assess a model's appearance.

## 4 · Start your own

```sh
python3 tools/spatial.py init ../harbor --kind environment --brief "A tidal harbor at dawn for a walking tour on mobile"
```

This creates a brief and folders. Your agent follows [the workflow map](workflows.md) to model the actual subject. Only demo automatically creates geometry. If the agent cannot run desktop programs, have it deliver the brief, modeling steps and scripts for an environment that can. Keep all work local until you decide to share it.

New projects start with an unresolved engine-plan.json. Resolve against the registry before coding. The local GLB check only verifies asset custody. Run the Spatial release gate before promotion.
