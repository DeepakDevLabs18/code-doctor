"""Build a local VSIX using only Python's standard library."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json

ext = Path("extension")
version = json.loads((ext/"package.json").read_text())["version"]
manifest = f'''<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
<Metadata>
<Identity Language="en-US" Id="code-doctor" Version="{version}" Publisher="deepakdevlabs18"/>
<DisplayName>Code Doctor</DisplayName>
<Description xml:space="preserve">Offline debugging studio for learners.</Description>
<Categories>Education</Categories>
<Properties>
<Property Id="Microsoft.VisualStudio.Code.Engine" Value="^1.85.0"/>
<Property Id="Microsoft.VisualStudio.Code.ExtensionKind" Value="workspace"/>
</Properties>
</Metadata>
<Installation><InstallationTarget Id="Microsoft.VisualStudio.Code"/></Installation>
<Dependencies/>
<Assets><Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/></Assets>
</PackageManifest>'''
types = {"js":"application/javascript","html":"text/html","css":"text/css","json":"application/json",
         "md":"text/markdown","vsixmanifest":"text/xml","txt":"text/plain"}
with ZipFile('code-doctor.vsix','w',ZIP_DEFLATED) as z:
    z.writestr("extension.vsixmanifest",manifest)
    z.writestr("[Content_Types].xml",'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
               ''.join(f'<Default Extension="{k}" ContentType="{v}"/>' for k,v in types.items())+'</Types>')
    for name in ['extension.js','package.json','web/doctor.js','web/app.js','web/impact.js','web/lens.js','web/index.html','web/style.css']:
        z.write(ext/name)
    z.write('LICENSE','extension/LICENSE.txt')
    z.write('README.md','extension/README.md')

# Bundle the same assets as a portable page. Allow only the exact inline assets by hash.
import base64
import hashlib
web=ext/"web"
html=(web/"index.html").read_text(encoding="utf-8")
for name in ["style.css","doctor.js","app.js","impact.js","lens.js"]:
    content=(web/name).read_text(encoding="utf-8")
    digest=base64.b64encode(hashlib.sha256(content.encode()).digest()).decode()
    if name.endswith(".css"):
        html=html.replace('<link rel="stylesheet" href="style.css">',"<style>"+content+"</style>")
        html=html.replace("style-src 'self'",f"style-src 'sha256-{digest}'")
    else:
        html=html.replace(f'<script src="{name}"></script>',"<script>"+content+"</script>")
        html=html.replace("script-src ",f"script-src 'sha256-{digest}' ")
html=html.replace(" 'self';",";")
Path("code-doctor.html").write_text(html,encoding="utf-8")
