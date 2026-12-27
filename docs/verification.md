# Verification and handoff

## 1 · Preserve origin and rights

Fill in provenance.json. Keep an entry for every input including prompts, third-party textures, clip sources and generated files. Record the author or provider, model or tool version, acquisition date, original source, input hash, permitted uses, required credit and any restrictions. Use project-relative paths. Keep sensitive receipts separate. If use or distribution rights are unclear, flag the limitation and keep the material out of public packages.

## 2 · Export and record

Save master/asset.blend. Check external dependencies and pack permitted resources or document their retrieval. Select the intended objects and export glTF Binary to runtime/asset.glb with embedded textures and buffers. Include actions or baked animation as required. Check the scene in a fresh process.

```sh
python3 tools/spatial.py record ../my-project
python3 tools/spatial.py verify ../my-project
```

The demo already records a receipt. For custom work run record once after finalizing all four files. It refuses an existing receipt. Preserve previous revisions. Verification compares the two project JSON files, editable master and runtime file to evidence/integrity.json using SHA-256. It checks the GLB header, one binary chunk, scene and mesh presence, buffer length and the absence of image and buffer URIs. The JSON chunk limit is 32 MiB.

This is a narrow delivery profile. It cannot validate arbitrary extensions, dependencies inside the Blender file, artistic fidelity, provenance claims or an untrusted receipt. Archive references separately and keep a trusted copy of the receipt. Use a [format validator](tools.md) and actual playback for additional checks.

## 3 · Review what people will see

- Reopen the master and import the GLB into an empty scene. Match scale, pivot, material boundaries, forward axis, animation duration and number of clips. Inspect the back as well as the front. Record failed frames and conditions.
- Test the target camera and lighting. Check gestures, body contacts, clipping, interrupted animations, reduced motion, pause and resume where applicable.
- For real-time work, record device, OS, runtime, resolution and quality settings. After warm-up, sample frame intervals over a representative traversal, the heaviest scene and a 15-minute session if sustained performance matters. Report total frames divided by elapsed seconds and the 95th percentile frame interval in milliseconds. Record dropped frames, thermal changes and missing measurements.
- With the intended local runtime available, disable external network access and restart. Record every missing dependency. A successful desktop import cannot establish mobile performance.

## 4 · Reproduce

In a separate workspace, retrieve only the necessary authorized inputs, verify their hashes and follow the recorded commands. Verify the restored files against the original receipt. Independent rebuilds may differ byte-for-byte, so compare scale, animation, materials and rendered results separately. Keep the first successful output until recovery is demonstrated.

Write evidence/review.md with the brief revision, exact tool versions and commands, observed results, failures, outstanding approvals and next action. Include the location of each file. Label checks passed, failed or untested. For the kit itself run `python3 -B -m unittest discover -s tests` and the [demo round trip](first-asset.md).

## BRS-ARCH-001 · Spatial implementation inheritance

Recover → Resolve → Consume → Extend → Verify → Propagate.

1. Read the [engine registry](https://github.com/Apotheosys1982/barros-spatial/blob/main/03_Registries/spatial-components.json) and executable sources. Compare older qualified paths, receipts, restrictions, output and cost before selecting a release. Preserve the original and dirty work.
2. Before writing code pin the owner, artifact, version, SHA-256, entry point and baseline. Trace the resolved build graph. Documentation, similar shader code, copied names or installing an unused package do not count. Block a missing pin or unexpected fallback.
3. Keep dimensions, content, assets, interaction and artistic profiles with the consumer. Add missing general behavior at the engine owner. Log and review deliberate exceptions before substitution.
4. Exercise two distinct consumers from one recovered package. Record the loaded version, hashes, independent runtime observations and matched control captures. Match geometry, camera, optics, resolution, lighting, renderer, performance profile and browser. Probe a fresh content change without editing the engine. Reject an altered engine, stale evidence, missing runtime path or lower-quality profile. Compare peak cost independently of quality. Inspect the images.
5. Run the owner and consumer regression suites, including recovery. Propagate verified pins only. Check GitHub and any existing public demo independently. Record pending scenes, target hardware and visual review in BLACKBOX. No private assets or unreviewed sources in public packages. See EIL-133.
