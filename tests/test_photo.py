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

class Inheritance(unittest.TestCase):
 def test_reference_controls(self):
    from tools.reference.compare import compare,read
    from unittest.mock import patch
    from tools.reference import compare as module
    pairs=[(str(v),str(v)) for v in range(4)]
    with patch.object(module,'digest',lambda p:p), patch.object(module,'read',lambda p:(p,{'camera':1})):
        self.assertIs(compare(pairs)['visualApproval'],False)
        for variant in [pairs[:3],pairs+[pairs[-1]],pairs[:3]+[('3','2')]]:
            with self.assertRaises(ValueError):compare(variant)
    with patch.object(module,'digest',lambda p:p), patch.object(module,'read',lambda p:(p,{'camera':p})):
        with self.assertRaisesRegex(ValueError,'Mismatched'):compare(pairs)
 def test_no_property_renderer(self):
    import json
    from unittest.mock import patch
    with tempfile.TemporaryDirectory() as tmp,patch.object(visual,'resolve',return_value={}):
        root=Path(tmp)
        visual.create(root)
        src=root/'src';src.mkdir()
        (src/'render.js').write_text('throw Error("alternate world")')
        data=dict(kit='rooms-1',planting=[1],zones={'x':1},lightingProfile={'x':1},fittings=[1])
        file=root/'authoring/property.json'
        file.write_text(json.dumps(data))
        with self.assertRaisesRegex(ValueError,'coverage'):visual.build(root,root,root,root)
        file.write_text(json.dumps(dict(data,coverage={'x':1})))
        with self.assertRaisesRegex(ValueError,'Local renderer'):visual.build(root,root,root,root)
