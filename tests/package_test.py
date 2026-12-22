import json
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
with ZipFile("code-doctor.vsix") as z:
    assert z.testzip() is None
    for f in ("extension.vsixmanifest","[Content_Types].xml"):
        ET.fromstring(z.read(f))
    pkg=json.loads(z.read("extension/package.json"))
    assert pkg["contributes"]["commands"][0]["command"]=="codeDoctor.inspect"
    for f in z.namelist():
        if f.startswith("extension/") and f!="extension/LICENSE.txt":
            assert z.read(f)==Path("README.md" if f=="extension/README.md" else f).read_bytes(),f
    assert z.read("extension/LICENSE.txt")==Path("LICENSE").read_bytes()
html=Path("code-doctor.html").read_text(encoding="utf-8")
assert '<script src=' not in html and html.count("'sha256-")==5
print('VSIX integrity, manifests, source parity and HTML bundling passed')
