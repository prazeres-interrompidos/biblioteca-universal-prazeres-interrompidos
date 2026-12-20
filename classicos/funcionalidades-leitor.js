(() => {
  'use strict';
  const root=document.documentElement;
  const script=document.currentScript;
  if(root.dataset.view!=='reader'||!root.dataset.book||document.querySelector('#pi-voz-toggle'))return;
  const tool=document.querySelector('#contents');
  const end=document.querySelector('#reader-font-status');
  if(!tool||!end)return;
  tool.insertAdjacentHTML('beforebegin',"<button class=\"button small\" type=\"button\" id=\"pi-voz-toggle\" aria-controls=\"pi-voz\" aria-expanded=\"false\">Ler em voz alta</button><button class=\"button small\" type=\"button\" id=\"pi-voz-pausa-direta\" aria-label=\"Pausar leitura\" hidden>Pausar</button><button class=\"button small\" type=\"button\" id=\"pi-sublinhar-toggle\" aria-pressed=\"false\" aria-controls=\"pi-sublinhar\" hidden>Realçar</button><button class=\"button small\" type=\"button\" id=\"pi-copia-toggle\" aria-expanded=\"false\" aria-controls=\"pi-copia-painel\" hidden>Cópia dos realces</button>");
  end.insertAdjacentHTML('beforebegin',"<section id=\"pi-voz\" class=\"pi-voz\"  aria-label=\"Leitura em voz alta\" hidden>\n  <div class=\"pi-voz__cabecalho\" id=\"pi-voz-cabecalho\">\n    <strong>Leitura em voz alta</strong><button class=\"button small\" type=\"button\" id=\"pi-voz-fechar\" aria-label=\"Fechar janela de leitura\">Fechar</button>\n  </div>\n  <div class=\"pi-voz__opcoes\" id=\"pi-voz-opcoes\">\n    <label for=\"pi-voz-voice\">Voz</label>\n    <select id=\"pi-voz-voice\" aria-describedby=\"pi-voz-estado\" disabled><option>Sem vozes disponíveis</option></select>\n  </div>\n  <div class=\"pi-voz__velocidade\" id=\"pi-voz-velocidade\" role=\"group\" aria-labelledby=\"pi-voz-velocidade-titulo\" hidden>\n    <span id=\"pi-voz-velocidade-titulo\">Velocidade</span>\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-mais-lento\" aria-label=\"Diminuir velocidade\">−</button>\n    <output id=\"pi-voz-ritmo\" aria-label=\"Velocidade atual\">1 ×</output>\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-mais-rapido\" aria-label=\"Aumentar velocidade\">+</button>\n  </div>\n  <div class=\"pi-voz__controles\">\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-start\" aria-describedby=\"pi-voz-estado\" disabled>Iniciar leitura</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-stop\" hidden>Parar</button>\n  </div>\n  <div class=\"pi-voz__controles pi-voz__frases\" role=\"group\" aria-label=\"Navegar por frase\">\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-anterior\" aria-disabled=\"true\">Frase anterior</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-voz-seguinte\" aria-disabled=\"true\">Frase seguinte</button>\n  </div>\n  <p id=\"pi-voz-estado\" role=\"status\">Usa uma voz na língua do livro, disponível no dispositivo.</p>\n</section>\n<section id=\"pi-sublinhar\" aria-label=\"Realçar texto\" hidden>\n  <div class=\"pi-marca-cabecalho\"><strong>Realçar</strong><button class=\"button small\" type=\"button\" id=\"pi-marca-sair\">Sair do modo</button></div>\n  <fieldset class=\"pi-marca-cores\"><legend>Cor do realce</legend>\n    <label title=\"Amarelo\"><input name=\"pi-marca-cor\" type=\"radio\" value=\"amarelo\" checked><span class=\"marca-amarelo\"><span class=\"sr-only\">Amarelo</span></span></label>\n    <label title=\"Verde\"><input name=\"pi-marca-cor\" type=\"radio\" value=\"verde\"><span class=\"marca-verde\"><span class=\"sr-only\">Verde</span></span></label>\n    <label title=\"Azul\"><input name=\"pi-marca-cor\" type=\"radio\" value=\"azul\"><span class=\"marca-azul\"><span class=\"sr-only\">Azul</span></span></label>\n    <label title=\"Rosa\"><input name=\"pi-marca-cor\" type=\"radio\" value=\"rosa\"><span class=\"marca-rosa\"><span class=\"sr-only\">Rosa</span></span></label>\n  </fieldset>\n  <button class=\"button small\" type=\"button\" id=\"pi-marca-toques\" aria-pressed=\"false\">Selecionar com dois toques</button>\n  <div class=\"pi-marca-acoes\">\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-guardar\" aria-disabled=\"true\">Realçar seleção</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-remover\" aria-disabled=\"true\">Remover</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-desfazer\" aria-disabled=\"true\">Desfazer</button>\n  </div>\n  <p id=\"pi-marca-estado\" role=\"status\">Seleciona o texto e escolhe uma cor. Para virar a página, usa as setas.</p>\n</section>\n<section id=\"pi-copia-painel\" aria-label=\"Cópia dos realces\" hidden>\n  <div class=\"pi-marca-cabecalho\"><strong>Cópia dos realces</strong><button class=\"button small\" type=\"button\" id=\"pi-copia-fechar\" aria-label=\"Fechar cópia dos realces\">Fechar</button></div>\n  <p>Os teus realces ficam guardados automaticamente neste navegador. Exporta uma cópia para os poderes recuperar mais tarde ou noutro dispositivo. Para os recuperar, abre esta mesma edição e importa o ficheiro.</p>\n  <div class=\"pi-marca-acoes\">\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-copiar-texto\">Copiar só os realces (.docx)</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-exportar\">Exportar realces</button>\n    <button class=\"button small\" type=\"button\" id=\"pi-marca-importar\">Importar realces</button>\n    <input id=\"pi-marca-ficheiro\" type=\"file\" accept=\".json,application/json\" hidden>\n  </div>\n  <p id=\"pi-copia-estado\" role=\"status\"></p>\n  <textarea id=\"pi-marca-texto-copia\" aria-label=\"Passagens realçadas\" rows=\"6\" readonly hidden></textarea>\n</section>");
  const voice=document.querySelector('#pi-voz');
  if(voice&&script?.dataset?.editionLocale)voice.dataset.language=root.dataset.piTranslation==='pt'?'pt-PT':script.dataset.editionLocale;
})();

(() => {
  'use strict';
  const expanded=document.querySelector('#text-dialog'), article=expanded?.querySelector('#text-content');
  const voicePanel=document.querySelector('#pi-voz'), markPanel=document.querySelector('#pi-sublinhar');
  let voiceViewButton, markViewButton;
  if(expanded && article && voicePanel && markPanel){
    const toolbar=document.createElement('div');toolbar.className='pi-text-tools';
    const dock=document.createElement('div');dock.className='pi-text-dock';
    article.before(toolbar,dock);
    const head=expanded.querySelector('.dialog-head');
    if(head && window.ResizeObserver){
      const size=new ResizeObserver(()=>{
        expanded.style.setProperty('--pi-text-head',head.offsetHeight+'px');
        expanded.style.setProperty('--pi-text-tools-size',toolbar.offsetHeight+'px');
      });
      size.observe(head);size.observe(toolbar);
    }
    function control(id,label,attribute,target) {
      const button=document.createElement('button');button.type='button';button.id=id;button.className='button small';button.textContent=label;
      button.setAttribute('aria-controls',target);button.setAttribute(attribute,'false');toolbar.append(button);return button;
    }
    voiceViewButton=control('pi-text-voz','Ler em voz alta','aria-expanded','pi-voz');
    markViewButton=control('pi-text-realces','Realces','aria-pressed','pi-sublinhar');
    for(const [panel,home] of [ [voicePanel,document.createComment('voz')], [markPanel,document.createComment('realces')] ]) {
      panel.before(home);
      new MutationObserver(()=>{
        if(expanded.open) dock.append(panel);
        else if(panel.parentNode===dock) home.after(panel);
      }).observe(expanded,{attributes:true,attributeFilter:['open']});
    }
  }
  const panel = voicePanel;
  if (!panel) return;
  const mobileDevice=Boolean(navigator.userAgentData?.mobile) ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/MacIntel|Macintosh/i.test(navigator.platform || navigator.userAgent) && navigator.maxTouchPoints>1);
  const synth = window.speechSynthesis;
  const prev = panel.querySelector('#pi-voz-anterior');
  const nextSentence = panel.querySelector('#pi-voz-seguinte');
  const status = panel.querySelector('[role=status]');
  const start = panel.querySelector('#pi-voz-start');
  const stop = panel.querySelector('#pi-voz-stop');
  const select = panel.querySelector('#pi-voz-voice');
  const toggle = document.querySelector('#pi-voz-toggle');
  const quickPause = document.querySelector('#pi-voz-pausa-direta');
  const close = panel.querySelector('#pi-voz-fechar');
  let voices = [], state = 'idle', pieces = [], index = 0, active, generation = 0;

  
const glyphs={
 play:'<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M9 5v14m6-14v14" stroke-width="4"/>',
 back:'<path d="m8 2-4 4 4 4M4 6a9 9 0 1 1-1 10"/><text x="12" y="16" stroke="none" fill="currentColor" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="8">15</text>',
 forward:'<path d="m16 2 4 4-4 4m4-4a9 9 0 1 0 1 10"/><text x="12" y="16" stroke="none" fill="currentColor" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="8">15</text>',
 gear:'<path d="M12 2.8h2.4l.7 2.6.9.4 2.3-1.3 1.7 1.7-1.3 2.3.4.9 2.6.7v2.4l-2.6.7-.4.9 1.3 2.3-1.7 1.7-2.3-1.3-.9.4-.7 2.6H12l-.7-2.6-.9-.4-2.3 1.3-1.7-1.7 1.3-2.3-.4-.9-2.6-.7v-2.4l2.6-.7.4-.9L6.4 6.2l1.7-1.7 2.3 1.3.9-.4z" transform="translate(-1 1)"/><circle cx="12" cy="12" r="3"/>',
 contents:'<path d="M8 5h12M8 12h12M8 19h12M4 5h.01M4 12h.01M4 19h.01"/>',mark:'<path d="m4 15 10-10 5 5L9 20H4zM13 6l5 5M3 22h18"/>',
 text:'<path d="M5 5h14M5 12h14M5 19h9"/>',expand:'<path d="M8 4H4v4m12-4h4v4m-4 12h4v-4M4 16v4h4"/>',
 tools:'<path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="#522e3e"/><circle cx="15" cy="17" r="2" fill="#522e3e"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>'
};
  const svg=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+glyphs[name]+'</svg>';
  const make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
  const makeButton=(name,label,cls='pi-player-button',visible=false)=>{
    const b=make('button',cls);b.type='button';b.innerHTML=svg(name)+(visible?' '+label:'');
    b.setAttribute('aria-label',label);b.title=label;return b;
  };
  panel.classList.add('pi-voz--integrado');
  document.body.classList.add('pi-player-integrado');
  if(mobileDevice)document.body.classList.add('pi-player-dispositivo-movel');
  panel.hidden=false;
  const options=panel.querySelector('#pi-voz-opcoes');
  const speedPanel=panel.querySelector('#pi-voz-velocidade');
  const player=prev.parentElement;
  player.className='pi-player-transport';player.setAttribute('aria-label','Reprodução da leitura');
  const fromHere=make('button','pi-player-from-here');
  fromHere.type='button';fromHere.textContent='Ouvir daqui';fromHere.setAttribute('aria-pressed','false');
  player.append(prev,start,nextSentence,fromHere);
  for(const [b,name,label] of [[prev,'back','Recuar cerca de 15 segundos'],[nextSentence,'forward','Avançar cerca de 15 segundos']]){
    b.innerHTML=svg(name);b.setAttribute('aria-label',label);b.title=label;
  }
  const mainRow=make('div','pi-player-main');
  const caption=make('div','pi-player-caption');
  const cap=make('strong','');cap.textContent='Leitura em voz alta';
  const capBook=make('span','');capBook.textContent=document.querySelector('#reader-title')?.textContent || '';
  caption.append(cap,capBook);
  const hud=make('div','pi-player-timing');
  const progress=make('progress','pi-player-progress');progress.max=100;progress.value=0;
  progress.setAttribute('aria-label','Progresso estimado da leitura');
  const timeRow=make('div','pi-player-times');
  const estimate=make('strong','');estimate.id='pi-voz-estimativa';estimate.textContent='Total —';
  const remaining=make('span','');remaining.id='pi-voz-restante';remaining.textContent='Faltam —';
  timeRow.append(estimate,remaining);hud.append(progress,timeRow);
  const chooseVoice=makeButton('gear','Definições da leitura','pi-player-button pi-player-gear');
  chooseVoice.id='pi-voz-escolher';chooseVoice.setAttribute('aria-controls','pi-player-settings');chooseVoice.setAttribute('aria-expanded','false');
  mainRow.append(caption,player,hud,chooseVoice);
  const settings=make('div','pi-player-settings');settings.id='pi-player-settings';settings.hidden=true;
  const settingsTitle=make('strong','pi-player-settings-title');settingsTitle.textContent='Definições da leitura';

  settings.append(settingsTitle,options);
  if(!mobileDevice){
    const voiceGuide=make('details','pi-player-voice-guide');
    voiceGuide.innerHTML='<summary>Onde encontrar mais vozes no Chrome</summary>'+
      '<p>Menu do Chrome (⋮) → Mais ferramentas → Modo de leitura → Definições → Seleção de voz → Idiomas. Ativa o idioma pretendido. <a href="https://support.google.com/chrome/answer/14218344?hl=PT" target="_blank" rel="noopener noreferrer">Ajuda do Chrome</a></p>'+
      '<p>Depois, volta à lista de vozes do leitor. Se a nova voz não aparecer logo, atualiza a página.</p>';
    settings.append(voiceGuide);
  }
  settings.append(speedPanel);
  options.hidden=false;speedPanel.hidden=false;
  const setLabel=document.createElement('span');setLabel.textContent='Tamanho da letra';
  const fontRow=make('div','pi-player-setting-row');fontRow.append(setLabel);
  for(const [name,sign,normal,zoom] of [['Diminuir tamanho da letra','−','#reader-font-smaller','#font-smaller'],['Aumentar tamanho da letra','+','#reader-font-larger','#font-larger']]){
    const b=make('button','pi-player-setting-button');b.type='button';b.textContent=sign;b.setAttribute('aria-label',name);
    b.addEventListener('click',()=>document.querySelector(expanded?.open?zoom:normal)?.click());fontRow.append(b);
  }
  settings.append(fontRow);
  const language=document.querySelector('#idioma');
  const useLanguageBar=Boolean(language?.dataset.version);
  if(language&&!useLanguageBar){
    const row=make('label','pi-player-setting-row');row.append('Língua de leitura');
    const mirror=language.cloneNode(true);mirror.removeAttribute('id');mirror.value=language.value;
    mirror.addEventListener('focus',()=>{mirror.value=language.value;});
    mirror.addEventListener('change',()=>{language.value=mirror.value;language.dispatchEvent(new Event('change',{bubbles:true}));});
    row.append(mirror);settings.append(row);
  }
  const copy=document.querySelector('#pi-copia-toggle');
  const copyProxy=make('button','pi-player-secondary');copyProxy.type='button';copyProxy.textContent='Cópia dos realces';
  copyProxy.hidden=copy?.hidden ?? true;
  if(copy)new MutationObserver(()=>{copyProxy.hidden=copy.hidden;}).observe(copy,{attributes:true,attributeFilter:['hidden']});
  copyProxy.addEventListener('click',()=>{setSettings(false);if(expanded?.open)expanded.close();copy?.click();});
  settings.append(copyProxy,stop);
  const lower=make('div','pi-player-lower');
  const pagesBar=make('div','pi-player-pages');
  const pageGo=make('button','pi-player-page-label');pageGo.type='button';pageGo.textContent='Pág. —';pageGo.setAttribute('aria-label','Ir para a página');
  const actions=make('div','pi-player-actions');actions.id='pi-player-actions';
  const addPager=(icon,label,source)=>{
    const b=makeButton(icon,label,'pi-player-page-arrow');
    b.addEventListener('click',()=>{if(expanded?.open)expanded.close();document.querySelector(source)?.click();});
    return b;
  };
  const pagePrev=addPager('left','Página anterior','#previous-page');
  const pageNext=addPager('right','Página seguinte','#next-page');
  pagesBar.append(pagePrev,pageGo,pageNext);
  const jumpPanel=make('form','pi-player-jump');jumpPanel.hidden=true;jumpPanel.setAttribute('aria-label','Ir para a página');
  const jumpLabel=make('label','');jumpLabel.textContent='Página';
  const jumpInput=make('input','');jumpInput.type='number';jumpInput.min='1';jumpInput.inputMode='numeric';jumpInput.required=true;
  jumpLabel.append(jumpInput);const jumpButton=make('button','pi-player-setting-button');jumpButton.type='submit';jumpButton.textContent='Ir';
  jumpPanel.append(jumpLabel,jumpButton);
  pageGo.addEventListener('click',()=>{
    jumpPanel.hidden=!jumpPanel.hidden;
    if(!jumpPanel.hidden){setSettings(false);jumpInput.value=String((window.bibliotecaReader?.currentPage??0)+1);jumpInput.select();}
  });
  jumpPanel.addEventListener('submit',e=>{
    e.preventDefault();const page=Number(jumpInput.value),reader=window.bibliotecaReader;
    if(!reader||!Number.isInteger(page)||page<1||page>reader.pageCount)return;
    if(expanded?.open)expanded.close();reader.jump(page-1);jumpPanel.hidden=true;pageGo.focus({preventScroll:true});
  });
  const tools=makeButton('tools','Ferramentas','pi-player-button pi-player-tools',true);
  tools.setAttribute('aria-controls',actions.id);tools.setAttribute('aria-expanded','false');
  function setTools(open){tools.setAttribute('aria-expanded',String(open));actions.classList.toggle('pi-tools-open',open);}
  function setSettings(open){chooseVoice.setAttribute('aria-expanded',String(open));settings.hidden=!open;}
  tools.addEventListener('click',()=>{const open=tools.getAttribute('aria-expanded')!=='true';setSettings(false);setTools(open);});
  chooseVoice.addEventListener('click',()=>{const open=settings.hidden;setTools(false);jumpPanel.hidden=true;setSettings(open);});
  const shortcuts=[
    ['contents','Índice','#contents'],['mark','Realces','#pi-sublinhar-toggle'],['text','Texto ampliado','#text-mode'],['expand','Ecrã inteiro','#fullscreen']
  ];
  for(const [kind,label,target] of shortcuts){
    const legacy=document.querySelector(target), action=makeButton(kind,label,'pi-player-shortcut',true);
    if(!legacy)continue;
    action.addEventListener('click',()=>{
      setTools(false);setSettings(false);
      if(kind==='text' && expanded?.open){expanded.close();return;}
      if(kind==='expand' || kind==='contents'){if(expanded?.open)expanded.close();}
      if(kind==='expand' && legacy.hidden){Array.from(document.querySelectorAll('.reader-tools button')).find(b=>b.textContent.trim()==='Vista normal')?.click();return;}
      legacy.click();
    });
    if(kind==='mark'){
      action.hidden=legacy.hidden;
      new MutationObserver(()=>{
        action.hidden=legacy.hidden;action.setAttribute('aria-pressed',legacy.getAttribute('aria-pressed')||'false');
      }).observe(legacy,{attributes:true,attributeFilter:['hidden','aria-pressed']});
    }
    if(kind==='text' && expanded)new MutationObserver(()=>{
      const text=expanded.open?'Fechar texto ampliado':label;
      action.innerHTML=svg(kind)+' '+text;action.setAttribute('aria-label',text);action.title=text;
    }).observe(expanded,{attributes:true,attributeFilter:['open']});
    actions.append(action);
  }
  lower.append(pagesBar,actions,tools);
  if(useLanguageBar){
    const langBar=make('label','pi-player-language-bar');
    langBar.lang='pt-PT';
    const prompt=make('span','');prompt.textContent='Língua';
    language.setAttribute('aria-label','Língua de leitura');
    language.value=document.documentElement.dataset.piTranslation==='pt'?'pt':'original';
    language.options[0].textContent='Original';
    langBar.append(prompt,language);
    lower.classList.add('pi-player-lower-language');
    lower.insertBefore(langBar,tools);
    const style=document.createElement('style');
    style.textContent=`
     .pi-player-language-bar{display:inline-flex;align-items:center;gap:6px;color:inherit;font-size:.83rem;white-space:nowrap;flex-shrink:0}
     .pi-player-language-bar select{font:inherit;font-weight:600;min-height:32px;max-width:118px;padding:4px 5px;color:#fff8ee;background:#694456;border:1px solid #a48a95;border-radius:7px;cursor:pointer}
     .pi-player-language-bar select:focus-visible{outline:2px solid #ffe1a0;outline-offset:2px}
     @media(max-width:720px){.pi-player-language-bar>span{display:none}.pi-player-language-bar select{min-height:34px}}
     @media(max-width:425px){.pi-player-lower-language .pi-player-tools{font-size:0;gap:0}.pi-voz--integrado .pi-player-lower-language .pi-player-pages button{padding-inline:3px}.pi-player-lower-language .pi-player-language-bar select{max-width:95px;font-size:.78rem}}
    `;
    document.head.append(style);
  }
  panel.replaceChildren(mainRow,lower,settings,jumpPanel,status);
  status.classList.add('pi-player-status');
  new MutationObserver(()=>{
    status.classList.toggle('pi-player-aviso',/^(Este navegador|Não encontrei|Não foi possível|A voz não|O leitor ainda|Estás na contracapa|A leitura em voz alta ainda)/.test(status.textContent));
  }).observe(status,{childList:true});
  function refreshPager(){
    const book=window.bibliotecaReader;
    if(!book)return;
    pageGo.textContent='Pág. '+(book.currentPage+1)+' de '+book.pageCount;
    jumpInput.max=String(book.pageCount);pagePrev.disabled=book.currentPage===0;pageNext.disabled=book.currentPage>=book.pageCount-1;
  }
  const announce=document.querySelector('#page-announcement');
  if(announce)new MutationObserver(()=>requestAnimationFrame(()=>{
    refreshPager();
    if(state==='idle' && typeof window.bibliotecaReader!=='undefined' && supportsSpeech()){finishedBook=false;paintEstimate();}
  })).observe(announce,{childList:true});
  if(expanded)new MutationObserver(()=>{setTools(false);setSettings(false);jumpPanel.hidden=true;}).observe(expanded,{attributes:true,attributeFilter:['open']});
  function showPanel(){panel.hidden=false;}
  function usePlayer(){showPanel();start.click();}
  toggle.addEventListener('click',usePlayer);
  voiceViewButton?.addEventListener('click',usePlayer);
  panel.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    if(!settings.hidden){event.preventDefault();event.stopPropagation();setSettings(false);chooseVoice.focus();}
    else if(!jumpPanel.hidden){event.preventDefault();event.stopPropagation();jumpPanel.hidden=true;pageGo.focus();}
    else if(tools.getAttribute('aria-expanded')==='true'){event.preventDefault();event.stopPropagation();setTools(false);tools.focus();}
  });
  document.addEventListener('pointerdown',event=>{if(!panel.contains(event.target)){setSettings(false);setTools(false);jumpPanel.hidden=true;}});
  function supportsSpeech(){return synth && typeof window.SpeechSynthesisUtterance==='function';}
  if(!supportsSpeech()){
    start.disabled=true;prev.disabled=true;nextSentence.disabled=true;fromHere.disabled=true;speedPanel.hidden=true;
    status.textContent='Este navegador não disponibiliza leitura em voz alta.';
    return;
  }
  let timer = 0, expectedPage = -1, pageModel, watcher = 0;
  const voicePreferences=new Map();
  const rates=[0.75,0.9,1,1.1,1.25,1.5,1.75,2], rateKey='biblioteca-universal:velocidade-da-voz:v1';
  const slower=panel.querySelector('#pi-voz-mais-lento'), faster=panel.querySelector('#pi-voz-mais-rapido');
  const rateOutput=panel.querySelector('#pi-voz-ritmo');

  let canResume=false, speechStarted=false, spokenChar=0, spokenWord=null;
  let entryPoint=null, visibleSpeechPiece=null, pickingStart=false;
  let estimateBook, wordCount=0, prefixByParagraph=new Map(), finishedBook=false;
  const formatMinutes=seconds=>{
    if(seconds<=0)return '0 min';
    if(seconds<60)return '<1 min';
    const min=Math.round(seconds/60);
    return min<60?'~'+min+' min':'~'+Math.floor(min/60)+' h'+(min%60?' '+min%60+' min':'');
  };
  function paintEstimate(piece=null){
    const reader=window.bibliotecaReader, book=reader?.book;
    if(!book || !article)return;
    if(estimateBook!==book){
      estimateBook=book;wordCount=0;prefixByParagraph=new Map();
      for(const block of article.querySelectorAll('[data-source-paragraph]')){
        const raw=textMap(block).source;
        const starts=Array.from(raw.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’‑-][\p{L}\p{M}\p{N}]+)*/gu),m=>m.index);
        prefixByParagraph.set(String(block.dataset.sourceParagraph),{prior:wordCount,starts});
        wordCount+=starts.length;
      }
    }
    if(!wordCount)return;
    const here=piece || (state!=='idle'?(visibleSpeechPiece||pieces[index]):null);
    const anchor=here?{paragraph:here.paragraph,offset:here.absoluteStart+(spokenWord?.piece===here?spokenWord.from:0)}:
      reader.pages?.locations?.[reader.currentPage]?.[0];
    const section=anchor && prefixByParagraph.get(String(anchor.paragraph));
    let chapterWords=0;
    if(section){
      const offset=here?anchor.offset:0;
      let lo=0,hi=section.starts.length;
      while(lo<hi){const mid=(lo+hi)>>1;if(section.starts[mid]<offset)lo=mid+1;else hi=mid;}
      chapterWords=section.prior+lo;
    }
    if(finishedBook || !section && reader.currentPage>=reader.pageCount-1)chapterWords=wordCount;
    const secondsPerWord=60/(160*rates[rateIndex]), total='Total '+formatMinutes(wordCount*secondsPerWord);
    const left='Faltam '+formatMinutes(Math.max(0,wordCount-chapterWords)*secondsPerWord);
    if(estimate.textContent!==total)estimate.textContent=total;
    if(remaining.textContent!==left)remaining.textContent=left;
    progress.value=100*chapterWords/wordCount;
    progress.setAttribute('aria-valuetext',Math.round(progress.value)+'% lido');
  }
  if(article)new MutationObserver(()=>paintEstimate()).observe(article,{childList:true});
  const rateFormat=new Intl.NumberFormat('pt-PT',{maximumFractionDigits:2});
  let rateIndex=rates.indexOf(1);
  try {const saved=Number(localStorage.getItem(rateKey));if(rates.includes(saved))rateIndex=rates.indexOf(saved);}catch{}
  const formatRate=()=>rateFormat.format(rates[rateIndex])+' ×';
  toggle.addEventListener('click',paintEstimate);
  function paintRate() {
    rateOutput.textContent=formatRate();
    paintEstimate();
    slower.setAttribute('aria-disabled',String(rateIndex===0));
    faster.setAttribute('aria-disabled',String(rateIndex===rates.length-1));
  }
  function changeRate(direction) {
    const index=Math.max(0,Math.min(rates.length-1,rateIndex+direction));
    if(index===rateIndex)return;
    rateIndex=index;
    paintRate();
    try {localStorage.setItem(rateKey,String(rates[rateIndex]));}catch{}
    status.textContent='Velocidade: '+formatRate()+(state==='playing'?' a partir do próximo trecho.':'.');
  }
  slower.addEventListener('click',()=>changeRate(-1));
  faster.addEventListener('click',()=>changeRate(1));
  paintRate();
  panel.querySelector('#pi-voz-velocidade').hidden=false;

  const supported = new Map([
    ['pt','português'], ['en','inglês'], ['es','espanhol'], ['fr','francês'], ['it','italiano'],
  ]);
  const normalizeLang = value => String(value || '').toLowerCase().replace(/_/g,'-');
  const editionLocale = () => normalizeLang(panel.dataset.language || window.bibliotecaReader?.book?.language);
  const baseLanguage = locale => locale.split('-')[0];
  const voiceKey = v => v.voiceURI || `${v.name}|${v.lang}`;
  const preferenceKey = family => 'biblioteca-universal:voz:'+family+':v1';
  function preferredVoice(family) {
    try {
      const current=JSON.parse(localStorage.getItem(preferenceKey(family))||'null');
      if(current && typeof current.key==='string' && typeof current.name==='string' && typeof current.lang==='string' && baseLanguage(normalizeLang(current.lang))===family) return current;
    } catch {}
    return voicePreferences.get(family);
  }
  select.addEventListener('change',()=>{
    const family=baseLanguage(editionLocale());
    const voice=voices.find(v=>voiceKey(v)===select.value);
    if(!voice || !supported.has(family))return;
    const preference={key:voiceKey(voice),name:voice.name,lang:voice.lang};
    voicePreferences.set(family,preference);
    try {localStorage.setItem(preferenceKey(family),JSON.stringify(preference));}catch{}
    if(state==='paused' && canResume)invalidate();
    if(state==='playing')status.textContent='Voz: '+voice.name+' a partir da próxima frase.';
  });
  function loadVoices() {
    const locale = editionLocale(), family = baseLanguage(locale);
    const prior = preferredVoice(family);
    const matchingVoice = v => baseLanguage(normalizeLang(v.lang)) === family;
    const exact = v => Number(normalizeLang(v.lang) === locale);
    voices = supported.has(family) ? synth.getVoices().filter(v => v.localService === true && matchingVoice(v)) : [];
    voices.sort((a,b) => exact(b)-exact(a) || Number(b.default)-Number(a.default) || a.name.localeCompare(b.name,'pt'));
    select.replaceChildren(...(voices.length ? voices.map(v => new Option(`${v.name} (${v.lang})`,voiceKey(v))) : [new Option('Sem vozes disponíveis','')]));
    const remembered=prior && (voices.find(v=>voiceKey(v)===prior.key&&normalizeLang(v.lang)===normalizeLang(prior.lang)) ||
      voices.find(v=>v.name===prior.name && normalizeLang(v.lang)===normalizeLang(prior.lang)));
    if(remembered)select.value=voiceKey(remembered);
    select.disabled = !voices.length;
  }
  function syncPlayButtons(){
    const label=({idle:'Iniciar leitura em voz alta',playing:'Pausar leitura',paused:'Retomar leitura'})[state];
    const icon=state==='playing'?'⏸':'▶';
    start.innerHTML=svg(state==='playing'?'pause':'play');start.setAttribute('aria-label',label);start.title=label;
    for(const b of [toggle,voiceViewButton]){
      if(!b)continue;
      b.textContent=icon+(state==='idle'?' Ler em voz alta':state==='playing'?' Pausar':' Retomar');
      b.setAttribute('aria-label',label);
    }
    quickPause.hidden=true;
  }
  syncPlayButtons();
  function show(next, message) {
    state = next;
    syncPlayButtons();
    stop.hidden = next === 'idle';
    select.disabled = !voices.length;
    if (next==='idle' && panel.hidden && message && message!=='Fim da leitura.' && message!=='Leitura parada.' && !message.startsWith('Posição alterada')) showPanel();
    status.textContent = message;
    updateNavigation();paintEstimate();
  }
  function clearMark() {
    window.CSS?.highlights?.delete('pi-voz-frase');
    document.querySelector('.pi-voz__frase-alternativa')?.classList.remove('pi-voz__frase-alternativa');
  }
  function invalidate() {
    generation++;
    window.clearTimeout(timer);
    window.clearInterval(watcher);
    if(active) synth.cancel();
    if(canResume && synth.paused) synth.resume?.();
    active=null;canResume=false;speechStarted=false;spokenChar=0;spokenWord=null;visibleSpeechPiece=null;
  }
  function pause(message) {
    window.clearTimeout(timer);window.clearInterval(watcher);
    if(active && speechStarted && typeof synth.pause==='function' && typeof synth.resume==='function'){
      try{synth.pause();canResume=true;}catch{invalidate();}
    }else invalidate();
    show('paused',message || 'Leitura em pausa.');
  }
  function reset(message) {
    invalidate();
    clearMark();
    pieces=[]; index=0; expectedPage=-1;entryPoint=null;if(pickingStart)setPickStart(false);
    show('idle',message);
  }
  const blocks = page => Array.from(page.querySelectorAll('.page-prose [data-source-paragraph]'));
  function textMap(block) {
    let source='';
    const spans=[];
    const visit = node => {
      if(node.nodeType===Node.TEXT_NODE) {
        spans.push({node,lo:source.length,hi:source.length+node.length});
        source+=node.data;
      } else if (node.nodeName==='BR') source+=' ';
      else node.childNodes.forEach(visit);
    };
    visit(block);
    return {source,spans};
  }
  let coreLow=-1,coreHigh=-1,storyFirst=-1,storyLast=-1;
  const radius=4;
  function openingParts(anchor) {
    const reader=window.bibliotecaReader;
    if (!reader || !reader.pages?.length) return [];
    const pages = reader.pages;
    const first=pages.findIndex(page=>page.classList.contains('story-page'));
    let last=pages.length-1;
    while(last>=first && last>=0 && !pages[last].classList.contains('story-page'))last--;
    storyFirst=first;storyLast=last;
    if (first<0 || anchor>last){coreLow=coreHigh=-1;return [];}
    const center=Math.max(first,anchor);
    coreLow=Math.max(first,center-radius);coreHigh=Math.min(last,center+radius);
    let fromPage=coreLow,toPage=coreHigh;
    const prefix=pages.locations?.[fromPage]?.[0]?.paragraph, suffix=pages.locations?.[toPage]?.at(-1)?.paragraph;
    // Include a continued source paragraph whole; spoken pieces still stop at page edges.
    while(fromPage>first && prefix!==undefined && pages.locations[fromPage-1].some(x=>x.paragraph===prefix))fromPage--;
    while(toPage<last && suffix!==undefined && pages.locations[toPage+1].some(x=>x.paragraph===suffix))toPage++;
    const chunks=[], paragraphs=[];
    const segmenter = typeof Intl.Segmenter==='function' ? new Intl.Segmenter(editionLocale(),{granularity:'sentence'}) : null;
    // Segment whole source paragraphs before projecting sentences onto the rendered pages.
    for(let page=fromPage;page<=toPage;page++) {
      blocks(pages[page]).forEach((node,block) => {
        let paragraph=paragraphs.at(-1), id=node.dataset.sourceParagraph;
        if(!paragraph || paragraph.id!==id) paragraphs.push(paragraph={id,source:'',fragments:[]});
        const {source}=textMap(node), from=paragraph.source.length;
        paragraph.source+=source;
        paragraph.fragments.push({page,block,from,to:from+source.length});
      });
    }
    for(const {id,source,fragments} of paragraphs) {
      const sentences=segmenter ? segmenter.segment(source) :
        Array.from(source.matchAll(/[^.!?]+[.!?]*|[.!?]+/gu),m=>({segment:m[0],index:m.index}));
      let sentenceIndex=0;
      for(const sentence of sentences) {
        const sentenceId=id+':'+sentenceIndex++, start=sentence.index, end=start+sentence.segment.length;
        for(const {page,block,from,to} of fragments) {
          const limit=Math.min(end,to);
          for(let pos=Math.max(start,from);pos<limit;) {
            let cut=Math.min(pos+230,limit);
            if(cut<limit) {
              const space=source.lastIndexOf(' ',cut);
              if(space>pos) cut=space+1;
            }
            const raw=source.slice(pos,cut), text=raw.replace(/\s+/gu,' ').trim();
            if(text) chunks.push({sentenceId,page,block,text,rawText:raw.trim(),start:pos-from+raw.search(/\S/u),end:pos-from+raw.trimEnd().length,paragraph:id,absoluteStart:pos+raw.search(/\S/u),absoluteEnd:pos+raw.trimEnd().length});
            pos=cut;
          }
        }
      }
    }
    return chunks;
  }
  function refreshWindow(direction) {
    const current=pieces[index];
    if(!current)return;
    const near=direction>0?coreHigh<storyLast&&current.page>=coreHigh-1:coreLow>storyFirst&&current.page<=coreLow+1;
    if(!near)return;
    const newer=openingParts(current.page);
    const match=newer.findIndex(x=>x.page===current.page&&x.block===current.block&&x.start===current.start&&x.end===current.end);
    if(match>=0){pieces=newer;index=match;}
  }
  function sentenceTarget(direction) {
    if(state==='idle' || !pieces[index]) return -1;
    const id=pieces[index].sentenceId;
    let target=index+direction;
    while(pieces[target]?.sentenceId===id) target+=direction;
    if(!pieces[target]) return -1;
    while(target>0 && pieces[target-1].sentenceId===pieces[target].sentenceId) target--;
    return target;
  }
  function updateNavigation() {
    prev.setAttribute('aria-disabled',String(sentenceTarget(-1)<0 && !(state!=='idle'&&coreLow>storyFirst)));
    nextSentence.setAttribute('aria-disabled',String(sentenceTarget(1)<0 && !(state!=='idle'&&coreHigh<storyLast)));
  }
  const selectedVoice = () => voices.find(v => voiceKey(v)===select.value) || voices[0];
  function wordTotal(text){
    return text.match(/[\p{L}\p{N}]+(?:['’‑-][\p{L}\p{N}]+)*/gu)?.length || 0;
  }
  function seek(direction) {
    if(state==='idle' || !verifyPosition()) return;
    refreshWindow(direction);
    const current=pieces[index];
    if(!current)return;
    const budget=40*rates[rateIndex];
    const spoken=visibleSpeechPiece||current;
    const elapsed=Math.max(0,wordTotal(current.text)-wordTotal(spoken.text))+wordTotal(spoken.text.slice(0,spokenChar));
    let traveled=direction>0?-elapsed:elapsed;
    let target=-1, distance=Infinity;
    for(let i=direction>0?index:index-1;pieces[i];i+=direction){
      const entry=pieces[i];
      if(direction<0)traveled+=wordTotal(entry.text);
      if(entry.sentenceId!==current.sentenceId && pieces[i-1]?.sentenceId!==entry.sentenceId){
        const d=Math.abs(budget-traveled);
        if(d>distance && traveled>budget)break;
        if(d<=distance){target=i;distance=d;}
      }
      if(direction>0)traveled+=wordTotal(entry.text);
    }
    if(target<0)target=sentenceTarget(direction);
    if(target<0)return;
    const voice=selectedVoice();
    invalidate();entryPoint=null;
    index=target;
    updateNavigation();
    if (state==='playing' && voice) {
      play(voice);
      if(state==='playing') watcher=window.setInterval(verifyPosition,120);
    } else {
      const piece=pieces[index], reader=window.bibliotecaReader;
      if(reader.currentPage!==piece.page) reader.jump(piece.page);
      expectedPage=reader.currentPage;
      paint(piece);
      status.textContent='Posição alterada. A leitura continua em pausa.';
    }
  }
  let paintedRoot, foliosByPage=new Map(), paintRevision=0;
  function paint(piece) {
    paintEstimate(piece);
    const revision=++paintRevision;
    clearMark();
    const root=document.querySelector('#book');
    if(root!==paintedRoot || !foliosByPage.get(piece.page)?.some(leaf=>leaf.isConnected)){
      paintedRoot=root;foliosByPage=new Map();
      for(const leaf of root?.querySelectorAll('.story-page .folio')||[]){
        const page=Number(leaf.textContent)-1;
        const group=foliosByPage.get(page)||[];
        group.push(leaf);foliosByPage.set(page,group);
      }
    }
    const folios=foliosByPage.get(piece.page)||[];
    const page=(folios.find(folio=>folio.getBoundingClientRect().height>0) || folios[0])?.closest('.story-page');
    const inText=Boolean(expanded?.open);
    const block=inText?article.querySelector(`[data-source-paragraph="${piece.paragraph}"]`):page && blocks(page)[piece.block];
    if (!block) return;
    const origin=inText?piece.absoluteStart:piece.start;
    const word=spokenWord?.piece===piece ? spokenWord : null;
    const from=word ? origin+word.from : origin,to=word ? origin+word.to : (inText?piece.absoluteEnd:piece.end);
    const {spans}=textMap(block);
    const first=spans.find(x=>x.hi>from),last=spans.find(x=>x.hi>=to);
    if(!first || !last) return;
    const range=document.createRange();
    range.setStart(first.node,Math.max(0,from-first.lo));
    range.setEnd(last.node,Math.max(0,to-last.lo));
    if(word && window.CSS?.highlights && typeof window.Highlight==='function'){
      const spoken=new Highlight(range);spoken.priority=1;CSS.highlights.set('pi-voz-frase',spoken);
    }
    const seq=generation;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if (seq!==generation || revision!==paintRevision || state==='idle' || !block.isConnected || hasReadingSelection()) return;
      if(inText){
        const rect=range.getBoundingClientRect(), box=expanded.getBoundingClientRect();
        const obscuring=expanded.querySelector('.pi-text-dock').getBoundingClientRect();
        const top=Math.max(box.top,obscuring.bottom)+8;
        if(rect.top<top || rect.bottom>box.bottom-24) expanded.scrollBy({top:rect.top-top-26,behavior:'instant'});
        return;
      }
      const rect=range.getBoundingClientRect(), viewport=window.visualViewport;
      const top=viewport?.offsetTop || 0, fullBottom=top+(viewport?.height || window.innerHeight);
      const overlay=panel.getBoundingClientRect();
      const bottom=rect.left<overlay.right && rect.right>overlay.left ? Math.min(fullBottom,overlay.top) : fullBottom;
      if (rect.height && (rect.top<top+12 || rect.bottom>bottom-12)) {
        const book=document.querySelector('#book-viewport').getBoundingClientRect();
        // Keep the entire open book in view when the screen can fit it.
        const shift=book.height<bottom-top-32 ? book.top-top-12 : rect.top-top-24;
        if(Math.abs(shift)>1){
           const scrollingReader=mobileDevice && document.body.classList.contains('reading-window') ? document.querySelector('#reader-surface') : null;
           (scrollingReader || window).scrollBy({top:shift,behavior:'instant'});
         }
      }
    }));
  }
  const hasReadingSelection=()=>{
    const s=window.getSelection();
    const el=s?.anchorNode?.parentElement;
    return Boolean(s && !s.isCollapsed && el?.closest('#book .page-prose,#text-content'));
  };
  if(expanded)new MutationObserver(()=>{
    if(state==='idle' || !pieces[index])return;
    if(!expanded.open){
      const reader=window.bibliotecaReader,page=pieces[index].page;
      if(reader?.currentPage!==page)reader.jump(page);
      expectedPage=reader.currentPage;
    }
    requestAnimationFrame(()=>{if(pieces[index])paint(visibleSpeechPiece||pieces[index]);});
  }).observe(expanded,{attributes:true,attributeFilter:['open']});
  function verifyPosition() {
    const reader=window.bibliotecaReader;
    if (reader?.pages!==pageModel || reader?.currentPage!==expectedPage) {
      reset('Posição alterada. Inicia a leitura para continuar nesta página.');
      return false;
    }
    return true;
  }
  function wordSpans(text) {
    return Array.from(text.matchAll(/[\p{L}\p{M}\p{N}]+/gu),m=>({from:m.index,to:m.index+m[0].length}));
  }

  function setPickStart(value){
    pickingStart=value;
    fromHere.setAttribute('aria-pressed',String(value));
    panel.classList.toggle('pi-pick-start',value);
    document.body.classList.toggle('pi-pick-audio-word',value);
    if(value)status.textContent='Toca ou clica na palavra onde queres começar a ouvir.';
    else if(status.textContent.startsWith('Toca ou clica'))status.textContent='';
  }
  fromHere.addEventListener('click',()=>{
    if(!window.bibliotecaReader?.pages)return;
    const pick=!pickingStart;
    if(pick){
      setSettings(false);setTools(false);
      if(markPanel && !markPanel.hidden)markPanel.querySelector('#pi-marca-sair')?.click();
    }
    setPickStart(pick);
  });
  window.addEventListener('keydown',event=>{
    if(event.key==='Escape' && pickingStart){
      event.preventDefault();event.stopImmediatePropagation();setPickStart(false);fromHere.focus({preventScroll:true});
    }
  },true);
  function clickedWord(event){
    const block=event.target.closest?.('#book .page-prose [data-source-paragraph],#text-content [data-source-paragraph]');
    if(!block || event.target.closest?.('a,button,input,select,textarea'))return null;
    const point=document.caretPositionFromPoint?.(event.clientX,event.clientY);
    const fallback=point ? null : document.caretRangeFromPoint?.(event.clientX,event.clientY);
    let node=point?.offsetNode || fallback?.startContainer;
    let offset=point?.offset ?? fallback?.startOffset;
    if(!node || !block.contains(node) || node.nodeType!==3 || !Number.isInteger(offset))return null;
    const {source,spans}=textMap(block), span=spans.find(s=>s.node===node);
    if(!span)return null;
    const caret=span.lo+offset;
    const word=wordSpans(source).find(w=>w.from<=caret && w.to>caret) || wordSpans(source).find(w=>w.to===caret);
    if(!word)return null;
    const paragraph=block.dataset.sourceParagraph, reader=window.bibliotecaReader;
    if(!reader?.pages)return null;
    if(!block.closest('#text-content')){
      const page=block.closest('.story-page');
      const p=Number(page?.querySelector('.folio')?.textContent)-1;
      const slot=page?blocks(page).indexOf(block):-1;
      return Number.isInteger(p)&&p>=0&&slot>=0 ? {page:p,slot,offset:word.from} : null;
    }
    let left=word.from;
    for(let page=0;page<reader.pages.length;page++){
      if(!reader.pages.locations?.[page]?.some(f=>String(f.paragraph)===paragraph))continue;
      for(const [slot,fragment] of blocks(reader.pages[page]).entries()){
        if(fragment.dataset.sourceParagraph!==paragraph)continue;
        const length=textMap(fragment).source.length;
        if(left<length)return {page,slot,offset:left};
        left-=length;
      }
    }
    return null;
  }
  function samePiece(a,b){
    return !!a && !!b && a.page===b.page && a.block===b.block && a.start===b.start && a.end===b.end;
  }
  window.addEventListener('click',event=>{
    if(!pickingStart || event.defaultPrevented || event.button!==0 || hasReadingSelection())return;
    const target=clickedWord(event);
    if(!target)return;
    const reader=window.bibliotecaReader, next=openingParts(target.page);
    const at=next.findIndex(p=>p.page===target.page&&p.block===target.slot&&p.start<=target.offset&&target.offset<p.end);
    if(at<0)return;
    event.preventDefault();event.stopImmediatePropagation();
    setPickStart(false);loadVoices();
    const voice=selectedVoice();
    if(!voice){status.textContent='Não encontrei uma voz para o idioma desta edição neste navegador.';return;}
    invalidate();finishedBook=false;
    pieces=next;index=at;pageModel=reader.pages;
    entryPoint={piece:pieces[at],offset:target.offset};
    show('playing','Leitura em curso · '+voice.name);
    play(voice);
    if(state==='playing')watcher=window.setInterval(verifyPosition,120);
  },{capture:true,passive:false});
  function play(voice) {
    if (index>=pieces.length) {finishedBook=true;reset('Fim da leitura.');return;}
    const current=pieces[index], reader=window.bibliotecaReader;
    let piece=current;
    if(entryPoint && samePiece(entryPoint.piece,current)){
      const trim=Math.max(0,entryPoint.offset-current.start);
      if(trim){
        const rawText=current.rawText.slice(trim),text=rawText.replace(/\s+/gu,' ').trim();
        if(text)piece={...current,rawText,text,start:current.start+trim,absoluteStart:current.absoluteStart+trim};
      }
    }else entryPoint=null;
    visibleSpeechPiece=piece;
    updateNavigation();
    if(reader.pages!==pageModel) {reset('O tamanho da letra mudou. Inicia a leitura para continuar nesta página.');return;}
    if(!expanded?.open && !hasReadingSelection() && reader.currentPage!==piece.page) reader.jump(piece.page);
    expectedPage=reader.currentPage;
    const seq=++generation;
    speechStarted=false;spokenChar=0;spokenWord=null;
    const spokenSpans=wordSpans(piece.text), sourceSpans=wordSpans(piece.rawText);
    const u=new SpeechSynthesisUtterance(piece.text);
    u.voice=voice;u.lang=voice.lang;u.rate=rates[rateIndex];
    active=u;
    u.onstart=() => {if (seq===generation) {speechStarted=true;clearTimeout(timer); paint(piece);}};
    u.onboundary=event=>{
      if(seq!==generation || state!=='playing' || event.name!=='word' ||
        !Number.isInteger(event.charIndex) || event.charIndex<0) return;
      const at=event.charIndex;
      const i=spokenSpans.findIndex(span=>span.to>at);
      if(i<0 || !sourceSpans[i] || (spokenWord?.piece===piece && spokenWord.i>=i))return;
      // The spoken string collapses spaces and line breaks. Paint the matching token in the untouched source.
      if(at<spokenSpans[i].from && !/^\s*$/u.test(piece.text.slice(at,spokenSpans[i].from)))return;
      spokenChar=at;
      spokenWord={piece,i,...sourceSpans[i]};
      paint(piece);
    };
    u.onend=() => {
      if(seq!==generation || state!=='playing' || !verifyPosition())return;
      clearTimeout(timer);active=null; refreshWindow(1); index++;
      play(selectedVoice() || voice);
    };
    u.onerror=() => {
      if(seq===generation) reset('A voz não conseguiu ler. Experimenta outra voz ou abre a página diretamente no navegador.');
    };
    timer=setTimeout(() => {
      if(seq===generation)reset('A voz não arrancou. Abre o leitor diretamente no navegador ou experimenta outra voz.');
    },8500);
    try {if(synth.paused)synth.resume?.();synth.speak(u);} catch {reset('Não foi possível iniciar a voz neste navegador.');}
  }
  start.disabled=false;
  start.addEventListener('click',() => {
    if(pickingStart)setPickStart(false);
    if (state==='playing') {pause();return;}
    if (state==='paused' && verifyPosition() && active && canResume) {
      if(synth.paused && synth.speaking){
        try{
          show('playing',`Leitura em curso · ${active.voice?.name || 'voz selecionada'}`);
          synth.resume();canResume=false;watcher=window.setInterval(verifyPosition,120);return;
        }catch{}
      }
      invalidate();state='paused';
    }
    const locale = editionLocale();
    const language = supported.get(baseLanguage(locale));
    if (!language) {
      status.textContent = window.bibliotecaReader
        ? 'A leitura em voz alta ainda não está disponível na língua desta edição.'
        : 'O leitor ainda está a abrir. Experimenta daqui a um instante.';
      return;
    }
    loadVoices();
    const voice = selectedVoice();
    if (!voice) {status.textContent=`Não encontrei uma voz em ${language} neste navegador. Ativa uma voz nessa língua nas definições do dispositivo e volta a tentar.`;return;}
    if (state==='idle') {
      finishedBook=false;
      pieces=openingParts(window.bibliotecaReader?.currentPage ?? 0); index=pieces.findIndex(piece=>piece.page>=window.bibliotecaReader?.currentPage); pageModel=window.bibliotecaReader?.pages;
      if (index<0) {
        status.textContent=window.bibliotecaReader ? 'Estás na contracapa. Volta a uma página do texto para retomar a leitura.' : 'O leitor ainda está a abrir. Experimenta daqui a um instante.';
        return;
      }
    }
    show('playing',`Leitura em curso · ${voice.name}`);
    play(voice);
    if(state==='playing') watcher=window.setInterval(verifyPosition,120);
  });
  prev.addEventListener('click',()=>seek(-1));
  nextSentence.addEventListener('click',()=>seek(1));
  quickPause.addEventListener('click',()=> {if(state!=='idle') start.click();});
  stop.addEventListener('click', () => {start.focus();reset('Leitura parada.');});
  window.addEventListener('pagehide', () => reset('Leitura parada.'));
  document.addEventListener('visibilitychange',() => {
    if (document.hidden && state==='playing') {pause('Leitura em pausa. Toca em «Retomar leitura» para continuar.');}
  });
  window.addEventListener('resize',()=>requestAnimationFrame(()=>{
    if (state!=='idle' && pieces[index] && verifyPosition()) paint(visibleSpeechPiece||pieces[index]);
  }));
  synth.addEventListener?.('voiceschanged',() => {if(state!=='playing')loadVoices();});
  loadVoices();
})();

(() => {
  'use strict';
  const panel=document.querySelector('#pi-sublinhar'), toggle=document.querySelector('#pi-sublinhar-toggle');
  if (!panel || !toggle) return;
  const bookId=document.documentElement.dataset.book;
  if(!bookId || !/^[a-z0-9][a-z0-9-]*$/.test(bookId))return;
  const copyFilename=bookId==='a-cartomante'?'A-Cartomante-realces.json':bookId+'-realces.json';
  const storageKey='biblioteca-universal:sublinhados:'+bookId+(document.documentElement.dataset.piTranslation==='pt'?':pt':'')+':v1';
  const stage=document.querySelector('#book-stage');
  const expanded=document.querySelector('#text-dialog'), article=expanded?.querySelector('#text-content');
  const expandedToggle=document.querySelector('#pi-text-realces');
  const quickMark=document.createElement('button');
  quickMark.id='pi-realce-rapido';quickMark.type='button';quickMark.className='button small';
  quickMark.textContent='Realçar seleção';quickMark.hidden=true;
  const quickStatus=document.createElement('span');quickStatus.className='sr-only';quickStatus.setAttribute('role','status');
  const quickHome=document.createElement('span');quickHome.className='pi-realce-rapido-origem';
  const playerLower=document.querySelector('.pi-player-lower');
  if(playerLower)playerLower.before(quickHome);else toggle.after(quickHome);
  const quickActions=document.createElement('span');quickActions.className='pi-realce-acoes-player';quickActions.setAttribute('role','group');quickActions.setAttribute('aria-label','Ações dos realces');
  quickActions.append(quickMark);
  quickHome.append(quickActions,quickStatus);
  if(expanded)new MutationObserver(()=>{
    choice=null;updateButtons();
  }).observe(expanded,{attributes:true,attributeFilter:['open']});

  const status=panel.querySelector('[role=status]');
  const saveButton=panel.querySelector('#pi-marca-guardar'), removeButton=panel.querySelector('#pi-marca-remover'), undoButton=panel.querySelector('#pi-marca-desfazer');
  const touch=panel.querySelector('#pi-marca-toques');
  const backupBox=document.querySelector('#pi-copia-painel');
  const backupToggle=document.querySelector('#pi-copia-toggle');
  const backupClose=document.querySelector('#pi-copia-fechar');
  const backupStatus=document.querySelector('#pi-copia-estado');
  const copyTextButton=backupBox.querySelector('#pi-marca-copiar-texto');
  const copyTextArea=backupBox.querySelector('#pi-marca-texto-copia');
  const exportButton=backupBox.querySelector('#pi-marca-exportar');
  const importButton=backupBox.querySelector('#pi-marca-importar');
  const fileInput=backupBox.querySelector('#pi-marca-ficheiro');
  const backupFormat='biblioteca-universal/realces', backupVersion=1;
  const maxBytes=2*1024*1024, maxMarks=20000;
  let editionKey=null;
  const colors=['amarelo','verde','azul','rosa'];
  const help='Seleciona o texto e escolhe uma cor. Para virar a página, usa as setas.';
  let active=false, loaded=false, choice=null, marks=[], undo=null, frame=0, modelRef, layout, byTouch=false, touchAnchor=null;
  const colorKey='biblioteca-universal:cor-realce:v1';
  try {
    const color=localStorage.getItem(colorKey);
    if(colors.includes(color)) panel.querySelector(`input[value="${color}"]`).checked=true;
  }catch{}
  panel.querySelector('.pi-marca-cores').addEventListener('change',()=>{
    try{localStorage.setItem(colorKey,panel.querySelector('input:checked').value);}catch{}
  });
  expandedToggle?.addEventListener('click',()=>toggle.click());
  toggle.hidden=false;
  if (!window.CSS?.highlights || typeof window.Highlight!=='function') {
    toggle.addEventListener('click',()=>{
      panel.hidden=!panel.hidden;
      for(const b of [toggle,expandedToggle])b?.setAttribute('aria-pressed',String(!panel.hidden));
      status.textContent='Este navegador não disponibiliza realces neste leitor.';
      panel.querySelector('.pi-marca-acoes').hidden=true;
      touch.style.display='none';
      panel.querySelector('.pi-marca-cores').hidden=true;
    });
    panel.querySelector('#pi-marca-sair').addEventListener('click',()=> {panel.hidden=true;for(const b of [toggle,expandedToggle])b?.setAttribute('aria-pressed','false');(expanded?.open?expandedToggle:toggle)?.focus();});
    return;
  }
  // Keep the colour chooser separate; selection actions live alongside the player.
  saveButton.hidden=true;
  removeButton.hidden=true;undoButton.hidden=true;touch.hidden=true;
  quickActions.append(removeButton,touch,undoButton);
  status.classList.add('pi-realce-estado-player');status.hidden=true;quickHome.append(status);
  function mapPages() {
    const reader=window.bibliotecaReader;
    if(!reader?.pages) return null;
    if (modelRef===reader.pages) return layout;
    modelRef=reader.pages;
    const offsets=new Map(), fragments=new Map(), byParagraph=new Map();
    reader.pages.forEach((page,pageno)=>page.querySelectorAll('.page-prose [data-source-paragraph]').forEach((block,slot)=>{
      const p=Number(block.dataset.sourceParagraph), from=offsets.get(p)||0, to=from+block.textContent.length;
      const entry={p,from,to,pageno,slot};
      fragments.set(pageno+':'+slot,entry); offsets.set(p,to);
      const group=byParagraph.get(p)||[];group.push(entry);byParagraph.set(p,group);
    }));
    return layout={offsets,fragments,byParagraph};
  }
  function fragmentFor(block) {
    const page=block?.closest('.story-page');
    const pageNum=Number(page?.querySelector('.folio')?.textContent)-1;
    const slot=Array.from(page?.querySelectorAll('.page-prose [data-source-paragraph]')||[]).indexOf(block);
    return mapPages()?.fragments.get(pageNum+':'+slot);
  }
  function getPoint(node,offset) {
    const el=node.nodeType===Node.ELEMENT_NODE?node:node.parentElement;
    const block=el?.closest('#book .page-prose [data-source-paragraph],#text-content [data-source-paragraph]');
    const inText=Boolean(block?.closest('#text-content'));
    if(!block || inText!==Boolean(expanded?.open))return null;
    const frag=inText?{p:Number(block.dataset.sourceParagraph),from:0}:fragmentFor(block);
    if(!frag) return null;
    const r=document.createRange();r.setStart(block,0);r.setEnd(node,offset);
    return {p:frag.p,pos:frag.from+r.toString().length};
  }
  function readSelection() {
    const selection=window.getSelection();
    if(touchAnchor)return;
    if(!selection || selection.isCollapsed || !selection.rangeCount){
      // A focused quick action must retain the user's most recent selection.
      if(!quickHome.contains(document.activeElement) && !panel.contains(document.activeElement)){choice=null;updateButtons();}
      return;
    }
    const range=selection.getRangeAt(0);
    const a=getPoint(range.startContainer,range.startOffset), b=getPoint(range.endContainer,range.endOffset);
    if(!a || !b || a.p>b.p || (a.p===b.p && a.pos>=b.pos) || !selection.toString().trim()) {choice=null;updateButtons();return;}
    const source=mapPages(), spans=[];
    for(let p=a.p;p<=b.p;p++) {
      const total=source.offsets.get(p)||0,from=p===a.p?a.pos:0,to=p===b.p?b.pos:total;
      if(to>from)spans.push({p,a:from,b:to});
    }
    choice=spans.length?spans:null;updateButtons();
  }
  function rangeOf(block,lo,hi) {
    const walk=document.createTreeWalker(block,NodeFilter.SHOW_TEXT);
    let at=0, first=null,last=null;
    for(let n=walk.nextNode();n;n=walk.nextNode()) {
      if(!first && lo<at+n.length)first=[n,lo-at];
      if(hi<=at+n.length){last=[n,hi-at];break;}
      at+=n.length;
    }
    if(!first||!last)return null;
    const r=document.createRange();r.setStart(...first);r.setEnd(...last);return r;
  }
  let lastStored;
  function readStoredMarks() {
    if(!window.bibliotecaReader?.pages)return;
    try{
      const data=localStorage.getItem(storageKey);
      if(loaded && data===lastStored)return;
      const raw=JSON.parse(data||'[]');
      if(!Array.isArray(raw))return;
      const model=mapPages();
      marks=raw.filter(x=>x&&colors.includes(x.c)&&[x.p,x.a,x.b].every(Number.isInteger)&&x.a>=0&&x.a<x.b&&x.b<=model.offsets.get(x.p));
      if(loaded)undo=null;
      lastStored=data;loaded=true;
    } catch { status.textContent='Não consegui recuperar os realces guardados.'; }
  }
  function syncStoredMarks(){readStoredMarks();repaint();}
  window.addEventListener('storage',e=>{if(e.key===storageKey || e.key===null)syncStoredMarks();});
  window.addEventListener('pageshow',syncStoredMarks);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncStoredMarks();});
  function repaint() {
    if(frame)cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      frame=0;
      if(!window.bibliotecaReader?.pages)return;
      if(!loaded)readStoredMarks();
      const reader=window.bibliotecaReader;
      const mobile=matchMedia('(pointer:coarse)').matches || matchMedia('(max-width:669px)').matches;
      const showingCover=reader.pages[reader.currentPage]?.classList.contains('cover-page');
      if(mobile && showingCover && !expanded?.open){
        for(const c of colors)CSS.highlights.delete('pi-marca-'+c);
        updateButtons();
        return;
      }
      const highlights=Object.fromEntries(colors.map(c=>[c,new Highlight()]));
      if(marks.length){
        const model=mapPages(), nodesByPage=new Map(), blocksByNode=new WeakMap();
        for(const leaf of document.querySelectorAll('#book .story-page .folio')){
          const page=Number(leaf.textContent)-1;
          const nodes=nodesByPage.get(page)||[];
          nodes.push(leaf.closest('.story-page'));nodesByPage.set(page,nodes);
        }
        const textBlocks=new Map(Array.from(article?.querySelectorAll('[data-source-paragraph]')||[],b=>[Number(b.dataset.sourceParagraph),b]));
        for(const m of marks){
          const block=textBlocks.get(m.p);
          if(block){const range=rangeOf(block,m.a,m.b);if(range)highlights[m.c].add(range);}
        }
        for(const m of marks)for(const f of model.byParagraph.get(m.p)||[]){
          if(m.b<=f.from||m.a>=f.to)continue;
          for(const node of nodesByPage.get(f.pageno)||[]){
            let blocks=blocksByNode.get(node);
            if(!blocks){blocks=node.querySelectorAll('.page-prose [data-source-paragraph]');blocksByNode.set(node,blocks);}
            const block=blocks[f.slot];
            if(!block)continue;
            const range=rangeOf(block,Math.max(m.a,f.from)-f.from,Math.min(m.b,f.to)-f.from);
            if(range)highlights[m.c].add(range);
          }
        }
      }
      for(const c of colors)CSS.highlights.set('pi-marca-'+c,highlights[c]);
      updateButtons();
    });
  }
  function updateButtons() {
    quickMark.hidden=!choice;
    removeButton.hidden=!choice;
    saveButton.setAttribute('aria-disabled',String(!choice));
    removeButton.setAttribute('aria-disabled',String(!choice || !marks.some(m=>choice.some(s=>s.p===m.p&&s.a<m.b&&s.b>m.a))));
    touch.hidden=!active;
    undoButton.hidden=!active || !undo;
    undoButton.setAttribute('aria-disabled',String(!undo));
    status.hidden=!active;
  }
  function clearSelection() {choice=null;window.getSelection()?.removeAllRanges();updateButtons();}
  function persist(message, feedback=status) {
    let saved=true;
    try {const data=JSON.stringify(marks);localStorage.setItem(storageKey,data);lastStored=data;} catch {saved=false;}
    feedback.textContent=saved?message:'O navegador não conseguiu guardar. As alterações só ficam nesta sessão.';
    if(feedback===status || feedback===quickStatus)clearSelection();
    repaint();
  }
  function change(add,quick=false) {
    if(!quick)readSelection();
    if(!choice || (!add&&removeButton.getAttribute('aria-disabled')==='true'))return;
    undo=marks;
    const color=panel.querySelector('input:checked')?.value;
    const result=[];
    for(const mark of marks) {
      let left=[mark];
      for(const span of choice) if(span.p===mark.p) left=left.flatMap(m=>{
        if(span.b<=m.a || span.a>=m.b)return [m];
        return [span.a>m.a&&{...m,b:span.a},span.b<m.b&&{...m,a:span.b}].filter(Boolean);
      });
      result.push(...left);
    }
    if(add) result.push(...choice.map(s=>({...s,c:color})));
    const compact=[];
    result.sort((a,b)=>a.p-b.p||a.a-b.a).forEach(m=>{
      const prev=compact.at(-1);
      if(prev&&prev.p===m.p&&prev.b===m.a&&prev.c===m.c)prev.b=m.b;
      else compact.push({...m});
    });
    marks=compact;
    persist(add?'Realce guardado neste navegador.':'Realce removido da seleção.',quick?quickStatus:status);
  }
  function editionId() {
    if (editionKey) return editionKey;
    const book=window.bibliotecaReader?.book;
    if (book?.id!==bookId || !Array.isArray(book.paragraphs)) return null;
    // Fingerprint the actual edition, not the current screen or pagination.
    const bytes=new TextEncoder().encode(JSON.stringify([book.language,book.paragraphs]));
    let hash=0xcbf29ce484222325n;
    for(const byte of bytes) hash=BigInt.asUintN(64,(hash^BigInt(byte))*0x100000001b3n);
    return editionKey='fnv1a64:'+hash.toString(16).padStart(16,'0');
  }
  function extractPassages(source, entries) {
    const merged=[];
    for (const {p,a,b} of [...entries].sort((x,y)=>x.p-y.p||x.a-y.a)) {
      const previous=merged.at(-1);
      if(previous?.p===p && a<=previous.b) previous.b=Math.max(previous.b,b);
      else merged.push({p,a,b});
    }
    return merged.map(({p,a,b})=>{
      const block=source.get(p);
      if(!block || b>block.textContent.length)return '';
      let offset=0,result='';
      const nodes=document.createTreeWalker(block,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
      for(let node=nodes.nextNode();node&&offset<b;node=nodes.nextNode()){
        if(node.nodeType===Node.TEXT_NODE){
          const value=node.data;
          if(offset+value.length>a)result+=value.slice(Math.max(0,a-offset),b-offset);
          offset+=value.length;
        }else if(node.tagName==='BR' && a<offset)result+='\n';
      }
      return result.trim();
    }).filter(Boolean).join('\n\n');
  }
  function highlightsWordDocument(passages) {
    const encoder=new TextEncoder();
    const xml=(value)=>(value.toWellFormed?.() ?? value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const paragraphs=passages.split('\n\n').map(p=>'<w:p><w:pPr><w:spacing w:after="180"/></w:pPr><w:r>'+p.split('\n').map(s=>'<w:t xml:space="preserve">'+xml(s)+'</w:t>').join('<w:br/>')+'</w:r></w:p>').join('');
    const files=[
      ['[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
      ['_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+paragraphs+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>']
    ];
    const locals=[],central=[];let offset=0,centralSize=0;
    for(const [name,value] of files){
      const filename=encoder.encode(name),data=encoder.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+value);
      let crc=0xffffffff;
      for(const byte of data){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
      crc=(crc^0xffffffff)>>>0;
      const local=new Uint8Array(30+filename.length), l=new DataView(local.buffer);
      l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(12,33,true);l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,filename.length,true);local.set(filename,30);
      const entry=new Uint8Array(46+filename.length), e=new DataView(entry.buffer);
      e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(14,33,true);e.setUint32(16,crc,true);e.setUint32(20,data.length,true);e.setUint32(24,data.length,true);e.setUint16(28,filename.length,true);e.setUint32(42,offset,true);entry.set(filename,46);
      locals.push(local,data);central.push(entry);offset+=local.length+data.length;centralSize+=entry.length;
    }
    const end=new Uint8Array(22), d=new DataView(end.buffer);
    d.setUint32(0,0x06054b50,true);d.setUint16(8,files.length,true);d.setUint16(10,files.length,true);d.setUint32(12,centralSize,true);d.setUint32(16,offset,true);
    return new Blob([...locals,...central,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  }
  function exportHighlightWord() {
    readStoredMarks();
    copyTextArea.hidden=true;copyTextArea.value='';
    if(!loaded){backupStatus.textContent='O livro ainda está a abrir. Tenta novamente daqui a instantes.';return;}
    const source=new Map(Array.from(article?.querySelectorAll('[data-source-paragraph]')||[],block=>[Number(block.dataset.sourceParagraph),block]));
    if(!source.size){backupStatus.textContent='O texto do livro ainda está a abrir.';return;}
    const passages=extractPassages(source,marks);
    if(!passages){backupStatus.textContent='Ainda não há passagens realçadas para exportar.';return;}
    const filename=copyFilename.replace(/\.json$/i,'')+'.docx';
    let objectURL='';
    try{
      objectURL=URL.createObjectURL(highlightsWordDocument(passages));
      const link=document.createElement('a');
      link.href=objectURL;link.download=filename;
      document.body.append(link);link.click();link.remove();
      backupStatus.textContent='Transferência pedida. Procura «'+filename+'» nos ficheiros descarregados.';
    }catch{
      copyTextArea.value=passages;copyTextArea.hidden=false;
      copyTextArea.focus();copyTextArea.select();
      backupStatus.textContent='Não consegui descarregar o ficheiro Word. Podes copiar as passagens selecionadas.';
    }finally{if(objectURL) window.setTimeout(()=>URL.revokeObjectURL(objectURL),10000);}
  }
  function exportMarks() {
    const edition=editionId();
    if(!edition || !loaded){backupStatus.textContent='O livro ainda está a abrir. Tenta novamente daqui a instantes.';return;}
    if(!marks.length){backupStatus.textContent='Ainda não há realces para exportar.';return;}
    const clean=marks.map(({p,a,b,c})=>({p,a,b,c}));
    const data=JSON.stringify({format:backupFormat,version:backupVersion,book:bookId,edition,marks:clean});
    let objectURL='';
    try {
      objectURL=URL.createObjectURL(new Blob([data],{type:'application/json'}));
      const link=document.createElement('a');
      link.href=objectURL;link.download=copyFilename;
      document.body.append(link);link.click();link.remove();
      backupStatus.textContent='Transferência pedida. Procura «'+copyFilename+'» nos ficheiros descarregados.';
    } catch { backupStatus.textContent='Não consegui descarregar a cópia neste navegador.'; }
    finally { if(objectURL) window.setTimeout(()=>URL.revokeObjectURL(objectURL),10000); }
  }
  function mergeMarks(incoming) {
    // When positions overlap, keep every locally saved colour and fill only gaps.
    const byParagraph=new Map(), incomingByParagraph=new Map();
    for(const mark of marks) {
      const row=byParagraph.get(mark.p)||[];
      row.push(mark);byParagraph.set(mark.p,row);
    }
    for(const mark of incoming) {
      const row=incomingByParagraph.get(mark.p)||[];
      row.push(mark);incomingByParagraph.set(mark.p,row);
    }
    const gaps=[];
    for(const [p,source] of incomingByParagraph) {
      const existing=(byParagraph.get(p)||[]).sort((a,b)=>a.a-b.a);
      let i=0;
      for(const m of source) {
        while(i<existing.length && existing[i].b<=m.a)i++;
        let at=m.a;
        for(let j=i;j<existing.length&&existing[j].a<m.b&&at<m.b;j++) {
          const prior=existing[j];
          if(prior.a>at)gaps.push({p,a:at,b:prior.a,c:m.c});
          at=Math.max(at,prior.b);
        }
        if(at<m.b)gaps.push({p,a:at,b:m.b,c:m.c});
      }
    }
    if(!gaps.length)return null;
    const combined=[...marks,...gaps].sort((a,b)=>a.p-b.p||a.a-b.a), compact=[];
    for(const mark of combined) {
      const prev=compact.at(-1);
      if(prev&&prev.p===mark.p&&prev.b===mark.a&&prev.c===mark.c)prev.b=mark.b;
      else compact.push({...mark});
    }
    return compact;
  }
  async function importMarks(file) {
    if(!file || backupBox.hidden)return;
    const version=editionId(), model=mapPages();
    if(!version || !model || !loaded){backupStatus.textContent='O livro ainda está a abrir. Tenta novamente daqui a instantes.';return;}
    if(file.size>maxBytes){backupStatus.textContent='O ficheiro é demasiado grande. Nada foi alterado.';return;}
    importButton.disabled=true;
    try {
      let data;
      try{data=JSON.parse(await file.text());}catch{backupStatus.textContent='Não consegui ler esta cópia. Escolhe o ficheiro JSON exportado pelo leitor.';return;}
      if(data?.format!==backupFormat || data.version!==backupVersion){backupStatus.textContent='Este ficheiro não é uma cópia de realces compatível. Nada foi alterado.';return;}
      if(data.book!==bookId || data.edition!==version){backupStatus.textContent='Esta cópia é de outro livro ou de outra edição. Nada foi alterado.';return;}
      const validMark=x=>x&&colors.includes(x.c)&&[x.p,x.a,x.b].every(Number.isInteger)&&x.a>=0&&x.a<x.b&&x.b<=model.offsets.get(x.p);
      if(!Array.isArray(data.marks) || data.marks.length>maxMarks || !data.marks.every(validMark)){backupStatus.textContent='A cópia tem posições inválidas. Nada foi alterado.';return;}
      const incoming=data.marks.map(({p,a,b,c})=>({p,a,b,c})).sort((a,b)=>a.p-b.p||a.a-b.a);
      if(incoming.some((m,i)=>i>0&&incoming[i-1].p===m.p&&incoming[i-1].b>m.a)){backupStatus.textContent='A cópia tem realces sobrepostos inválidos. Nada foi alterado.';return;}
      if(backupBox.hidden)return;
      const combined=mergeMarks(incoming);
      if(!combined){backupStatus.textContent='Não há realces novos nesta cópia. Os teus ficaram como estavam.';return;}
      if(combined.length>maxMarks){backupStatus.textContent='O conjunto seria demasiado grande. Nada foi alterado.';return;}
      undo=marks;marks=combined;
      persist('Cópia importada. Os teus realces anteriores foram mantidos.',backupStatus);
    } finally {importButton.disabled=false;}
  }
  function openBackup() {
    if(active)close(false);
    if(document.querySelector('#pi-voz-toggle')?.getAttribute('aria-expanded')==='true')document.querySelector('#pi-voz-fechar').click();
    backupBox.hidden=false;
    backupToggle.setAttribute('aria-expanded','true');
    backupClose.focus({preventScroll:true});
  }
  function closeBackup(restoreFocus=true) {
    if(backupBox.hidden)return;
    backupBox.hidden=true;
    copyTextArea.hidden=true;copyTextArea.value='';
    backupStatus.textContent='';
    backupToggle.setAttribute('aria-expanded','false');
    if(restoreFocus)backupToggle.focus({preventScroll:true});
  }
  backupToggle.hidden=false;
  backupToggle.addEventListener('click',()=>backupBox.hidden?openBackup():closeBackup());
  backupClose.addEventListener('click',()=>closeBackup());
  document.querySelector('#pi-voz-toggle')?.addEventListener('click',()=>closeBackup(false));
  function open() {
    closeBackup(false);
    if(document.querySelector('#pi-voz-toggle')?.getAttribute('aria-expanded')==='true')document.querySelector('#pi-voz-fechar')?.click();
    active=true;panel.hidden=false;for(const b of [toggle,expandedToggle])b?.setAttribute('aria-pressed','true');
    status.textContent=help;updateButtons();
    panel.querySelector('#pi-marca-sair').focus({preventScroll:true});
  }
  function close(restoreFocus=true) {
    byTouch=false;touchAnchor=null;touch.setAttribute('aria-pressed','false');
    active=false;panel.hidden=true;for(const b of [toggle,expandedToggle])b?.setAttribute('aria-pressed','false');
    updateButtons();
    if(restoreFocus){
      const inPlayer=document.querySelector('#pi-player-actions button[aria-label="Realces"]');
      const toolsButton=document.querySelector('.pi-player-tools');
      const focus=inPlayer?.getClientRects().length?inPlayer:toolsButton?.getClientRects().length?toolsButton:(expanded?.open?expandedToggle:toggle);
      focus?.focus({preventScroll:true});
    }
  }
  function touchWord(event) {
    const modern=document.caretPositionFromPoint?.(event.clientX,event.clientY);
    const legacy=modern?null:document.caretRangeFromPoint?.(event.clientX,event.clientY);
    const node=modern?.offsetNode || legacy?.startContainer;
    const pos=modern?.offset ?? legacy?.startOffset;
    if (node?.nodeType!==Node.TEXT_NODE || !node.parentElement.closest('#book .page-prose [data-source-paragraph],#text-content [data-source-paragraph]'))return null;
    const found=Array.from(node.data.matchAll(/\S+/gu)).find(word=>word.index<=pos&&pos<=word.index+word[0].length);
    if(!found)return null;
    const r=document.createRange(); r.setStart(node,found.index);r.setEnd(node,found.index+found[0].length);return r;
  }
  function selectByTouch(event) {
    const word=touchWord(event);
    if(!word)return;
    const selection=window.getSelection();
    if(!touchAnchor || !touchAnchor.startContainer.isConnected){
      touchAnchor=word;
      selection.removeAllRanges();selection.addRange(word);
      choice=null;updateButtons();
      status.textContent='Agora toca na última palavra da passagem.';
      return;
    }
    const a=touchAnchor.compareBoundaryPoints(Range.START_TO_START,word)<=0?touchAnchor:word;
    const b=a===touchAnchor?word:touchAnchor;
    const range=document.createRange();range.setStart(a.startContainer,a.startOffset);range.setEnd(b.endContainer,b.endOffset);
    touchAnchor=null;
    selection.removeAllRanges();selection.addRange(range);
    readSelection();
    status.textContent=choice?'Escolhe a cor e toca em «Realçar seleção».':help;
  }
  toggle.addEventListener('click',()=>active?close():open());
  touch.addEventListener('click',()=>{
    byTouch=!byTouch;touchAnchor=null;clearSelection();touch.setAttribute('aria-pressed',String(byTouch));
    status.textContent=byTouch?'Toca na primeira palavra da passagem.':help;
  });
  panel.querySelector('#pi-marca-sair').addEventListener('click',close);
  copyTextButton.addEventListener('click',exportHighlightWord);
  exportButton.addEventListener('click',exportMarks);
  importButton.addEventListener('click',()=>fileInput.click());
  fileInput.addEventListener('change',()=>{
    const file=fileInput.files?.[0];fileInput.value='';
    if(file)importMarks(file).catch(()=>{backupStatus.textContent='Não consegui importar a cópia. Nada foi alterado.';});
  });
  saveButton.addEventListener('click',()=>change(true));
  quickMark.addEventListener('pointerdown',event=>event.preventDefault());
  quickMark.addEventListener('click',()=>change(true,true));
  removeButton.addEventListener('pointerdown',event=>event.preventDefault());
  removeButton.addEventListener('click',()=>change(false,true));
  undoButton.addEventListener('click',()=>{if(undo){marks=undo;undo=null;persist('Última alteração desfeita.');}});
  document.addEventListener('selectionchange',readSelection);
  // Suppress PageFlip’s gesture handlers without cancelling native text selection.
  for(const name of ['pointerdown','pointermove','pointerup','mousedown','mousemove','mouseup','touchstart','touchmove','touchend','click','dblclick','dragstart']){
    window.addEventListener(name,event=>{
      const prose=event.target.closest?.('#book .page-prose,#text-content [data-source-paragraph]');
      if(!prose)return;
      if(name==='click'&&active&&byTouch){event.preventDefault();selectByTouch(event);}
      // Let links engage their normal click handlers, but keep PageFlip from
      // consuming the gestures used to select text in the printed view.
      if(prose.closest('#book') && (name!=='click' || !event.target.closest('a')) || active&&byTouch) event.stopPropagation();
    },{capture:true,passive:false});
  }
  panel.addEventListener('mousedown',event=>{if(event.target.closest('button:not(#pi-marca-sair)'))event.preventDefault();});
  window.addEventListener('keydown',event=>{
    if(!active){
      if(!backupBox.hidden&&event.key==='Escape'){event.preventDefault();event.stopPropagation();closeBackup();}
      if(backupBox.contains(event.target)&&/^Arrow/.test(event.key))event.stopPropagation();
      return;
    }
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}
    if((event.shiftKey || stage.contains(event.target) || panel.contains(event.target)) && /^Arrow/.test(event.key))event.stopPropagation();
  },true);
  new MutationObserver(()=>{if(!expanded?.open){touchAnchor=null;clearSelection();if(byTouch)status.textContent='Toca na primeira palavra da passagem.';}repaint();}).observe(document.querySelector('#page-announcement'),{childList:true});
  new MutationObserver(()=>repaint()).observe(stage,{childList:true,subtree:true});
  if(expanded)new MutationObserver(repaint).observe(expanded,{attributes:true,attributeFilter:['open']});
  repaint();
})();

;(() => {
  'use strict';
  const player = document.querySelector('#pi-voz .pi-player-main');
  const gear = document.querySelector('#pi-voz-escolher');
  const surface = document.querySelector('#reader-surface');
  const expanded = document.querySelector('#text-dialog');
  const article = document.querySelector('#text-content');
  if (!player || !gear || !surface || !article || document.querySelector('#pi-pesquisa-toggle')) return;

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const button = el('button', 'pi-pesquisa-toggle');
  button.id = 'pi-pesquisa-toggle';
  button.type = 'button';
  button.title = 'Pesquisar no livro';
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-controls', 'pi-pesquisa-painel');
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';
  const toolbar = el('div', 'pi-pesquisa-controlos');
  gear.before(toolbar);
  toolbar.append(button, gear);

  const panel = el('section', 'pi-pesquisa-painel');
  panel.id = 'pi-pesquisa-painel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'pi-pesquisa-titulo');
  const header = el('div', 'pi-pesquisa-cabecalho');
  const title = el('h2', '', 'Pesquisar no livro');
  title.id = 'pi-pesquisa-titulo';
  const closeButton = el('button', 'pi-pesquisa-fechar', '×');
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Fechar pesquisa');
  header.append(title, closeButton);
  const input = el('input', 'pi-pesquisa-campo');
  input.type = 'search';
  input.placeholder = 'Pesquisar no livro';
  input.setAttribute('aria-labelledby', title.id);
  input.autocomplete = 'off';
  input.spellcheck = false;
  const status = el('p', 'pi-pesquisa-estado');
  status.setAttribute('role', 'status');
  const results = el('div', 'pi-pesquisa-resultados');
  results.setAttribute('aria-label', 'Resultados da pesquisa');
  const more = el('button', 'pi-pesquisa-mais', 'Mostrar mais resultados');
  more.type = 'button';
  more.hidden = true;
  panel.append(header, input, status, results, more);
  document.body.append(panel);

  // Index the same rendered edition that pagination and Texto ampliado use.
  // Keep the text (incl. line breaks), a reversible normalization map, and
  // a separate map rebuilt only when the reader replaces its page array.
  const source = new Map();
  let edition = null, pageArray = null, locations = new Map();
  let matches = [], shown = 0, generation = 0, delay, markTimer, fallback = [];
  const key = 'pi-pesquisa-passagem', batch = 35;
  const plainMap = node => {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let text = '', point;
    const runs = [];
    while ((point = walker.nextNode())) {
      if (point.nodeName === 'BR') text += '\n';
      else if (point.nodeType === Node.TEXT_NODE && point.length) {
        runs.push({ node: point, start: text.length, end: text.length + point.length });
        text += point.data;
      }
    }
    return { text, runs };
  };
  function fold(text, map = false) {
    let value = '';
    const starts = [], ends = [];
    // Associate trailing combining marks with the preceding character, so a
    // searched match also highlights the accent when the source uses NFD.
    for (const found of text.matchAll(/[\s\p{P}\p{S}]+|[^\s\p{P}\p{S}\p{M}]\p{M}*|\p{M}+/gu)) {
      // Punctuation behaves like spacing, not deletion: «sim,senhor»,
      // «sim, senhor» and «sim senhor» match; «simsenhor» does not.
      // Same for in-word punctuation: «d’água» matches «d água».
      const separator = /^[\s\p{P}\p{S}]/u.test(found[0]);
      const part = separator ? ' ' :
        found[0].normalize('NFD').toLowerCase().replace(/\p{M}/gu, '');
      if (separator && value.endsWith(' ')) {
        if (map) ends[ends.length - 1] = found.index + found[0].length;
        continue;
      }
      value += part;
      if (map) for (let i = 0; i < part.length; i++) {
        starts.push(found.index);
        ends.push(found.index + found[0].length);
      }
    }
    return { value, starts, ends };
  }
  function editionSource(reader) {
    if (edition !== reader.book) {
      edition = reader.book;
      source.clear();
      pageArray = null;
      for (const block of article.querySelectorAll(':scope > [data-source-paragraph]')) {
        const index = Number(block.dataset.sourceParagraph);
        source.set(index, { block, text: plainMap(block).text });
      }
    }
  }
  function pagination(reader) {
    if (pageArray === reader.pages) return;
    pageArray = reader.pages;
    locations = new Map();
    for (let page = 0; page < pageArray.length; page++) {
      for (const block of pageArray[page].querySelectorAll('.page-prose [data-source-paragraph]')) {
        const index = Number(block.dataset.sourceParagraph);
        const fragments = locations.get(index) || [];
        const start = fragments.length ? fragments[fragments.length - 1].end : 0;
        const end = start + plainMap(block).text.length;
        fragments.push({ page, block, start, end });
        locations.set(index, fragments);
      }
    }
  }
  const getLocation = hit => locations.get(hit.index)?.find(x => hit.start < x.end);
  function rangeFor(block, start, end) {
    const { runs } = plainMap(block);
    const first = runs.find(x => x.end > start);
    const last = runs.find(x => x.end >= end) || runs[runs.length - 1];
    if (!first || !last || last.end <= start || first.start >= end) return null;
    const range = document.createRange();
    range.setStart(first.node, Math.max(0, start - first.start));
    range.setEnd(last.node, Math.min(last.node.length, end - last.start));
    return range.collapsed ? null : range;
  }
  function clearMark() {
    clearTimeout(markTimer);
    window.CSS?.highlights?.delete(key);
    fallback.forEach(node => node.classList.remove('pi-pesquisa-passagem-alternativa'));
    fallback = [];
  }
  function pick(hit) {
    const reader = window.bibliotecaReader;
    if (!reader) return;
    const openedInText = expanded?.open;
    pagination(reader);
    const place = getLocation(hit);
    close(false);
    clearMark();
    if (place && !openedInText) reader.jump(place.page);
    const targets = openedInText ? [{ block: source.get(hit.index)?.block, start: 0, end: Infinity }] :
      (locations.get(hit.index) || []).filter(x => x.end > hit.start && x.start < hit.end);
    button.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      const ranges = [];
      for (const x of targets) {
        if (!x.block?.isConnected) continue;
        const range = rangeFor(x.block, Math.max(0, hit.start - x.start), Math.min(hit.end, x.end) - x.start);
        if (!range) continue;
        ranges.push(range);
        if (!(window.CSS?.highlights && window.Highlight)) {
          const node = range.startContainer.parentElement;
          node.classList.add('pi-pesquisa-passagem-alternativa');
          fallback.push(node);
        }
      }
      if (ranges.length && window.CSS?.highlights && window.Highlight) {
        const highlight = new Highlight(...ranges);
        highlight.priority = 2;
        CSS.highlights.set(key, highlight);
      }
      if (openedInText && ranges.length) {
        const rect = ranges[0].getBoundingClientRect();
        const bounds = expanded.getBoundingClientRect();
        expanded.scrollBy({top: rect.top - bounds.top - expanded.clientHeight * .42, behavior: 'instant'});
      } else if (place && !document.fullscreenElement) {
        const book = document.querySelector('#book-viewport');
        const rect = book?.getBoundingClientRect();
        if (rect && (rect.top < 0 || rect.top > innerHeight / 2)) book.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
      markTimer = setTimeout(clearMark, 6500);
    });
  }
  function addResults() {
    const reader = window.bibliotecaReader;
    if (!reader) return;
    pagination(reader);
    const group = document.createDocumentFragment();
    const previous = shown;
    for (const hit of matches.slice(shown, shown + batch)) {
      const text = source.get(hit.index).text;
      const left = Math.max(0, hit.start - 42);
      const right = Math.min(text.length, hit.end + 55);
      const row = el('button', 'pi-pesquisa-resultado');
      row.type = 'button';
      const page = getLocation(hit)?.page;
      row.append(el('strong', '', page == null ? 'No texto' : 'Pág. ' + (page + 1)),
        (left ? '…' : '') + text.slice(left, hit.start),
        el('mark', '', text.slice(hit.start, hit.end)),
        text.slice(hit.end, right) + (right < text.length ? '…' : ''));
      row.addEventListener('click', () => pick(hit));
      group.append(row);
    }
    results.append(group);
    shown = Math.min(matches.length, shown + batch);
    more.hidden = shown >= matches.length;
    return results.children[previous];
  }
  more.addEventListener('click', () => addResults()?.focus());
  async function search(version) {
    const query = fold(input.value).value.trim();
    const reader = window.bibliotecaReader;
    if (!query) {status.textContent = 'Escreve um termo ou uma frase.';return;}
    if (!reader) {status.textContent = 'A preparar o livro…';delay = setTimeout(() => search(version), 180);return;}
    editionSource(reader);
    const found = [];
    let i = 0;
    for (const [index, entry] of source) {
      if (i++ % 120 === 0) {
        await new Promise(resolve => setTimeout(resolve, 0));
        if (version !== generation || panel.hidden) return;
      }
      const value = entry.value ?? (entry.value = fold(entry.text).value);
      let at = value.indexOf(query);
      if (at < 0) continue;
      const folded = fold(entry.text, true);
      for (; at >= 0; at = value.indexOf(query, at + 1)) {
        found.push({ index, start: folded.starts[at], end: folded.ends[at + query.length - 1] });
      }
    }
    if (version !== generation || panel.hidden) return;
    matches = found;
    status.textContent = found.length ? (found.length === 1 ? '1 resultado' : found.length + ' resultados') : 'Não foram encontrados resultados.';
    addResults();
    position();
  }
  function schedule() {
    clearTimeout(delay);
    const version = ++generation;
    matches = [];
    shown = 0;
    results.replaceChildren();
    more.hidden = true;
    results.scrollTop = 0;
    status.textContent = fold(input.value).value.trim() ? 'A pesquisar…' : 'Escreve um termo ou uma frase.';
    delay = setTimeout(() => search(version), 130);
  }
  function position() {
    if (panel.hidden) return;
    const viewport = window.visualViewport;
    const vx = viewport?.offsetLeft || 0, vy = viewport?.offsetTop || 0;
    const width = viewport?.width || innerWidth, height = viewport?.height || innerHeight;
    const anchor = button.getBoundingClientRect();
    const span = Math.max(140, height - 20);
    const above = anchor.top - vy - 16;
    const below = vy + height - anchor.bottom - 16;
    const belowFits = above < 185 && below >= 185;
    const available = belowFits ? below : above;
    panel.style.width = Math.min(374, width - 20) + 'px';
    panel.style.maxHeight = Math.min(430, available >= 185 ? available : span) + 'px';
    panel.style.left = Math.max(vx + 10, Math.min(anchor.right - panel.offsetWidth + 6, vx + width - panel.offsetWidth - 10)) + 'px';
    panel.style.top = Math.max(vy + 10, Math.min(belowFits ? anchor.bottom + 8 : anchor.top - panel.offsetHeight - 8,
      vy + height - panel.offsetHeight - 10)) + 'px';
  }
  function open() {
    if (gear.getAttribute('aria-expanded') === 'true') gear.click();
    (expanded?.open ? expanded : document.fullscreenElement || document.body).append(panel);
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    position();
    input.focus({ preventScroll: true });
    schedule();
  }
  function close(focus = true) {
    if (panel.hidden) return;
    clearTimeout(delay);
    ++generation;
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (focus) button.focus({ preventScroll: true });
  }
  button.addEventListener('click', () => panel.hidden ? open() : close());
  closeButton.addEventListener('click', () => close());
  input.addEventListener('input', event => { if (!event.isComposing) schedule(); });
  input.addEventListener('compositionend', schedule);
  document.addEventListener('keydown', event => {
    if (!panel.hidden && event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      event.stopImmediatePropagation();
      close();
    }
  }, true);
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) close(false);
  }, true);
  expanded?.addEventListener('close', () => close(false));
  document.addEventListener('fullscreenchange', () => close(false));
  document.addEventListener('scroll', position, { passive: true, capture: true });
  window.addEventListener('resize', position);
  window.visualViewport?.addEventListener('resize', position);
  window.visualViewport?.addEventListener('scroll', position);
  new ResizeObserver(position).observe(panel);
  const announcement = document.querySelector('#page-announcement');
  if (announcement) new MutationObserver(() => {
    const reader = window.bibliotecaReader;
    if (!panel.hidden && reader && pageArray && pageArray !== reader.pages) schedule();
  }).observe(announcement, { childList: true });
})();


;(() => {
  'use strict';
  const surface = document.querySelector('#reader-surface');
  const expanded = document.querySelector('#text-dialog');
  if (!surface || document.querySelector('#pi-dicionario-definir')) return;

  const editions = {
    pt: { language: 'portugues', level: 1, parts: /^(substantivo|adjetivo|advérbio|verbo|pronome|preposição|conjunção|interjeição|artigo|numeral|locução|particípio|forma (do|de) )/u },
    en: { language: 'english', level: 2, parts: /^(noun|proper noun|adjective|adverb|verb|pronoun|preposition|conjunction|interjection|article|determiner|numeral|particle|participle|contraction|prefix|suffix|phrase|proverb|letter|symbol)\b/u },
    fr: { language: 'francais', level: 2, parts: /^(nom|pronom|adjectif|adverbe|verbe|préposition|conjonction|interjection|article|déterminant|numéral|particule|participe|locution|forme|préfixe|suffixe|lettre)/u },
    es: { language: 'espanol', level: 2, parts: /^(sustantivo|nombre propio|adjetivo|adverbio|verbo|pronombre|preposición|conjunción|interjección|artículo|determinante|numeral|partícula|participio|locución|forma|prefijo|sufijo|letra)/u },
    it: { language: 'italiano', level: 2, parts: /^(sostantivo|nome proprio|aggettivo|avverbio|verbo|pronome|preposizione|congiunzione|interiezione|articolo|numerale|particella|participio|locuzione|forma|prefisso|suffisso|lettera)/u }
  };
  const WORD = /\p{L}[\p{L}\p{M}]*(?:['’\u02BC\u2010\u2011-]\p{L}[\p{L}\p{M}]*)*/gu;
  const maxWord = 64, maxResponse = 1_500_000, requestMs = 6500;
  const cache = new Map(), maxCache = 100;
  const prose = '#book .page-prose [data-source-paragraph],#text-content > [data-source-paragraph]';
  let candidate, current, controller, revision = 0, selectionFrame, positionFrame, returnFocus = false;

  function el(tag, name, text) {
    const node = document.createElement(tag);
    if (name) node.className = name;
    if (text) node.textContent = text;
    return node;
  }
  const define = el('button', 'pi-dicionario-definir', 'Definir');
  define.type = 'button';
  define.id = 'pi-dicionario-definir';
  define.title = 'Consulta no Wikcionário';
  define.setAttribute('aria-description','Consulta no Wikcionário');
  define.hidden = true;
  define.setAttribute('aria-controls','pi-dicionario-painel');
  define.setAttribute('aria-expanded','false');
  const box = el('section','pi-dicionario-painel');
  box.id = 'pi-dicionario-painel';
  box.hidden = true;
  box.lang = 'pt-PT';
  box.setAttribute('aria-labelledby','pi-dicionario-titulo');
  const top = el('div','pi-dicionario-cabecalho');
  const heading = el('h2','','Dicionário');
  heading.id = 'pi-dicionario-titulo';
  const closeButton = el('button','pi-dicionario-fechar','×');
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label','Fechar definição');
  top.append(heading,closeButton);
  const status = el('p','pi-dicionario-estado');
  status.setAttribute('role','status');
  const contents = el('div','pi-dicionario-conteudo');
  box.append(top,status,contents);
  surface.append(define,box);

  const localLang = () => {
    const code = String(window.bibliotecaReader?.book?.language || '').toLowerCase().split(/[-_]/u)[0];
    return editions[code] ? code : '';
  };
  const blockFor = node => (node?.nodeType === 1 ? node : node?.parentElement)?.closest(prose);
  function rangeOffset(block,node,offset) {
    const before = document.createRange();
    before.selectNodeContents(block);
    before.setEnd(node,offset);
    return before.toString().length;
  }
  function selectedWord() {
    const selection = window.getSelection(), lang = localLang();
    if (!lang || !selection || selection.rangeCount !== 1 || selection.isCollapsed) return null;
    const r = selection.getRangeAt(0);
    const block = blockFor(r.startContainer);
    if (!block || block !== blockFor(r.endContainer) || !block.isConnected ||
        Boolean(expanded?.open) !== Boolean(block.closest('#text-content'))) return null;
    const selected = r.toString();
    if (selected.length > maxWord + 8 || !selected.trim()) return null;

    // Include BRs as boundaries (Range.toString() doesn't include them). Build
    // positions with text-node endpoint ranges; do not modify reading nodes.
    const tree = document.createTreeWalker(block,NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let at = 0, full = '', start, end, node;
    if (r.startContainer.nodeType !== Node.TEXT_NODE || r.endContainer.nodeType !== Node.TEXT_NODE) {
      // Element-index selections occur with some keyboard gestures.
      start = rangeOffset(block,r.startContainer,r.startOffset);
      end = rangeOffset(block,r.endContainer,r.endOffset);
      const startPoint=r.cloneRange(), endPoint=r.cloneRange();
      startPoint.collapse(true);endPoint.collapse(false);
      for (const br of block.querySelectorAll('br')) {
        const after=document.createRange();
        after.setStartAfter(br);after.collapse(true);
        if (after.compareBoundaryPoints(Range.START_TO_START,startPoint)<=0) start++;
        if (after.compareBoundaryPoints(Range.START_TO_START,endPoint)<=0) end++;
      }
    }
    while ((node=tree.nextNode())) {
      if (node.nodeName==='BR') {full+='\n';at++;continue;}
      if (node.nodeType!==Node.TEXT_NODE) continue;
      if (node===r.startContainer) start=at+r.startOffset;
      if (node===r.endContainer) end=at+r.endOffset;
      full+=node.data;
      at+=node.length;
    }
    if (start==null || end==null) return null;
    while (start<end && /\s/u.test(full[start])) start++;
    while (end>start && /\s/u.test(full[end-1])) end--;
    let word;
    for (const token of full.matchAll(WORD)) {
      if (token.index > start) break;
      if (token.index === start && token.index + token[0].length === end) {word=token[0];break;}
    }
    if (!word || word.length>maxWord) return null;
    const range=r.cloneRange();
    if (!range.getClientRects().length) return null;
    return {word:word.normalize('NFC'), lang, range, owner:expanded?.open ? expanded : document.fullscreenElement || surface};
  }
  function place(node, anchor, panel=false) {
    if (node.hidden) return;
    const vv=window.visualViewport;
    const left=vv?.offsetLeft || 0, top=vv?.offsetTop || 0;
    const width=vv?.width || innerWidth, height=vv?.height || innerHeight;
    const pad=8, gap=panel ? 10 : 13;
    if (panel) {
      node.style.width = Math.min(370,width-pad*2)+'px';
      node.style.maxHeight = Math.min(350,Math.max(100,height-pad*2))+'px';
    }
    const below=top+height-anchor.bottom-gap-pad;
    const above=anchor.top-top-gap-pad;
    const useBelow=below>=node.offsetHeight || below>=above;
    const y=useBelow ? anchor.bottom+gap : anchor.top-gap-node.offsetHeight;
    node.style.top=Math.max(top+pad,Math.min(y,top+height-pad-node.offsetHeight))+'px';
    node.style.left=Math.max(left+pad,Math.min(anchor.left, left+width-pad-node.offsetWidth))+'px';
  }
  function position() {
    if (!box.hidden && current) {
      const anchor=current.range.startContainer.isConnected ? current.range.getBoundingClientRect() : current.rect;
      place(box,anchor,true);
    }
    if (!define.hidden && candidate) {
      const r=candidate.range.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) {define.hidden=true;return;}
      place(define,r);
    }
  }
  function queuePosition() {
    if (positionFrame) return;
    positionFrame=requestAnimationFrame(()=>{positionFrame=0;position();});
  }
  function syncSelection() {
    selectionFrame=0;
    if (!box.hidden) return;
    candidate=selectedWord();
    define.hidden=!candidate;
    if (!candidate) return;
    if (define.parentElement !== candidate.owner) candidate.owner.append(define);
    position();
  }
  function queueSelection() {
    if (!selectionFrame) selectionFrame=requestAnimationFrame(syncSelection);
  }
  function clear(restore=false) {
    if (box.hidden) return;
    revision++;
    controller?.abort();
    controller=null;
    current=null;
    box.hidden=true;
    define.setAttribute('aria-expanded','false');
    syncSelection();
    if (restore && returnFocus && !define.hidden) define.focus({preventScroll:true});
  }
  function formatText(node) {
    const copy=node.cloneNode(true);
    copy.querySelectorAll('script,style,link,meta,img,picture,audio,video,iframe,object,svg,math,noscript,template,ol,ul,dl,table,figure,.mw-editsection,.reference,.mw-empty-elt,.nyms,.defdate,.cita,.cita-referencia,.mw-ref,.printonly').forEach(x=>x.remove());
    return copy.textContent.replace(/\s+/gu,' ').trim();
  }
  const flat = x => x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
  const remote = lang => 'https://'+lang+'.wiktionary.org';
  function validWord(s) {
    return typeof s==='string' && s.length>0 && s.length<=maxWord && [...s.matchAll(WORD)].some(x=>x.index===0 && x[0]===s);
  }
  function lexical(html,lang) {
    const settings=editions[lang];
    const inert=document.createElement('template');
    // Template contents are inert: don't import, connect or display any of
    // the remote nodes. After parsing only plain strings and verified titles
    // (not attributes/URLs supplied by MediaWiki) are returned to the UI.
    inert.innerHTML=html;
    const parsed=inert.content.querySelector('.mw-parser-output');
    if (!parsed) return {definitions:[],reference:''};
    const levelForLanguage = lang==='pt' && !parsed.querySelector('h1') ? 2 : settings.level;
    let local=false, pos='', posLevel=0, reference='';
    const definitions=[], seen=new Set();
    function collect(node,label) {
      let text=formatText(node);
      if (!text || text.length>760) return;
      if (/^(?:vide|veja|ver)\s+\S+\s*[.!]?$/iu.test(text) && lang==='pt') {
        const linked=node.querySelector('a');
        if (linked && /^\/wiki\//u.test(linked.getAttribute('href') || '')) {
          const word=linked.textContent.trim().normalize('NFC');
          if (validWord(word)) {reference=word;return;}
        }
      }
      if (label) text='('+label+') '+text;
      if (seen.has(text)) return;
      seen.add(text);
      definitions.push({text,pos});
    }
    for (const node of parsed.children) {
      const head=node.matches('h1,h2,h3,h4,h5,h6') ? node :
        node.classList.contains('mw-heading') ? node.querySelector('h1,h2,h3,h4,h5,h6') : null;
      if (head) {
        const level=Number(head.tagName[1]);
        if (level<=levelForLanguage) {
          local=level===levelForLanguage && flat((head.id||'').replace(/_/gu,' '))===settings.language;
          pos='';posLevel=0;
          continue;
        }
        if (!local) continue;
        const name=formatText(head).replace(/\[\s*editar\s*\]/giu,'').trim();
        if (settings.parts.test(name.toLowerCase())) {pos=name;posLevel=level;}
        else if (pos && level<=posLevel+1) {pos='';posLevel=0;}
        continue;
      }
      if (!local || !pos) continue;
      if (node.tagName==='OL') {
        for (const li of node.children) {
          if (li.tagName!=='LI') continue;
          // Some Italian entries (e.g. «casa») place the lemma and
          // inflection in the OL item and its actual senses in a direct UL.
          // A normal definition has no leading bold headword/grammar pair.
          const lemma=lang==='it' && li.firstElementChild?.matches('b,strong');
          const gram=lemma && [...li.children].find(x=>x.matches('i') &&
            /^(?:(?:f|m)\s+)?(?:sing|plur|inv)\.?$/iu.test(x.textContent.trim()));
          const nested=gram && [...li.children].find(x=>x.matches('ul,ol'));
          if(nested){
            for(const sense of nested.children){
              if(sense.tagName==='LI')collect(sense,'');
              if(definitions.length>=3)break;
            }
          }else if(!gram) collect(li,'');
          if (definitions.length>=3) break;
        }
      }
      if (node.tagName==='DL' && lang==='es') {
        let marker=null;
        for (const item of node.children) {
          if (item.tagName==='DT') marker=item;
          else if (item.tagName==='DD' && marker) {
            const label=formatText(marker).replace(/^\d+[a-z]?[.:]?\s*/iu,'').trim();
            collect(item,label);
            marker=null;
          }
          if (definitions.length>=3) break;
        }
      }
      if (definitions.length>=3) break;
    }
    return {definitions,reference};
  }
  function memo(key,value) {
    if (cache.size>=maxCache) cache.delete(cache.keys().next().value);
    cache.set(key,value);
    return value;
  }
  async function limitedJSON(response) {
    if (Number(response.headers.get('content-length'))>maxResponse) throw Error('size');
    if (!response.body?.getReader) {
      const text=await response.text();
      if(text.length>maxResponse) throw Error('size');
      return JSON.parse(text);
    }
    const reader=response.body.getReader(), decoder=new TextDecoder();
    let size=0, text='';
    try {
      while (true) {
        const {value,done}=await reader.read();
        if (done) break;
        size+=value.byteLength;
        if(size>maxResponse) {await reader.cancel();throw Error('size');}
        text+=decoder.decode(value,{stream:true});
      }
    } finally {reader.releaseLock();}
    return JSON.parse(text+decoder.decode());
  }
  async function request(lang,word,signal) {
    const key=lang+':'+word;
    if (cache.has(key)) return cache.get(key);
    const url=new URL('/w/api.php',remote(lang));
    url.search=new URLSearchParams({origin:'*',action:'parse',prop:'text|revid',redirects:'1',format:'json',formatversion:'2',page:word}).toString();
    const response=await fetch(url,{
      credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal,
      headers:{'Api-User-Agent':'BibliotecaUniversal/1.0 (https://www.prazeresinterrompidos.pt/Biblioteca-Universal)'}
    });
    if(response.status===429) throw Error('busy');
    if(!response.ok) throw Error('http');
    const data=await limitedJSON(response);
    if(data.error) {
      if(['missingtitle','invalidtitle','nosuchpage'].includes(data.error.code))
        return memo(key,{state:'missing',title:word});
      if(['ratelimited','maxlag'].includes(data.error.code)) throw Error('busy');
      throw Error('api');
    }
    if(typeof data.parse?.text!=='string') throw Error('format');
    const entry=lexical(data.parse.text,lang);
    const title=validWord(data.parse.title) ? data.parse.title : word;
    const rev=Number.isSafeInteger(data.parse.revid) && data.parse.revid>0 ? data.parse.revid : 0;
    return memo(key,{state:entry.definitions.length?'found':entry.reference?'reference':'none',title,rev,...entry});
  }
  function link(label,url) {
    const a=el('a','',label);
    a.href=url;
    a.target='_blank';
    a.rel='noopener noreferrer';
    return a;
  }
  function source(lang,entry) {
    const info=el('p','pi-dicionario-fonte');
    const page=link('Wikcionário e contribuidores',remote(lang)+'/wiki/'+encodeURIComponent(entry.title));
    info.append(page);
    if(entry.rev) info.append(' · ',link('Revisão',remote(lang)+'/w/index.php?oldid='+entry.rev));
    info.append(' · ',link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'));
    if(entry.state==='found') info.append(' · exemplos omitidos');
    return info;
  }
  function render(entry,lang,searched) {
    contents.replaceChildren();
    if(entry.state==='found') {
      status.textContent=entry.title===searched ? '' : 'Entrada encontrada: '+entry.title+'.';
      const list=el('ol','pi-dicionario-acecoes');
      list.lang=lang;
      for(const item of entry.definitions) {
        const li=el('li');
        if(item.pos) li.append(el('span','pi-dicionario-classe',item.pos),' ');
        li.append(item.text);
        list.append(li);
      }
      contents.append(list,source(lang,entry));
    } else if (entry.state==='reference') {
      status.textContent='O Wikcionário remete esta forma para outro verbete.';
      contents.append(el('p','pi-dicionario-remissao'),source(lang,entry));
      contents.firstChild.append(link('Ver «'+entry.reference+'» no Wikcionário',remote(lang)+'/wiki/'+encodeURIComponent(entry.reference)));
    } else {
      status.textContent=entry.state==='missing' ? 'Não encontrei esta palavra no Wikcionário desta língua.' :
        'Não encontrei uma definição nesta língua para esta entrada.';
      if(entry.state==='none') contents.append(source(lang,entry));
    }
    queuePosition();
  }
  async function show(event) {
    const pick=selectedWord();
    if(!pick || !box.hidden) return;
    candidate=pick;
    const seq=++revision;
    current={...pick,rect:pick.range.getBoundingClientRect()};
    const {lang,word}=pick;
    returnFocus=event.detail===0;
    if(box.parentElement!==pick.owner) pick.owner.append(box);
    heading.textContent=word;
    heading.lang=lang;
    contents.replaceChildren();
    status.textContent='A procurar no Wikcionário…';
    box.hidden=false;
    define.setAttribute('aria-expanded','true');
    position();
    // Interaction with the panel should not cancel or re-create the user's
    // selection. Only transfer focus for deliberate keyboard activation.
    if(returnFocus) closeButton.focus({preventScroll:true});
    const aborter=new AbortController();
    controller=aborter;
    let timedOut=false;
    const timer=setTimeout(()=>{timedOut=true;aborter.abort();},requestMs);
    try {
      let entry=await request(lang,word,aborter.signal);
      const lower=word.toLocaleLowerCase(lang).normalize('NFC');
      if(['missing','none'].includes(entry.state) && lower!==word && validWord(lower)) {
        const other=await request(lang,lower,aborter.signal);
        if(['found','reference'].includes(other.state)) entry=other;
      }
      if(seq===revision) render(entry,lang,word);
    } catch (error) {
      if(seq!==revision) return;
      status.textContent=timedOut ? 'O Wikcionário demorou demasiado a responder. Tenta novamente.' :
        error.message==='busy' ? 'O Wikcionário está temporariamente ocupado. Tenta mais tarde.' :
        'Não foi possível consultar o Wikcionário agora. Tenta novamente.';
      queuePosition();
    } finally {
      clearTimeout(timer);
      if(seq===revision) controller=null;
    }
  }

  define.addEventListener('pointerdown',event=>event.preventDefault());
  define.addEventListener('click',show);
  box.addEventListener('pointerdown',event=>{if(event.target.closest('button,a'))event.preventDefault();});
  closeButton.addEventListener('click',()=>clear(true));
  document.addEventListener('selectionchange',queueSelection);
  window.addEventListener('keydown',event=>{
    if(box.hidden || event.key!=='Escape' || event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    clear(true);
  },true);
  document.addEventListener('pointerdown',event=>{
    if(!box.hidden && !box.contains(event.target) && !define.contains(event.target)) clear(false);
  },true);
  expanded?.addEventListener('close',()=>{clear(false);queueSelection();});
  document.addEventListener('fullscreenchange',()=>{clear(false);queueSelection();});
  document.addEventListener('scroll',queuePosition,{capture:true,passive:true});
  window.addEventListener('resize',queuePosition);
  window.visualViewport?.addEventListener('resize',queuePosition);
  window.visualViewport?.addEventListener('scroll',queuePosition);
  const announcement=document.querySelector('#page-announcement');
  if(announcement) new MutationObserver(()=>{clear(false);queueSelection();}).observe(announcement,{childList:true});
})();

