#!/usr/bin/env python3
"""Copy the published static tree into the managed preview directory."""
from pathlib import Path
import shutil,json
root=Path(__file__).resolve().parents[1]
dest=root/'dist'
dest.mkdir(exist_ok=True)
for name in ['classicos','index.html','recursos.json','biblioteca-universal.jpg']:
 source=root/name;target=dest/name
 if source.is_dir():shutil.copytree(source,target,dirs_exist_ok=True)
 else:shutil.copy2(source,target)
(root/'.openai/hosting.json').write_text(json.dumps({'static':{'directory':'dist'}})+'\n')
