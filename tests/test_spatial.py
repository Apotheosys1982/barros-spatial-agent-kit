"""Small structural fixtures exercise integrity checks without Blender."""
import json
from pathlib import Path
import struct
import tempfile
import unittest

from tools import spatial


def fixture(external=False):
    doc = {"asset": {"version": "2.0"}, "meshes": [{}], "scenes": [{}],
           "buffers": [{"byteLength": 4}]}
    if external:
        doc["images"] = [{"uri": "texture.png"}]
    body = json.dumps(doc).encode()
    body += b" " * (-len(body) % 4)
    header = struct.pack("<4sIII4s", b"glTF", 2, 32 + len(body), len(body), b"JSON")
    return header + body + struct.pack("<I4sI", 4, b"BIN\x00", 0)


class TestProject(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve() / "project"
        spatial.init(self.root, "prop", "Test fixture")
        self.master = self.root / "master/asset.blend"
        self.master.write_bytes(b"opaque fixture")
        self.runtime = self.root / "runtime/asset.glb"
        self.runtime.write_bytes(fixture())

    def test_fresh_output_only(self):
        with self.assertRaises(FileExistsError):
            spatial.init(self.root, "prop", "second project")

    def test_receipt(self):
        spatial.check(self.root, True)
        spatial.check(self.root)
        with self.assertRaises(FileExistsError):
            spatial.check(self.root, True)
        self.master.write_bytes(b"changed")
        with self.assertRaisesRegex(ValueError, "Content changed"):
            spatial.check(self.root)

    def test_embedded_only(self):
        self.runtime.write_bytes(fixture(True))
        with self.assertRaisesRegex(ValueError, "Embed"):
            spatial.snapshot(self.root)

    def test_truncated(self):
        self.runtime.write_bytes(fixture()[:-1])
        with self.assertRaisesRegex(ValueError, "header"):
            spatial.snapshot(self.root)

    def test_missing_file(self):
        self.master.unlink()
        with self.assertRaisesRegex(ValueError, "Missing"):
            spatial.snapshot(self.root)

class InheritanceTest(unittest.TestCase):
    def test_new_plan_pinned_and_stale_edit_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d).resolve()/'case'
            spatial.init(root,'prop','Fresh scope')
            f=root/'engine-plan.json'
            plan=json.loads(f.read_text())
            self.assertEqual(plan['state'],'unresolved')
            self.assertEqual(len(plan['available']['RenderForge']['sha256']),64)
            (root/'master/asset.blend').write_bytes(b'fixture')
            (root/'runtime/asset.glb').write_bytes(fixture())
            spatial.check(root,True)
            f.write_text('{}')
            with self.assertRaisesRegex(ValueError,'Content changed'):
                spatial.check(root)
