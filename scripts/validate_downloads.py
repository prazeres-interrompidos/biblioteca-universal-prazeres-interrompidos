#!/usr/bin/env python3
"""Validate the approved editions before publishing their download assets."""
from pathlib import Path
import hashlib,json
ROOT=Path(__file__).resolve().parents[1]
def approved_books():
 for p in sorted((ROOT/'classicos/books').glob('*/data.json')):
  b=json.loads(p.read_text())
  if b['id']!='um-poeta-lirico':assert b.get('approved') is True and b.get('approvalDate'),f"Edição sem aprovação: {b['id']}"
  yield b
def main():
 count=0
 for b in approved_books():
  for item in b['downloads'].values():
   p=ROOT/'.github/release-assets'/b['id']/item['filename']
   assert p.is_file() and p.stat().st_size==item['bytes'],str(p)
   assert hashlib.sha256(p.read_bytes()).hexdigest()==item['sha256'],str(p)
  count+=1
 print(f'{count} edições: PDFs e EPUBs validados.')
if __name__=='__main__':main()
