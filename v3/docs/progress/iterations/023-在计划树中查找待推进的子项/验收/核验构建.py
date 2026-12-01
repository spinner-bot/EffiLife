"""核对本轮独立浏览器前端、WebKitGTK 前端、实际启动程序与安装包。"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tarfile

HERE = Path(__file__).resolve().parent
ROOT = next(path for path in HERE.parents if (path / "scripts/artifact_fingerprints.py").is_file())
sys.path.insert(0, str(ROOT / "scripts"))
from artifact_fingerprints import frontend_fingerprint


def stream_digest(stream):
    digest = hashlib.sha256()
    for block in iter(lambda: stream.read(1024 * 1024), b""):
        digest.update(block)
    return digest.hexdigest()


def sha256(path):
    with path.open("rb") as stream:
        return stream_digest(stream)


def manifest(directory):
    return {p.relative_to(directory): sha256(p) for p in directory.rglob("*") if p.is_file()}


version = (ROOT / "VERSION").read_text().strip()
assert version == "3.21.0"
cache = ROOT / ".cache"
deb = cache / f"native-target/release/bundle/deb/EffiLife_{version}_amd64.deb"
native = json.loads((HERE / "native-desktop/result.json").read_text())
webkit = json.loads((HERE / "native-webkit/result.json").read_text())
assert native["version"] == webkit["version"] == version
assert len(native["checks"]) == 36 and len(webkit["checks"]) == 9
assert any("find a folded same-name" in item for item in native["checks"])
with subprocess.Popen(["dpkg-deb", "--fsys-tarfile", str(deb)], stdout=subprocess.PIPE) as proc:
    with tarfile.open(fileobj=proc.stdout, mode="r|") as archive:
        hashes = []
        for member in archive:
            if member.name.removeprefix("./") == "usr/bin/effilife-desktop" and member.isfile():
                with archive.extractfile(member) as stream:
                    hashes.append(stream_digest(stream))
    assert proc.wait() == 0
assert len(hashes) == 1, "expected one desktop binary in the Debian package"
assert hashes[0] == native["applicationSha256"] == sha256(ROOT / native["application"])
dist = ROOT / "dist"
assert frontend_fingerprint(dist) == webkit["frontendTreeSha256"]
full = manifest(dist)
assert full and full == manifest(cache / "iteration-023-header-dist")
summary = dict(version=version, productionFiles=len(full), browserCopyIdentical=True,
               applicationSha256=hashes[0], webkitFrontendSha256=webkit["frontendTreeSha256"],
               installerSha256=sha256(deb), installer=deb.name)
print(json.dumps(summary, ensure_ascii=False))
