/* Biblioteca Universal · Prazeres Interrompidos */
(() => {
  'use strict';
  const root = document.documentElement;
  const appBase = new URL(root.dataset.appBase || './', location.href);
  const canonicalBase = 'https://prazeres-interrompidos.github.io/biblioteca-universal-prazeres-interrompidos/classicos/';
  const releaseBase = 'https://github.com/prazeres-interrompidos/biblioteca-universal-prazeres-interrompidos/releases/download/classicos-um-poeta-lirico-v1/';
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset = s => new URL(s, appBase).href;
  const embed = new URLSearchParams(location.search).get('embed') === '1';
  if (embed) document.body.classList.add('embed-mode');
  const icons = {
    book:'<path d="M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2z"/><path d="M12 6v15"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 4"/>',
    left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',
    expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/>',
    list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    external:'<path d="M14 3h7v7m0-7L10 14M10 3H3v18h18v-7"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ''}</svg>`;
  $$('[data-icon]').forEach(el => {el.innerHTML = icon(el.dataset.icon);});
  const canonical = book => book ? `${canonicalBase}livros/${book.id}/` : canonicalBase;
  const readerUrl = book => asset(`livros/${book.id}/${embed ? '?embed=1' : ''}`);
  const downloadUrl = (book, type) => (book.releaseBase || releaseBase) + book.downloads[type].filename;
  const size = n => `${(n / 1e6).toFixed(2).replace('.', ',')} MB`;
  let book = null, pageFlip = null, currentPage = 0, pageCount = 0;
  let toastTimer;
  function toast(message) {
    const el = $('#toast'); el.textContent = message; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => {el.hidden = true;}, 4300);
  }
  function openDialog(dialog) { if (!dialog.open) dialog.showModal(); }
  $$('dialog').forEach(dialog => {
    $('[data-close]', dialog)?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
  });
  async function getJSON(path) {
    const response = await fetch(asset(path));
    if (!response.ok) throw new Error(`Não foi possível carregar ${path}`);
    return response.json();
  }
  function downloadButtons(b) {
    return ['pdf','epub'].map(type => `<a class="button" href="${esc(downloadUrl(b,type))}" aria-label="Descarregar ${type.toUpperCase()} (${size(b.downloads[type].bytes)})">${icon('download')}${type.toUpperCase()}</a>`).join('');
  }
  async function catalog() {
    const books = await getJSON('catalogo.json');
    const list = $('#book-list');
    const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    function render() {
      const query = normalize($('#search').value.trim());
      const collection = $('#collection').value;
      const found = books.filter(b => normalize(`${b.title} ${b.author} ${b.collection}`).includes(query) && (!collection || b.collection === collection));
      list.innerHTML = found.map(b => `<article class="book-card">
        <a class="cover-link" href="${esc(readerUrl(b))}" aria-label="Ler ${esc(b.title)}, de ${esc(b.author)}"><img src="${asset(`books/${b.id}/thumb.jpg`)}" width="420" height="594" alt="Capa de ${esc(b.title)}" fetchpriority="high"></a>
        <div><div class="eyebrow">Coleção ${esc(b.collection)}</div><h2><a href="${esc(readerUrl(b))}">${esc(b.title)}</a></h2><p class="author">${esc(b.author)}</p>
        <p class="book-description">Um conto para ler e guardar. Texto integral, com a grafia da edição de origem preservada.</p>
        <p class="book-facts"><span>Em português</span><span>${b.pdfPages} páginas em PDF</span><span>Distribuição gratuita</span></p>
        <div class="actions"><a class="button primary" href="${esc(readerUrl(b))}">${icon('book')}Ler o livro</a>${downloadButtons(b)}<button class="button quiet" data-share-book="${b.id}">${icon('share')}Partilhar</button></div>
        <p class="downloads-note">PDF · ${size(b.downloads.pdf.bytes)} &nbsp; / &nbsp; EPUB · ${size(b.downloads.epub.bytes)}</p></div></article>`).join('') || '<div class="empty-state">Não encontrámos livros para esta pesquisa. Experimente outro título ou autor.</div>';
      $$('[data-share-book]', list).forEach(button => button.addEventListener('click', () => share(books.find(b => b.id === button.dataset.shareBook))));
      $('#result-count').textContent = `${found.length} ${found.length === 1 ? 'livro' : 'livros'}`;
    }
    $('#search').addEventListener('input', render);
    $('#collection').addEventListener('change', render);
    render();
    $('#share-library').addEventListener('click', () => share(null));
  }
  let sharedBook = null;
  function share(b) {
    sharedBook = b;
    $('#share-title').textContent = b ? 'Partilhar este livro' : 'Partilhar Os Nossos Livros';
    $('#share-preview-image').src = asset(`assets/${b ? `og-${b.id}` : 'og-library'}.jpg`);
    $('#share-preview-image').alt = b ? `${b.title} — ${b.author}` : 'Os Nossos Livros — Biblioteca Universal';
    $('#share-preview-title').textContent = b ? `${b.title} · ${b.author}` : 'Os Nossos Livros';
    $('#share-card-download').href = $('#share-preview-image').src;
    $('#share-card-download').download = `${b ? b.id : 'os-nossos-livros'}-partilha.jpg`;
    $('#share-position-wrap').hidden = !(b && book && b.id === book.id && pageFlip);
    $('#share-position').checked = false;
    $('#share-native').hidden = typeof navigator.share !== 'function';
    updateShare(); openDialog($('#share-dialog'));
  }
  function updateShare() {
    const b = sharedBook;
    const url = canonical(b) + ($('#share-position').checked ? `?pagina=${currentPage + 1}` : '');
    const text = b ? `${b.title}, de ${b.author} — leitura gratuita na Biblioteca Universal de Prazeres Interrompidos.` : 'Os Nossos Livros — clássicos para ler e guardar gratuitamente. Biblioteca Universal de Prazeres Interrompidos.';
    const links = {
      WhatsApp:`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
      Facebook:`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      Telegram:`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      X:`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      LinkedIn:`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      Email:`mailto:?subject=${encodeURIComponent(b ? `${b.title} — ${b.author}` : 'Os Nossos Livros')}&body=${encodeURIComponent(`${text}\n\n${url}`)}`
    };
    $('#share-choices').innerHTML = Object.entries(links).map(([name,href]) => `<a class="button" href="${esc(href)}"${name === 'Email' ? '' : ' target="_blank" rel="noopener noreferrer"'}>${name === 'Email' ? 'E-mail' : name}</a>`).join('');
    $('#share-url').value = url;
  }
  $('#share-position').addEventListener('change', updateShare);
  $('#copy-link').addEventListener('click', async () => {
    const input = $('#share-url');
    try { await Promise.race([navigator.clipboard.writeText(input.value),new Promise((_,reject) => setTimeout(() => reject(new Error('Clipboard timeout')),1500))]); toast('Ligação copiada.'); }
    catch { input.focus(); input.select(); try { if (document.execCommand('copy')) {toast('Ligação copiada.'); return;} } catch {} toast('A ligação está selecionada. Copie-a com o menu do dispositivo.'); }
  });
  $('#share-native').addEventListener('click', async () => {
    try { await navigator.share({title:sharedBook ? `${sharedBook.title} — ${sharedBook.author}` : 'Os Nossos Livros', text:'Biblioteca Universal · Prazeres Interrompidos', url:$('#share-url').value}); }
    catch (error) { if (error.name !== 'AbortError') toast('Escolha uma das opções de partilha ou copie a ligação.'); }
  });
  function safeMarkup(html) {
    const template = document.createElement('template'); template.innerHTML = html;
    function clean(node) {
      if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
      if (node.nodeType !== Node.ELEMENT_NODE) return document.createTextNode('');
      const allowed = ['P','EM','I','STRONG','B','BR','A'];
      const el = document.createElement(allowed.includes(node.tagName) ? node.tagName.toLowerCase() : 'span');
      if (node.tagName === 'A') {const href = node.getAttribute('href') || ''; if (/^https:\/\//.test(href)) {el.href = href; el.target = '_blank'; el.rel = 'noopener noreferrer';}}
      node.childNodes.forEach(child => el.append(clean(child))); return el;
    }
    const fragment = document.createDocumentFragment(); template.content.childNodes.forEach(node => fragment.append(clean(node))); return fragment;
  }
  function tokensFrom(html) {
    const holder = document.createElement('div'); holder.append(safeMarkup(html)); const tokens = [];
    function visit(node, italic) {
      if (node.nodeType === Node.TEXT_NODE) (node.textContent.match(/\s+|\S+/g) || []).forEach(text => tokens.push({text,italic}));
      else node.childNodes.forEach(child => visit(child,italic || node.nodeName === 'EM' || node.nodeName === 'I'));
    }
    visit(holder,false); return tokens;
  }
  function paragraph(tokens, continued, first) {
    const p = document.createElement('p'); if (continued) p.classList.add('continued'); if (first) p.classList.add('start-paragraph');
    let active = p, italic = false;
    tokens.forEach(token => {if (token.italic !== italic) {italic = token.italic; active = italic ? p.appendChild(document.createElement('em')) : p;} active.append(document.createTextNode(token.text));});
    return p;
  }
  function makePage(kind) {
    const page = document.createElement('div'); page.className = `page ${kind}`;
    const inner = document.createElement('div'); inner.className = 'page-inner'; page.append(inner); return page;
  }
  async function paginate(b) {
    await Promise.all([document.fonts.load('16.5px "Biblioteca Serif"'),document.fonts.load('italic 16.5px "Biblioteca Serif"'),document.fonts.ready]);
    const pages = [];
    function cover(filename, label) {const p = document.createElement('div');p.className = 'page cover-page';p.dataset.density = 'hard';p.innerHTML = `<img src="${asset(`books/${b.id}/${filename}`)}" alt="${label}">`;pages.push(p);}
    cover('cover.jpg',`Capa de ${esc(b.title)}`);
    const title = makePage('title-page'); $('.page-inner', title).innerHTML = `<div class="library-label">Biblioteca Universal</div><div class="series-label">Coleção ${esc(b.collection)}</div><div class="book-author">${esc(b.author)}</div><h2 class="book-title">${esc(b.title)}</h2><div class="book-genre">Conto</div><div class="title-imprint">Prazeres Interrompidos<br>${esc(b.titlePage.dateLabel)}</div>`;pages.push(title);
    const technical = makePage('technical-page'); const ti = $('.page-inner',technical); ti.innerHTML = '<h2>Ficha técnica</h2>';b.technical.forEach(html => {const p = document.createElement('p');p.append(safeMarkup(html));ti.append(p);});pages.push(technical);
    const measure = document.createElement('div'); measure.className = 'book'; measure.style.cssText = 'position:fixed;left:-10000px;top:0;width:420px;visibility:hidden;pointer-events:none';document.body.append(measure);
    let active, prose, inner;
    function newPage(first = false) {
      active = makePage('story-page'); inner = $('.page-inner',active);
      inner.innerHTML = `<div class="running-title">${esc(b.author)} · ${esc(b.title)}</div>${first ? `<h2 class="story-heading">${esc(b.title)}</h2>` : ''}<div class="page-prose"></div><span class="folio">${pages.length + 1}</span>`;
      prose = $('.page-prose',active); measure.replaceChildren(active); pages.push(active);
    }
    const fits = () => prose.getBoundingClientRect().bottom <= inner.getBoundingClientRect().top + 555;
    newPage(true);
    b.paragraphs.forEach((html,index) => {
      const tokens = tokensFrom(html); let from = 0;
      while (from < tokens.length) {
        const p = paragraph(tokens.slice(from),from > 0,index === 0 && from === 0);prose.append(p);
        if (fits()) break;
        p.remove();
        const available = inner.getBoundingClientRect().top + 555 - prose.getBoundingClientRect().bottom;
        if (prose.childElementCount && available < 50) {newPage();continue;}
        let low = 1, high = tokens.length - from, best = 0;
        while (low <= high) {const n = Math.floor((low + high) / 2);const candidate = paragraph(tokens.slice(from,from + n),from > 0,index === 0 && from === 0);prose.append(candidate);if (fits()) {best=n;low=n+1;}else high=n-1;candidate.remove();}
        if (!best) throw new Error('O texto não cabe na página.');
        // Keep spaces with the preceding page, retaining every source character.
        while (from + best < tokens.length && /^\s+$/.test(tokens[from + best].text)) best++;
        prose.append(paragraph(tokens.slice(from,from + best),from > 0,index === 0 && from === 0));
        from += best; if (from < tokens.length) newPage();
      }
    });
    // Replacing a measured page detaches it; the array retains the full sequence.
    measure.remove();
    cover('back.jpg','Contracapa ilustrada');
    return pages;
  }
  async function reader() {
    book = await getJSON(`books/${root.dataset.book}/data.json`);
    $('#reader-title').textContent = book.title; $('#reader-author').textContent = book.author;
    $('#reader-downloads').innerHTML = downloadButtons(book);
    $('#share-book').addEventListener('click', () => share(book));
    $$('[data-catalog-link]').forEach(a => {a.href = asset(embed ? '?embed=1' : './');});
    $$('[data-open-book]').forEach(a => {a.href = canonical(book);});
    const pages = await paginate(book);pageCount = pages.length;
    const holder = $('#book'); holder.replaceChildren(...pages); $('#reader-loading').hidden = true; $('#reader-ui').hidden = false;
    const viewport = $('#book-viewport'), stage = $('#book-stage');
    let portrait = false, savedPage = 0, initial = true;
    try {savedPage = Number(localStorage.getItem(`pi-book-${book.id}`)) || 0;} catch {}
    const requested = Number(new URLSearchParams(location.search).get('pagina'));
    const initialPage = requested > 0 ? Math.min(pageCount - 1,Math.floor(requested) - 1) : 0;
    function setScale() {
      const width = viewport.clientWidth;
      const desiredPortrait = width < 670;
      const naturalWidth = desiredPortrait ? 420 : 840;
      let scale = Math.min(1.25,width / naturalWidth);
      if (document.fullscreenElement) scale = Math.min(scale,(window.innerHeight - 170) / 594);
      stage.style.width = `${naturalWidth}px`;stage.style.transform = `scale(${scale})`;stage.style.left = `${Math.max(0,(width - naturalWidth * scale) / 2)}px`;viewport.style.height = `${594 * scale}px`;
      if (pageFlip && portrait !== desiredPortrait) {
        const index = currentPage; pageFlip.destroy();
        const replacement = document.createElement('div');replacement.id = 'book';replacement.className = 'book';stage.replaceChildren(replacement);
        replacement.append(...pages.map(p => p.cloneNode(true))); startFlip(replacement,desiredPortrait,index);
      }
      portrait = desiredPortrait;
    }
    function startFlip(el,isPortrait,startPage) {
      portrait=isPortrait;
      pageFlip = new St.PageFlip(el,{width:420,height:594,size:'fixed',showCover:true,usePortrait:true,startPage,drawShadow:true,maxShadowOpacity:.2,flippingTime:matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 550,autoSize:false,mobileScrollSupport:false,useMouseEvents:true,clickEventForward:true,showPageCorners:true,disableFlipByClick:false});
      pageFlip.on('flip',event => updatePage(event.data));
      pageFlip.loadFromHTML($$('.page',el));
      updatePage(startPage);
    }
    function updatePage(index) {
      currentPage = Math.max(0,Math.min(pageCount - 1,index));
      $('#page-number').value = currentPage + 1;$('#page-number').max = pageCount;$('#page-total').textContent = pageCount;
      $('#previous-page').disabled = currentPage === 0;$('#next-page').disabled = currentPage >= pageCount - 1;
      $('#page-announcement').textContent = `Página ${currentPage + 1} de ${pageCount}`;
      if (!initial) {try {localStorage.setItem(`pi-book-${book.id}`,String(currentPage));} catch {}}
      const params = new URLSearchParams(location.search); if (currentPage > 0) params.set('pagina',currentPage + 1);else params.delete('pagina');
      try {history.replaceState(null,'',`${location.pathname}${params.size ? '?'+params : ''}`);} catch {}
    }
    setScale(); startFlip(holder,portrait,initialPage); initial=false;
    new ResizeObserver(setScale).observe(viewport);
    document.addEventListener('fullscreenchange', () => requestAnimationFrame(setScale));
    const jump = index => {pageFlip.turnToPage(Math.max(0,Math.min(pageCount - 1,index)));};
    $('#previous-page').addEventListener('click', () => pageFlip.flipPrev());$('#next-page').addEventListener('click', () => pageFlip.flipNext());
    $('#page-form').addEventListener('submit', event => {event.preventDefault();jump((Number($('#page-number').value) || 1) - 1);});
    $('#page-number').addEventListener('change', () => jump((Number($('#page-number').value) || 1) - 1));
    document.addEventListener('keydown', event => {if ($('dialog[open]') || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName) || event.altKey || event.ctrlKey || event.metaKey) return;if (event.key === 'ArrowRight') {event.preventDefault();pageFlip.flipNext();}if (event.key === 'ArrowLeft') {event.preventDefault();pageFlip.flipPrev();}});
    if (savedPage > 0 && savedPage < pageCount && !requested) {$('#resume-banner').hidden=false;$('#resume-label').textContent = `Continuar a leitura na página ${savedPage + 1}?`;$('#resume-reading').addEventListener('click', () => {jump(savedPage);$('#resume-banner').hidden=true;});$('#dismiss-resume').addEventListener('click', () => {$('#resume-banner').hidden=true;});}
    $('#fullscreen').addEventListener('click', async () => {try {if (document.fullscreenElement) await document.exitFullscreen();else await $('#reader-surface').requestFullscreen();}catch {toast('Para ampliar o leitor, use «Abrir página».');}});
    const text = $('#text-content');text.replaceChildren();const heading=document.createElement('h2');heading.textContent=book.title;text.append(heading);book.paragraphs.forEach(html => text.append(safeMarkup(html)));
    $('#text-mode').addEventListener('click', () => openDialog($('#text-dialog')));
    let fontSize = 20;$('#font-smaller').addEventListener('click', () => {fontSize=Math.max(16,fontSize-2);text.style.fontSize=fontSize+'px';});$('#font-larger').addEventListener('click', () => {fontSize=Math.min(32,fontSize+2);text.style.fontSize=fontSize+'px';});
    const entries = [['Capa',0],['Folha de rosto',1],['Ficha técnica',2],[book.title,3],['Contracapa',pageCount - 1]];
    $('#contents-list').innerHTML = entries.map(([name,index]) => `<button data-page="${index}"><span>${esc(name)}</span><span>${index + 1}</span></button>`).join('');
    $$('#contents-list button').forEach(button => button.addEventListener('click', () => {jump(Number(button.dataset.page));$('#contents-dialog').close();}));
    $('#contents').addEventListener('click', () => openDialog($('#contents-dialog')));
    // Non-sensitive diagnostics for editorial checks; no visitor data is transmitted.
    window.bibliotecaReader = {book, pages, get currentPage(){return currentPage;}, jump, pageCount};
  }
  const run = root.dataset.view === 'reader' ? reader : catalog;
  run().catch(error => {
    console.error(error);
    const target = $('#reader-loading') || $('#book-list');
    target.innerHTML = '<div class="reader-error"><p>Não foi possível carregar o livro. Tente atualizar a página.</p><button class="button" id="retry-load">Tentar novamente</button></div>';
    $('#retry-load')?.addEventListener('click', () => location.reload());
  });
})();
