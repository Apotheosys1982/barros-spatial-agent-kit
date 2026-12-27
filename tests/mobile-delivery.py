"""Verify an assembled preview against its pinned offline release and hosting CSS."""
from pathlib import Path
import gzip, hashlib, json, sys

def verify(project):
    root=Path(project)/'runtime'
    site=root/'site-dist'
    loader=(site/'index.html').read_text()
    config,_=json.JSONDecoder().raw_decode(loader.split('const cfg=',1)[1])
    parts=config['files']
    if not config['gzip'] or len(set(parts))!=len(parts):
        raise ValueError('Expected compressed, unique parts')
    if not parts or any(Path(name).name!=name or not name.endswith('.bin') for name in parts):
        raise ValueError('Invalid parts')
    data=[]
    for name in parts:
        block=(site/name).read_bytes()
        if not 0<len(block)<=1_500_000:
            raise ValueError('Part size outside mobile delivery bounds')
        data.append(block)
    raw=gzip.decompress(b''.join(data))
    inset=(root/'hosting/inset.css').read_bytes()
    expected=(root/'docs/index.html').read_bytes().replace(b'</style></head>',inset+b'</style></head>',1)
    if raw!=expected or len(raw)!=config['size'] or hashlib.sha256(raw).hexdigest()!=config['sha']:
        raise ValueError('Payload differs from assembled scene')
    print(len(parts),sum(map(len,data)),len(raw),config['sha'])

if __name__=='__main__':
    verify(sys.argv[1])
