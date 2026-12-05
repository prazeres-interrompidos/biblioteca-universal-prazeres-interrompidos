#!/usr/bin/env python3
"""Import exactly one approved editorial case, with its verified podcast episode.

python scripts/build_approved_book.py --editorial ../lote_82 --case L001
Never imports unapproved cases or regenerates existing editions.
"""
from pathlib import Path
import argparse,copy,hashlib,html as stdhtml,json,re,sys
from lxml import html,etree
import fitz
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib import colors

ROOT=Path(__file__).resolve().parents[1]
CANON='https://prazeres-interrompidos.github.io/biblioteca-universal-prazeres-interrompidos/classicos/'
REPO='https://github.com/prazeres-interrompidos/biblioteca-universal-prazeres-interrompidos'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def canonical(s):
 import unicodedata
 return ''.join(c for c in unicodedata.normalize('NFKC',s) if c.isalnum()).lower()
def paragraph_blocks(markup):
 root=html.fragment_fromstring(markup,create_parent='div');blocks=[];metas=[];pending=[]
 def emit(node,in_note=False,in_verse=False,preserve_whitespace=False):
  nonlocal pending
  if not node.text_content().strip():
   pending.extend(e.get('id') for e in node.iter() if e.get('id'));return
  kind='heading' if node.tag in ['h1','h2','h3','h4','h5','h6'] else 'footnote' if in_note or 'foot' in node.get('class','').split() else 'verse' if in_verse else 'paragraph'
  # Inline anchors belong to their exact token, including on continued pages.
  anchors=pending;pending=[]
  blocks.append(etree.tostring(node,encoding='unicode',method='xml',with_tail=False))
  metas.append({'kind':kind,'anchors':anchors,**({'preserveWhitespace':True} if preserve_whitespace else {})})
 def walk(node,in_note=False,in_verse=False,preserve_whitespace=False):
  nonlocal pending
  if not isinstance(node.tag,str):return
  in_note=in_note or node.tag=='small'
  in_verse=in_verse or node.tag=='pre' or bool(set(node.get('class','').split()) & {'poem','poetry','stanza','verse','bu-pre','drama'})
  preserve_whitespace=preserve_whitespace or node.tag=='pre' or 'bu-pre' in node.get('class','').split()
  if node.tag in ['p','h1','h2','h3','h4','h5','h6','pre']:
   emit(node,in_note,in_verse,preserve_whitespace);return
  if node.get('id'):pending.append(node.get('id'))
  buffer=stdhtml.escape(node.text or '')
  def flush():
   nonlocal buffer
   if buffer.strip():emit(html.fragment_fromstring('<p>'+buffer+'</p>'),in_note,in_verse,preserve_whitespace)
   buffer=''
  for ch in node:
   if not isinstance(ch.tag,str):continue
   if ch.tag in ['div','section','article','body','blockquote','small','p','h1','h2','h3','h4','h5','h6','pre','table','thead','tbody','tfoot','tr','td','th','ul','ol','li','dl','dt','dd','figure','figcaption']:
    flush();walk(ch,in_note,in_verse,preserve_whitespace);buffer=stdhtml.escape(ch.tail or '')
   elif ch.tag=='hr':flush();buffer=stdhtml.escape(ch.tail or '')
   else:buffer+=etree.tostring(ch,encoding='unicode',method='xml',with_tail=True)
  flush()
 walk(root)
 text=''.join(html.fragment_fromstring(b,create_parent='div').text_content() for b in blocks)
 assert canonical(text)==canonical(root.text_content()),'Conteúdo online não coincide com o livro aprovado'
 return blocks,metas

def social(cover,target,title,author,collection,work):
 font=Path('/usr/share/fonts/truetype/noto')
 for name,file in [('Social','NotoSerif-Regular.ttf'),('SocialB','NotoSerif-Bold.ttf'),('Label','NotoSans-Regular.ttf')]:pdfmetrics.registerFont(TTFont(name,str(font/file)))
 out=work/'social.pdf';c=canvas.Canvas(str(out),pagesize=(1200,630));cream=colors.HexColor('#f8eddb');c.setFillColor(colors.HexColor('#532b35'));c.rect(0,0,1200,630,fill=1,stroke=0)
 c.drawImage(str(cover),50,55,width=354,height=520,preserveAspectRatio=True,anchor='c')
 c.setFillColor(cream);c.setFont('Label',15);c.drawString(470,550,'PRAZERES INTERROMPIDOS');c.setFont('Label',16);c.drawString(470,498,'BIBLIOTECA UNIVERSAL · '+collection.upper())
 size=48;words=title.split();lines=[];line=''
 for word in words:
  test=(line+' '+word).strip()
  if line and pdfmetrics.stringWidth(test,'SocialB',size)>650:lines.append(line);line=word
  else:line=test
 if line:lines.append(line)
 y=400
 for line in lines:c.setFont('SocialB',size);c.drawString(470,y,line);y-=61
 c.setFont('Social',28);c.drawString(470,y-20,author);c.setFont('Label',17);c.drawString(470,115,'LEITURA ONLINE · PDF · EPUB');c.showPage();c.save()
 p=fitz.open(out)[0];pix=p.get_pixmap(alpha=False);pix.save(target)
 assert Image.open(target).size==(1200,630)

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--editorial',type=Path,required=True);ap.add_argument('--case',required=True);args=ap.parse_args();source=args.editorial.resolve()
 plan=json.loads((source/'plano.json').read_text());case=next(c for c in plan['cases'] if c['id']==args.case)
 assert case['approval']=='Aprovado' and case.get('approvalDate'),'É obrigatória a aprovação expressa deste caso'
 assert not case.get('publicationHold'),'Há condições de fonte/território pendentes antes da publicação'
 slug=case['publicSlug'];assert re.fullmatch(r'[a-z0-9-]+',slug)
 sys.path.insert(0,str(source/'scripts'));import produzir_livros as edition
 val=json.loads((source/'livros'/case['id']/'validacao.json').read_text());assert val['pdfContentCheck']['exactAlphanumericSequence'];assert val.get('epubcheck')=='Aprovado'
 pdf=source/'livros'/case['id']/(case['id']+'.pdf');epub=pdf.with_suffix('.epub');doc=fitz.open(pdf)
 assert not any('prova para aprovação' in p.get_text().lower() for p in doc)
 assert not doc[-1].get_text().strip();assert sha(Path(case['artPath']))==case['artSha256']
 book=ROOT/'classicos/books'/slug;release=ROOT/'.github/release-assets'/slug;work=ROOT/'.content-work'/slug
 for p in [book,release,work]:p.mkdir(parents=True,exist_ok=True)
 stem=case.get('publicFileStem',case['id']+'_'+slug.replace('-','_'));filenames={ext:stem+'.'+ext for ext in ['pdf','epub']};downloads={}
 import shutil
 for ext in ['pdf','epub']:
  p=release/filenames[ext];shutil.copyfile(pdf if ext=='pdf' else epub,p);downloads[ext]={'filename':p.name,'bytes':p.stat().st_size,'sha256':sha(p)}
 for number,name in [(0,'cover.jpg'),(len(doc)-1,'back.jpg')]:
  pix=doc[number].get_pixmap(dpi=180,alpha=False);im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples);im.save(book/name,'JPEG',quality=92,optimize=True,progressive=True)
 thumb=Image.open(book/'cover.jpg');thumb.thumbnail((400,570));thumb.save(book/'thumb.jpg','JPEG',quality=89,optimize=True,progressive=True)
 blocks,metas=paragraph_blocks(edition.flow_markup(edition.note_markup((source/'textos'/case['id']/'body.xhtml').read_text())))
 contents=[{'paragraph':i,'title':' '.join(html.fragment_fromstring(b,create_parent='div').text_content().split())} for i,(b,m) in enumerate(zip(blocks,metas)) if m['kind']=='heading' and html.fragment_fromstring(b,create_parent='div').text_content().strip()]
 ep=case['podcastEpisode'];assert ep['enclosure']['url'].startswith('https://')
 episode={'number':case['original']['Episódio'],'title':ep['title'],'url':ep['link'],'audioUrl':ep['enclosure']['url'],'mimeType':ep['enclosure']['type'],'durationSeconds':ep.get('durationSeconds'),'guid':ep['guid'],'publishedDate':ep['date']}
 tag='classicos-'+slug+'-v1'
 data={'schemaVersion':2,'id':slug,'editorialCaseId':case['id'],'approved':True,'approvalDate':case['approvalDate'],'releaseTag':tag,'releaseBase':REPO+'/releases/download/'+tag+'/',
 'title':case['title'],'originalTitle':case['original']['Título no catálogo'],'author':case['author'],'collection':case['collection'],'library':'Biblioteca Universal','language':case['language'],'publisher':'Prazeres Interrompidos','editionYear':2026,'publishedDate':'2026-12-05',
 'description':case.get('publicDescription','Edição integral, com a grafia da fonte preservada.'),'source':{'name':case.get('sourceLabel','Project Gutenberg'),'id':str(case.get('pg') or case['id']),'url':case.get('sourceUrl') or 'https://www.gutenberg.org/ebooks/'+str(case['pg']),'edition':case.get('publicSourceEdition') or case.get('sourceEdition') or case['catalogRecord']['Title'],'transcriptionCredits':edition.source_credits(case),'lawUrl':edition.LAW},
 'images':{'cover':'cover.jpg','back':'back.jpg','thumbnail':'thumb.jpg'},'titlePage':{'title':case['title'],'author':case['author'],'collection':case['collection'],'library':'Biblioteca Universal','genre':case.get('publicGenre',case['collection']),'publisher':'Prazeres Interrompidos','dateLabel':'Dezembro de 2026'},'technical':edition.tech_sections(case),
 'paragraphs':blocks,'paragraphMeta':metas,'contents':contents,'paragraphCount':len(blocks),'wordCount':len((source/'textos'/case['id']/'body.txt').read_text().split()),'pdfPages':len(doc),'downloads':downloads,'podcastEpisode':episode,
 'provenance':{'bodyTextSha256':sha(source/'textos'/case['id']/'body.txt'),'bodyHtmlSha256':sha(source/'textos'/case['id']/'body.xhtml'),'illustrationMasterSha256':case['artSha256'],'illustrationCredit':'Ilustração criada com inteligência artificial para esta edição.','backCoverText':None}}
 from audio_theme import cover_theme
 data['audioTheme']=cover_theme(book/'cover.jpg')
 (book/'data.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 # Sharing uses the approved front cover directly, without a promotional card.
 (release/'NOTAS.md').write_text('# '+case['title']+' — '+case['author']+'\n\nEdição aprovada da Biblioteca Universal de Prazeres Interrompidos. '+data['description']+' Grafia preservada, capa própria e contracapa sem texto. Distribuição gratuita, sem fins comerciais.\n\nFonte: '+data['source']['url']+'\n\nLeitura online e episódio do podcast: '+CANON+'livros/'+slug+'/\n')
 manifest={'editorialCaseId':case['id'],'slug':slug,'approvedDate':case['approvalDate'],'pdfPages':len(doc),'paragraphs':len(blocks),'onlineTextMatchesSource':True,'backCoverHasNoText':True,'downloads':downloads,'sourceSha256':data['provenance'],'podcastEpisode':episode}
 (ROOT/'scripts'/('publication-'+case['id']+'.json')).write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'slug':slug,'pages':len(doc),'paragraphs':len(blocks),'downloads':downloads,'episodeTitle':episode['title']},ensure_ascii=False))
if __name__=='__main__':main()
