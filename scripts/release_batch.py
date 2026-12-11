"""Validate a separately approved manifest, then optionally publish immutable release assets."""
import argparse
import hashlib
import json
import os
import re
import shutil
import stat
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile

REPO = "prazeres-interrompidos/biblioteca-universal-prazeres-interrompidos"
RID = 1408482157
LIMIT = 250_000_000

def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()

def unique(pairs):
    obj = {}
    for k,v in pairs:
        if k in obj:
            raise ValueError("duplicate key: "+k)
        obj[k]=v
    return obj

def require(condition, message):
    if not condition:
        raise ValueError(message)

def api(route):
    data=subprocess.check_output(["gh","api","repos/"+REPO+route])
    return json.loads(data)

def state(tag):
    # Listing includes draft releases for the authenticated publisher.
    raw=subprocess.check_output(["gh","api","--paginate","--slurp","repos/"+REPO+"/releases?per_page=100"])
    matches=[r for page in json.loads(raw) for r in page if r["tag_name"]==tag]
    require(len(matches)<=1,"ambiguous tag")
    if not matches:
        return None,{}
    release=matches[0]
    raw=subprocess.check_output(["gh","api","--paginate","--slurp",f"repos/{REPO}/releases/{release['id']}/assets?per_page=100"])
    assets={a["name"]:a["digest"] for page in json.loads(raw) for a in page}
    return release,assets

def run(args):
    require(os.environ.get("GITHUB_REPOSITORY",REPO)==REPO,"wrong repository")
    require(os.environ.get("GITHUB_REPOSITORY_ID",str(RID))==str(RID),"wrong repository id")
    require(args.manifest.name=="manifest.json" and args.archive.name=="batch.zip","unexpected input names")
    require(digest(args.manifest)==args.manifest_sha,"manifest not approved")
    m=json.loads(args.manifest.read_text(),object_pairs_hook=unique)
    require(m["repository_id"]==RID and m["repository"]==REPO,"wrong destination")
    require(bool(re.fullmatch(r"[0-9a-f]{40}",m["head"])),"invalid head")
    require(0<len(m["books"])<=50,"invalid batch size")
    files={};tags=set()
    for book in m["books"]:
        slug=book["slug"]
        require(bool(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*",slug)),"unsafe slug")
        tag=book["tag"]
        require(tag=="classicos-"+slug+"-v1" and tag not in tags,"duplicate or unexpected tag")
        tags.add(tag)
        require(set(book["assets"])=={"pdf","epub"},"two formats required")
        for ext,item in book["assets"].items():
            name=slug+"."+ext
            require(item["name"]==name and name not in files and re.fullmatch(r"[0-9a-f]{64}",item["sha256"]),"invalid asset")
            require(type(item["bytes"]) is int and 0<item["bytes"]<=LIMIT,"invalid size")
            files[name]=item
    require(sum(x["bytes"] for x in files.values())<=LIMIT and args.archive.stat().st_size<=LIMIT,"oversize batch")
    with tempfile.TemporaryDirectory() as tmp, ZipFile(args.archive) as z:
        infos=z.infolist()
        require(len(infos)==len(files) and set(z.namelist())==files.keys(),"unexpected or duplicate ZIP members")
        for entry in infos:
            name=entry.filename;item=files[name];dest=Path(tmp)/name
            require(entry.file_size==item["bytes"] and not entry.flag_bits&1 and stat.S_IFMT(entry.external_attr>>16) in (0,stat.S_IFREG),"unsafe ZIP member")
            with z.open(entry) as src,dest.open("xb") as dst: shutil.copyfileobj(src,dst)
            require(digest(dest)==item["sha256"],"asset hash mismatch: "+name)
        capacity=m["capacity"];remote=api("");head=api("/branches/main")["commit"]["sha"]
        synthetic = (
            not args.publish
            and m.get("publication_approved") is False
            and os.environ.get("GITHUB_EVENT_NAME") == "push"
            and os.environ.get("GITHUB_REF") == "refs/heads/ensaio/lotes-releases"
            and tags == {"classicos-teste-transferencia-privada-v1"}
            and capacity["new_static_bytes"] == 0
        )
        if synthetic:
            print("synthetic transport validation", "fixture head", m["head"], "live head", head)
        else:
            require(head==m["head"],"main moved; update approval and capacity snapshot")
        require(remote["id"]==RID,"repository id changed")
        for k in ("pages_bytes","new_static_bytes"):
            require(type(capacity[k]) is int and capacity[k]>=0,"invalid capacity measurement")
        projected=remote["size"]*1024+capacity["new_static_bytes"]
        print("repository_bytes_projected",projected,"warning_800MB",projected>=800_000_000)
        require(projected<=900_000_000 and capacity["pages_bytes"]+capacity["new_static_bytes"]<1_000_000_000,"capacity limit")
        plan=[]
        for book in m["books"]:
            release,assets=state(book["tag"])
            expected={v["name"]:"sha256:"+v["sha256"] for v in book["assets"].values()}
            require(all(n in expected and expected[n]==h for n,h in assets.items()),"unexpected asset or conflicting digest")
            missing=sorted(expected.keys()-assets.keys())
            require(not release or release["draft"] or not missing,"incomplete public release needs review")
            plan.append((book,release,missing,expected))
        for book,release,missing,expected in plan:
            tag=book["tag"]
            print("resume",tag,"pending",missing,flush=True)
            if not args.publish:continue
            require(m.get("publication_approved") is True and os.environ.get("GITHUB_REF")=="refs/heads/main","publication disabled")
            cmd=["gh","release"]
            if not release:
                subprocess.run(cmd+["create",tag,"--repo",REPO,"--draft","--target",head,"--title",book["title"],"--notes",book["title"]],check=True)
            for name in missing:
                subprocess.run(cmd+["upload",tag,str(Path(tmp)/name),"--repo",REPO],check=True)
                print("resume",tag,"uploaded",name,flush=True)
            release,assets=state(tag)
            require(assets==expected,"release verification failed")
            if release["draft"]:
                subprocess.run(cmd+["edit",tag,"--repo",REPO,"--draft=false"],check=True)
            print("complete",tag,flush=True)

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("manifest",type=Path);parser.add_argument("archive",type=Path)
    parser.add_argument("--manifest-sha",required=True);parser.add_argument("--publish",action="store_true")
    run(parser.parse_args())
