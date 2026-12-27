"""Local project bootstrap and integrity checks. Python 3.10+, standard library only."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
import sys

if __package__:
    from . import visual
else:
    import visual

TOOLS = Path(__file__).resolve().parent
FILES = ("brief.json", "provenance.json", "master/asset.blend", "runtime/asset.glb")


def save(path, data):
    with path.open("x", encoding="utf-8") as out:
        json.dump(data, out, indent=2, ensure_ascii=False)
        out.write("\n")


def blender():
    value = os.environ.get("BLENDER", "blender")
    return shutil.which(value)


def init(root, kind, brief, **options):
    if root.is_relative_to(TOOLS.parent):
        raise ValueError("Choose a fresh project directory outside the kit")
    root.mkdir(parents=True, exist_ok=False)
    for name in ("reference", "master", "runtime", "evidence"):
        (root / name).mkdir()
    save(root / "engine-plan.json", {
        "order":"BRS-ARCH-001", "selected":[], "state":"unresolved",
        "registry":"https://github.com/Apotheosys1982/barros-spatial/blob/main/03_Registries/spatial-components.json",
        "available":json.loads((TOOLS/"engine-pins.json").read_text())})
    if kind=="environment": visual.create(root)
    save(root / "brief.json", dict(kind=kind, brief=brief, units="metres", **options))
    save(root / "provenance.json", {
        "inputs": [], "method": "Record the modeling steps and tool versions",
        "distribution": "Unreviewed. Keep local pending rights review."})


def inspect_glb(path):
    size = path.stat().st_size
    with path.open("rb") as f:
        magic, version, declared, length, tag = struct.unpack("<4sIII4s", f.read(20))
        if (magic, version, declared, tag) != (b"glTF", 2, size, b"JSON") or length > min(size-20, 32*1024**2):
            raise ValueError("Invalid GLB header or oversized JSON")
        doc = json.loads(f.read(length))
        binary, tag = struct.unpack("<I4s", f.read(8))
        if tag != b"BIN\x00" or binary + f.tell() != size or not binary:
            raise ValueError("Expected a complete binary chunk")
    if doc["asset"]["version"] != "2.0" or not doc.get("meshes") or not doc.get("scenes"):
        raise ValueError("Expected a glTF 2.0 scene with meshes")
    buffers = doc.get("buffers", [])
    if len(buffers) != 1 or not 0 <= binary - buffers[0]["byteLength"] <= 3:
        raise ValueError("Buffer length differs from binary chunk")
    if any("uri" in item for item in buffers + doc.get("images", [])):
        raise ValueError("Embed textures and buffers in this delivery profile")
    return {k:len(doc.get(k, [])) for k in ("meshes", "materials", "animations", "skins")}


def snapshot(root):
    hashes = {}
    for name in FILES:
        p = root / name
        if p.resolve() != p or not p.is_file() or p.stat().st_size == 0:
            raise ValueError(f"Missing, linked or empty file: {name}")
        h = hashlib.sha256()
        with p.open("rb") as f:
            for block in iter(lambda: f.read(1024*1024), b""):
                h.update(block)
        hashes[name] = h.hexdigest()
    for name in FILES[:2]:
        if not isinstance(json.loads((root / name).read_bytes()), dict):
            raise ValueError(f"Expected a JSON object in {name}")
    plan=root/"engine-plan.json"
    if plan.exists():
        if plan.is_symlink(): raise ValueError("Linked engine plan")
        hashes[plan.name]=hashlib.sha256(plan.read_bytes()).hexdigest()
    return {"sha256":hashes, "glb":inspect_glb(root / FILES[-1])}


def check(root, create=False):
    receipt = root / "evidence" / "integrity.json"
    if receipt.resolve() != receipt:
        raise ValueError("Unexpected evidence link")
    state = snapshot(root)
    if create:
        save(receipt, state)
    if json.loads(receipt.read_bytes()) != state:
        raise ValueError("Content changed since recording. Inspect differences before making a new revision.")
    print("Recorded" if create else "Verified", root, state["glb"])


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    sub = cli.add_subparsers(dest="command", required=True)
    sub.add_parser("doctor")
    for name in ("init", "demo", "record", "verify"):
        cmd = sub.add_parser(name)
        cmd.add_argument("output", type=Path)
        if name == "init":
            cmd.add_argument("--kind", choices=["character","prop","environment"], required=True)
            cmd.add_argument("--brief", required=True)
        if name == "demo":
            cmd.add_argument("--height", type=float, default=1.8)
            cmd.add_argument("--color", default="168C81")
    prepare=sub.add_parser("prepare-photo")
    for key in ("source","station"):prepare.add_argument(key,type=Path)
    study=sub.add_parser("assemble")
    study.add_argument('--bake',action='store_true',help='Generate absent fields in a new authorized content package')
    for key in ["output","engine" ,"station","content"]:study.add_argument(key,type=Path)
    args = cli.parse_args()
    if args.command=="prepare-photo":
        visual.prepare(args.source.resolve(),args.station.resolve())
        return
    if args.command=="assemble":
        visual.build(*(p.resolve() for p in (args.output,args.engine,args.station,args.content)),bake=args.bake)
        return
    exe = blender()
    if args.command == "doctor":
        print("Python",sys.version.split()[0])
        print("Blender",exe or "missing. See docs/first-asset.md")
        for tool in ("git","node","ffmpeg"):
            print(tool, shutil.which(tool) or "optional, missing")
        return
    root = args.output.resolve()
    if args.command == "init":
        init(root,args.kind,args.brief,views=[],scale_references=[],target_device="",review="pending")
        print("Created",root)
    elif args.command == "demo":
        if not exe:
            raise ValueError("Set BLENDER to your Blender executable first")
        if not 1.2 <= args.height <= 3 or not re.fullmatch("[0-9A-Fa-f]{6}",args.color):
            raise ValueError("Use 1.2–3 metres and a six-digit hex color")
        init(root,"prop","Trail marker with a pivoting arrow",height=args.height,color=args.color)
        subprocess.run([exe,"--background","--factory-startup","--disable-autoexec","--python-exit-code","1",
                        "--python",str(TOOLS/"marker.py"),"--",str(root)],check=True)
        details = inspect_glb(root / FILES[-1])
        if not details["animations"]:
            raise ValueError("No animation exported")
        check(root,True)
    else:
        check(root,args.command=="record")


if __name__=="__main__":
    try:
        main()
    except (OSError,ValueError,TypeError,KeyError,struct.error,subprocess.CalledProcessError) as e:
        sys.exit(str(e))
