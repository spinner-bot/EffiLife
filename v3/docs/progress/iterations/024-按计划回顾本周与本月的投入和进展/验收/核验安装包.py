"""核对第 24 轮 Linux 安装包与两套原生检查实际读取的产物。"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

here = Path(__file__).resolve().parent
root = next(path for path in here.parents if (path / "scripts/artifact_fingerprints.py").is_file())
sys.path.insert(0, str(root / "scripts"))
from artifact_fingerprints import frontend_fingerprint


def digest(path):
    sha = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            sha.update(chunk)
    return sha.hexdigest()


version = "3.22.0"
desktop = json.loads((here / "native-desktop/result.json").read_text())
webkit = json.loads((here / "native-webkit/result.json").read_text())
assert desktop["version"] == webkit["version"] == version
assert len(desktop["checks"]) == 37 and len(webkit["checks"]) == 9
assert "weekly plan review opens original untimed progress and restores evidence focus" in desktop["checks"]
deb = root / ".cache/native-target/release/bundle/deb" / f"EffiLife_{version}_amd64.deb"
assert subprocess.check_output(["dpkg-deb", "-f", str(deb), "Version"], text=True).strip() == version
with tempfile.TemporaryDirectory() as temp:
    subprocess.run(["dpkg-deb", "-x", str(deb), temp], check=True)
    binary = digest(Path(temp) / "usr/bin/effilife-desktop")
assert binary == desktop["applicationSha256"] == digest(root / desktop["application"])
frontend = frontend_fingerprint(root / "dist")
assert frontend == webkit["frontendTreeSha256"]
print(json.dumps(dict(version=version, desktopChecks=37, webkitChecks=9, installer=deb.name,
                      installerSha256=digest(deb), launchedBinarySha256=binary, productionFrontendSha256=frontend)))
