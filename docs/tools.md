# Tool directory

Run `python3 tools/spatial.py doctor` first. It reports executable discovery. Confirm versions and run a small test before assigning a production task. Install only what the project uses.

| Need | Official source | Check |
| --- | --- | --- |
| Local scripts | [Python](https://www.python.org/downloads/) | Python 3.10+ and standard library |
| Authoring | [Blender 4.5 LTS](https://download.blender.org/release/Blender4.5/) | [First build](first-asset.md) and [command line options](https://docs.blender.org/manual/en/4.5/advanced/command_line/arguments.html) |
| Runtime export | [Blender glTF settings](https://docs.blender.org/manual/en/4.5/addons/import_export/scene_gltf2.html) | Export glTF Binary with applied modifiers as appropriate, then reimport |
| Optional version control | [Git](https://git-scm.com/downloads) | Record the commit or the kit version used |
| Optional rig | [Rigify](https://docs.blender.org/manual/en/4.5/addons/rigging/rigify/index.html) | Enable in Blender preferences, fit a metarig, generate and test one bend |
| Optional hosted mesh | [Tripo Studio MCP setup](https://github.com/Tripo-Developer/Tripo-Studio-MCP/blob/main/INSTALL.md) and [credit rules](https://github.com/Tripo-Developer/Tripo-Studio-MCP/blob/main/skills/tripo-studio-mcp/references/credit-rules.md) | Confirm the operator's connected tools, current quote, balance and allowed inputs before any submission |
| Optional motion | [Quaternius](https://quaternius.com/) and [Rokoko Blender add-on](https://github.com/Rokoko/rokoko-studio-live-blender) | Check the individual download's terms and version support. Test one clip on a duplicate rig |
| Optional format check | [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator) | Run locally on the runtime file and retain the report |

For hosted tools, use the operator's own authorized account and official authentication flow. Review installer instructions and publisher before executing code. Keep secrets in the provider's credential store. Prefer a licensed local source if uploading is inappropriate. Record dependency versions, acquisition dates, rights and local results in the project. A link here does not establish compatibility or permission for a particular use.
