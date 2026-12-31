"""Compare every release payload using the standard library."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import json

here = Path(__file__).resolve().parent
catalog = 'mascots/mascot-catalog.json'
versions = ['0.3.0', '0.4.0', '0.4.1', '0.4.2', '0.4.3']
inventories = []
for version in versions:
    folder = here.parent if version == versions[0] else here.parent / version
    archive, = folder.glob('DearPaint-' + version + '-*.zip')
    digest = sha256(archive.read_bytes()).hexdigest()
    assert digest == Path(str(archive) + '.sha256').read_text().split()[0]
    with ZipFile(archive) as z:
        names = z.namelist()
        assert z.testzip() is None and len(set(names)) == len(names)
        assert [n for n in names if Path(n).name.lower() == 'manifest.json'] == ['manifest.json']
        manifest = json.loads(z.read('manifest.json'))
        assert manifest.pop('version') == version
        manifest.pop('version_name', None)
        if not inventories:
            baseline = manifest
        assert manifest == baseline
        inventories.append({n: sha256(z.read(n)).hexdigest() for n in names})
        assert inventories[-1][catalog] == inventories[0][catalog]

print('path', *versions, sep='\t')
for name in sorted(set().union(*inventories)):
    print(name, *(i.get(name, '-') for i in inventories), sep='\t')

# Compare every non-code asset against the preserved historical candidate.
old, new = inventories[-2:]
assert old.keys() == new.keys()
assert {name for name in new if new[name] != old[name]} == {'manifest.json', 'dist/bundle.js'}
trust_dir = here.parents[1] / 'src/js/unlimited/licensing'
live = json.loads((trust_dir / 'live-trust.json').read_text())
sandbox = json.loads((trust_dir / 'sandbox-trust.json').read_text())
with ZipFile(archive) as package:
    bundle = package.read('dist/bundle.js').decode()
    for required in (live['price'], live['root']['x'], live['root']['y'],
                     'baracrmlfizliuujmdez', 'paintx-licensing'):
        assert required in bundle
    for forbidden in (sandbox['price'], sandbox['previousPrice'], sandbox['root']['x'],
                      'paintx-sandbox-', 'symmutvipaafyreltxuq', 'BEGIN PRIVATE KEY'):
        assert forbidden not in bundle
