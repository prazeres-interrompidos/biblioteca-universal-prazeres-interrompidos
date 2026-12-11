"""Synthetic runner-to-runner transfer fixture, never an editorial publication."""
import hashlib,json,os
from pathlib import Path
from zipfile import ZipFile
root=Path(os.environ["RUNNER_TEMP"])/"batch";root.mkdir(exist_ok=True)
slug="teste-transferencia-privada"
assets={}
with ZipFile(root/"batch.zip","w") as archive:
    for ext in ("pdf","epub"):
        name=slug+"."+ext
        content=("Synthetic transport check: "+ext+"\n").encode()
        archive.writestr(name,content)
        assets[ext]={"name":name,"bytes":len(content),"sha256":hashlib.sha256(content).hexdigest()}
m={"repository_id":1408482157,"repository":"prazeres-interrompidos/biblioteca-universal-prazeres-interrompidos","publication_approved":False,"head":os.environ["MAIN_HEAD"],"capacity":{"pages_bytes":319000000,"new_static_bytes":0},"books":[{"slug":slug,"tag":"classicos-"+slug+"-v1","title":"Fixture","assets":assets}]}
f=root/"manifest.json";f.write_text(json.dumps(m))
print("manifest_sha="+hashlib.sha256(f.read_bytes()).hexdigest())
