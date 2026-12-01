"""Independently check a milestone ZIP and its SHA-256 sidecar without unpacking it."""
import hashlib
import json
from pathlib import Path
import sys
import zipfile


def digest(stream):
    result = hashlib.sha256()
    for block in iter(lambda: stream.read(1024 * 1024), b''):
        result.update(block)
    return result.hexdigest()


def verify(archive):
    expected_zip, name = archive.with_suffix('.zip.sha256').read_text().strip().split('  ', 1)
    with archive.open('rb') as stream:
        actual_zip = digest(stream)
    if actual_zip != expected_zip or name != archive.name:
        raise ValueError('Archive differs from its SHA-256 sidecar')
    with zipfile.ZipFile(archive) as bundle:
        manifest = json.loads(bundle.read('delivery.json'))
        hashes = manifest['checksums']
        names = bundle.namelist()
        if len(names) != len(set(names)) or set(names) != set(hashes) | {'delivery.json', 'SHA256SUMS'}:
            raise ValueError('Archive files differ from the manifest')
        sums = {path: value for value, path in (line.split('  ', 1) for line in bundle.read('SHA256SUMS').decode().splitlines())}
        if sums != hashes:
            raise ValueError('Checksum lists differ')
        for path, expected in hashes.items():
            with bundle.open(path) as member:
                if digest(member) != expected:
                    raise ValueError('Invalid payload: ' + path)
        version = manifest['version']
        if bundle.read('VERSION').decode().strip() != version:
            raise ValueError('Version differs from manifest')
        installer = 'EffiLife_' + version + '_amd64.deb'
        accepted = (Path(__file__).parent / '验收' / '安装包.sha256').read_text().split()[0]
        if hashes[installer] != accepted:
            raise ValueError('Installer differs from the accepted package')
        return {'version': version, 'packagedFromCommit': manifest['packagedFromCommit'], 'payloadFiles': len(hashes),
                'installerSha256': accepted, 'archiveSha256': actual_zip}


if __name__ == '__main__':
    print(json.dumps(verify(Path(sys.argv[1])), ensure_ascii=False, indent=2))
