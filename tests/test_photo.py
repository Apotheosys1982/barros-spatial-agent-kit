from pathlib import Path
import tempfile, unittest
from tools import visual

class Template(unittest.TestCase):
 def test_no_fallback(self):
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp)
        visual.create(root)
        with self.assertRaisesRegex(ValueError,'Implementation drift'):
            visual.resolve(root,root,root)
        (root/'review/engine.lock.json').write_text('{}')
        with self.assertRaisesRegex(ValueError,'pins differ'):
            visual.resolve(root,root,root)

 def test_same_authority(self):
    with self.assertRaisesRegex(ValueError,'isolated'):
        visual.prepare(Path('/a'),Path('/a/b'))
