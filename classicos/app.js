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
  let readingWindow = new URLSearchParams(location.search).get('ecra') === 'inteiro';
  if (embed) document.body.classList.add('embed-mode');
  if (readingWindow) document.body.classList.add('reading-window');
  const icons = {
    book:'<path d="M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2z"/><path d="M12 6v15"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 4"/>',
    left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',
    expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/>',
    list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    external:'<path d="M14 3h7v7m0-7L10 14M10 3H3v18h18v-7"/>',
    play:'<path d="m8 4 12 8-12 8z"/>',pause:'<path d="M8 5v14M16 5v14"/>',
    volume:'<path d="m11 5-6 4H2v6h3l6 4zM15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14"/>',
    muted:'<path d="m11 5-6 4H2v6h3l6 4zM16 9l6 6m0-6-6 6"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ''}</svg>`;
  $$('[data-icon]').forEach(el => {el.innerHTML = icon(el.dataset.icon);});
  const home = root.dataset.view === 'home';
  function fitShortCover(image, card=false) {
    function apply() {
      const height = image.naturalHeight;
      const target = image.naturalWidth * 594 / 420;
      // Allow one pixel of export rounding. The approved 350 × 466 thumbnail needs 6.22%.
      if (height > 0 && target - height > 1 && target <= height * 1.0625) {
        image.style.objectFit = 'fill';
        if(card)image.style.aspectRatio='420 / 594';
      }
    }
    if (image.complete && (!card || image.naturalWidth > 0)) apply();
    else image.addEventListener('load', apply, {once:true});
  }
  const externalAsset = (book, path) => book?.hosting === 'cloudflare' ? new URL(path, 'https://biblioteca-universal-prazeres-interrompidos.pages.dev/classicos/').href : null;
  const bookAsset = (book, file) => externalAsset(book, `books/${book.id}/${file}`) || asset(`books/${book.id}/${file}`);
  const canonical = book => book ? (externalAsset(book, `livros/${book.id}/`) || `${canonicalBase}livros/${book.id}/`) : (home ? new URL('../', canonicalBase).href : canonicalBase);
  const readerUrl = book => { const path = `livros/${book.id}/${embed ? '?embed=1' : ''}`; return externalAsset(book, path) || asset(path); };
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
    const response = await fetch(asset(path), {cache:'no-cache'});
    if (!response.ok) throw new Error(`Não foi possível carregar ${path}`);
    return response.json();
  }
  function downloadButtons(b) {
    return ['pdf','epub'].map(type => `<a class="button" href="${esc(downloadUrl(b,type))}" aria-label="Descarregar ${type.toUpperCase()} (${size(b.downloads[type].bytes)})">${icon('download')}${type.toUpperCase()}</a>`).join('');
  }
  function episodeMarkup(b) {
    const episode = b.podcastEpisode;
    if (!episode) return '';
    const theme=Object.entries(b.audioTheme || {}).filter(([key,value]) => ['accent','background','text','muted','border','track'].includes(key) && /^#[0-9a-f]{6}$/i.test(value)).map(([key,value]) => `--audio-${key}:${value}`).join(';');
    return `<section class="episode-player episode-player-compact" style="${theme}" data-audio-duration="${Number(episode.durationSeconds) || 0}" aria-label="${esc(episode.label || 'Episódio do podcast')}"><p class="episode-label">${esc(episode.label || 'Ouvir o episódio')}</p><p class="episode-title"><a href="${esc(episode.url)}" target="_blank" rel="noopener">${esc(episode.title)}</a></p><audio controls preload="none" aria-label="${esc(episode.title)}"><source src="${esc(episode.audioUrl)}" type="${esc(episode.mimeType || 'audio/mpeg')}">Pode <a href="${esc(episode.url)}">ouvir o episódio na página do podcast</a>.</audio></section>`;
  }
  function enhanceAudioPlayers(scope=document) {
    const clock=seconds => {seconds=Math.max(0,Math.floor(seconds || 0));return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;};
    $$('.episode-player',scope).forEach(section => {
      const audio=$('audio',section);if (!audio || section.classList.contains('audio-enhanced')) return;
      const controls=document.createElement('div');controls.className='audio-controls';
      controls.innerHTML=`<button class="audio-play" type="button" aria-label="Reproduzir episódio">${icon('play')}</button><div class="audio-timeline"><input class="audio-seek" type="range" min="0" max="100" value="0" step="0.1" disabled aria-label="Posição no episódio"><div class="audio-time" aria-hidden="true"><span class="audio-elapsed">0:00</span><span class="audio-duration"></span></div></div><button class="audio-mute" type="button" aria-label="Silenciar" aria-pressed="false">${icon('volume')}</button><span class="audio-status sr-only" role="status"></span>`;
      const play=$('.audio-play',controls),seek=$('.audio-seek',controls),mute=$('.audio-mute',controls),status=$('.audio-status',controls);
      const duration=() => Number.isFinite(audio.duration) && audio.duration>0 ? audio.duration : Number(section.dataset.audioDuration) || 0;
      function update() {
        const total=duration(),elapsed=audio.currentTime || 0;
        play.innerHTML=icon(audio.paused ? 'play' : 'pause');play.setAttribute('aria-label',audio.paused ? 'Reproduzir episódio' : 'Pausar episódio');
        seek.max=total || 100;seek.value=elapsed;seek.disabled=!(Number.isFinite(audio.duration) && audio.duration>0);
        seek.style.setProperty('--played',`${total ? elapsed/total*100 : 0}%`);
        seek.setAttribute('aria-valuetext',`${clock(elapsed)} de ${clock(total)}`);
        $('.audio-elapsed',controls).textContent=clock(elapsed);$('.audio-duration',controls).textContent=clock(total);
        mute.innerHTML=icon(audio.muted ? 'muted' : 'volume');mute.setAttribute('aria-pressed',String(audio.muted));mute.setAttribute('aria-label',audio.muted ? 'Ativar som' : 'Silenciar');
      }
      play.addEventListener('click',() => {
        status.textContent='';
        if (audio.paused) {status.textContent='A carregar o episódio…';audio.play().then(() => {status.textContent='';}).catch(() => {status.textContent='Não foi possível iniciar o áudio. Use a ligação no título do episódio.';});}
        else audio.pause();
      });
      seek.addEventListener('input',() => {if (!seek.disabled) {audio.currentTime=Number(seek.value);update();}});
      mute.addEventListener('click',() => {audio.muted=!audio.muted;update();});
      ['loadedmetadata','durationchange','timeupdate','play','pause','ended','volumechange'].forEach(event => audio.addEventListener(event,update));
      audio.addEventListener('error',() => {status.textContent='O áudio está indisponível. Use a ligação no título do episódio.';audio.controls=true;section.classList.remove('audio-enhanced');controls.hidden=true;});
      section.append(controls);audio.controls=false;section.classList.add('audio-enhanced');update();
    });
  }
  document.addEventListener('play', event => {
    if (event.target.tagName === 'AUDIO') $$('audio').forEach(audio => {if (audio !== event.target) audio.pause();});
  }, true);
  function catalogDescription(book) {
    const text = book.description || 'Texto integral, com a grafia da edição de origem preservada.';
    const link = book.descriptionLink;
    if (!link || !/^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/.test(link.url) || !link.label) return esc(text);
    const at = text.indexOf(link.label);
    if (at < 0) return esc(text);
    return esc(text.slice(0,at)) + `<a href="${esc(link.url)}" target="_blank" rel="noopener">${esc(link.label)}</a>` + esc(text.slice(at+link.label.length));
  }
  async function catalog() {
    const [books, specialData] = await Promise.all([
      getJSON('catalogo.json'),
      getJSON('colecoes-especiais.json').catch(() => []),
    ]);
    const specials = new Map((Array.isArray(specialData) ? specialData : [])
      .filter(s => typeof s.id === 'string' && typeof s.title === 'string' && Array.isArray(s.books))
      .map(s => [s.id, {title:s.title, books:new Set(s.books)}]));
    let selectedSpecial = '';
    // Shuffle the unfiltered catalogue once per visit.
    for (let i = books.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [books[i], books[j]] = [books[j], books[i]];
    }
    const pt = new Intl.Collator('pt-PT', {sensitivity:'base', numeric:true});
    const booksByAuthor = [...books].sort((a,b) =>
      pt.compare(a.author,b.author) || pt.compare(a.title,b.title) || pt.compare(a.id,b.id)
    );
    const list = $('#book-list');
    if (home) {
      const collections = [...new Set(books.map(b => b.collection))].sort((a, b) => a.localeCompare(b, 'pt'));
      $('#collection').innerHTML = '<option value="">Todas</option>' + collections.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
    }
    const authorFilter = $('#catalog-author');
    // Keep the displayed bibliographic credit; index each credited coauthor separately.
    const jointCredits = new Map([
      ['Eça de Queiroz e Ramalho Ortigão', ['Eça de Queiroz', 'Ramalho Ortigão']],
    ]);
    const authorNames = b => jointCredits.get(b.author) || [b.author];
    const uniqueAuthors = entries => new Set(entries.flatMap(authorNames).filter(Boolean));
    const authors = [...uniqueAuthors(books)].sort(pt.compare);
    if (authorFilter) {
      authorFilter.replaceChildren(new Option('Todos os autores', ''),
        ...authors.map(name => new Option(name, name)));
      authorFilter.disabled = false;
    }
    const languageFilter = $('#edition-language');
    const editionLanguage = b => (b.language || '').trim().toLowerCase().split('-')[0];
    const languageLabels = {pt:'português',en:'inglês',es:'espanhol',fr:'francês',it:'italiano'};
    const count = $('#result-count');
    count.classList.remove('sr-only');
    count.classList.add('book-count','catalog-total');
    const breakdown = document.createElement('div');
    breakdown.className = 'catalog-breakdown';
    breakdown.setAttribute('aria-label','Distribuição dos livros');
    count.after(breakdown);
    const countBy = (items,key) => {
      const totals = new Map();
      for (const item of items) {
        const name = key(item);
        totals.set(name,(totals.get(name) || 0) + 1);
      }
      return totals;
    };
    const countedLanguage = item => {
      const code = editionLanguage(item);
      return Object.hasOwn(languageLabels,code) ? code : '';
    };
    const upperFirst = value => value.charAt(0).toLocaleUpperCase('pt-PT') + value.slice(1);
    const collectionFilter = $('#collection');
    const filterSelects = {language: languageFilter, collection: collectionFilter};
    const specialFilters = document.createElement('div');
    specialFilters.setAttribute('role','group');
    specialFilters.setAttribute('aria-label','Coleções especiais');
    function updateSpecials(base) {
      const chips = [...specials].map(([key,special]) => {
        const selected = key === selectedSpecial;
        const total = base.filter(book => special.books.has(book.id)).length;
        return `<li><button type="button" class="catalog-total-filter" data-special-key="${esc(key)}" aria-pressed="${selected}"${!selected && !total ? ' disabled' : ''}><span>${esc(special.title)}</span> <b>${total}</b></button></li>`;
      }).join('');
      specialFilters.innerHTML = `<div class="catalog-totals-row"><strong>Coleções especiais</strong><ul>${chips}</ul></div>`;
    }
    specialFilters.addEventListener('click', event => {
      const button = event.target.closest('button[data-special-key]');
      if (!button || button.disabled) return;
      const key = button.dataset.specialKey;
      selectedSpecial = selectedSpecial === key ? '' : key;
      render();
      $$('button[data-special-key]', specialFilters).find(el => el.dataset.specialKey === key)?.focus({preventScroll:true});
    });
    function totalsRow(title, items, kind, current) {
      const known = filterSelects[kind]?.options;
      const chips = items.map(([name,total,key]) => {
        const chosen = Boolean(key && key === current);
        const content = `<span>${esc(name)}</span> <b>${total}</b>`;
        if (!key || !known || !Array.from(known).some(o => o.value === key)) return `<li>${content}</li>`;
        return `<li><button type="button" class="catalog-total-filter" data-filter-kind="${kind}" data-filter-key="${esc(key)}" aria-pressed="${chosen}"${total === 0 && !chosen ? ' disabled' : ''}>${content}</button></li>`;
      }).join('');
      return `<div class="catalog-totals-row"><strong>${esc(title)}</strong><ul>${chips || '<li>Sem resultados</li>'}</ul></div>`;
    }
    function updateTotals(found, filtered, language, collection) {
      const authorsFound = uniqueAuthors(found).size;
      count.textContent = `${filtered ? 'Resultados: ' : ''}${found.length} ${found.length === 1 ? 'livro' : 'livros'} · ${authorsFound} ${authorsFound === 1 ? 'autor' : 'autores'}`;
      const languages = countBy(found,countedLanguage);
      const languageItems = Object.entries(languageLabels)
        .filter(([code]) => !filtered || languages.has(code) || language === code)
        .map(([code,label]) => [upperFirst(label), languages.get(code) || 0, code]);
      if (languages.has('')) languageItems.push(['Língua não indicada',languages.get(''),'']);
      const collectionCounts = countBy(found,b => b.collection || 'Coleção não indicada');
      if (collection && !collectionCounts.has(collection)) collectionCounts.set(collection,0);
      const collections = [...collectionCounts].sort(([a],[b]) => pt.compare(a,b))
        .map(([name,total]) => [name,total,name]);
      breakdown.innerHTML = totalsRow('Por língua da edição',languageItems,'language',language)
        + totalsRow('Por coleção',collections,'collection',collection);
      if (specials.size) breakdown.append(specialFilters);
    }
    breakdown.addEventListener('click', event => {
      const button = event.target.closest('button[data-filter-kind]');
      if (!button || button.disabled) return;
      const {filterKind,filterKey} = button.dataset;
      const select = filterSelects[filterKind];
      if (!select || !Array.from(select.options).some(o => o.value === filterKey)) return;
      select.value = select.value === filterKey ? '' : filterKey;
      select.dispatchEvent(new Event('change', {bubbles:true}));
      const replacement = $$('button[data-filter-kind]',breakdown).find(candidate =>
        candidate.dataset.filterKind === filterKind && candidate.dataset.filterKey === filterKey && !candidate.disabled
      );
      (replacement || select).focus({preventScroll:true});
    });
    const languageText = (b, prefix) => {
      const language = languageLabels[editionLanguage(b)];
      return language ? prefix + language : 'Língua não indicada';
    };
    const batchSize = 50;
    let results = [];
    let shown = 0;
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'button';
    more.setAttribute('aria-controls', list.id);
    const progress = document.createElement('p');
    progress.setAttribute('role', 'status');
    list.after(progress, more);

    function appendBatch(moveFocus) {
      const start = shown;
      const fragment = document.createElement('template');
      fragment.innerHTML = results.slice(start, start + batchSize).map((b, index) => `<article class="book-card">
        <a class="cover-link" href="${esc(readerUrl(b))}" aria-label="Ler ${esc(b.title)}, de ${esc(b.author)}"><img src="${esc(bookAsset(b,'thumb.jpg'))}" width="420" height="594" alt="Capa de ${esc(b.title)}" ${start + index >= 4 ? 'loading="lazy"' : 'fetchpriority="high"'}></a>
        <div><div class="eyebrow">Coleção ${esc(b.collection)}</div><${heading}><a href="${esc(readerUrl(b))}">${esc(b.title)}</a></${heading}><p class="author">${esc(b.author)}</p>
        ${home ? '' : `<p class="book-description">${catalogDescription(b)}</p>
        <p class="book-facts"><span>${esc(languageText(b, 'Edição em '))}</span><span>${b.pdfPages} páginas em PDF</span><span>Distribuição gratuita</span></p>`}
        <div class="actions"><a class="button primary" href="${esc(readerUrl(b))}">${icon('book')}${home ? 'Ler' : 'Ler o livro'}</a>${downloadButtons(b)}<button class="button quiet" data-share-book="${b.id}">${icon('share')}Partilhar</button></div>
        ${home ? '<p class="book-language">' + esc(languageText(b, 'Em ')) + '</p>' : `<p class="downloads-note">PDF · ${size(b.downloads.pdf.bytes)} &nbsp; / &nbsp; EPUB · ${size(b.downloads.epub.bytes)}</p>${episodeMarkup(b)}`}</div></article>`).join('');
      $$('[data-share-book]', fragment.content).forEach(button => button.addEventListener('click', () => share(books.find(b => b.id === button.dataset.shareBook))));
      enhanceAudioPlayers(fragment.content);
      const firstLink = fragment.content.querySelector('.cover-link');
      const coverImages=$$('.cover-link img', fragment.content);
      list.append(fragment.content);
      coverImages.forEach(image=>fitShortCover(image, true));
      shown = Math.min(start + batchSize, results.length);
      const remaining = results.length - shown;
      more.hidden = remaining === 0;
      more.style.display = remaining ? '' : 'none';
      more.textContent = 'Mostrar mais ' + Math.min(batchSize, remaining);
      progress.textContent = 'A mostrar ' + shown + ' de ' + results.length + (results.length === 1 ? ' livro encontrado.' : ' livros encontrados.');
      if (moveFocus && firstLink) firstLink.focus();
    }
    more.addEventListener('click', () => appendBatch(true));
    const heading = home ? 'h3' : 'h2';
    const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    function render() {
      const query = normalize($('#search').value.trim());
      const collection = $('#collection').value;
      const language = languageFilter?.value || '';
      const author = authorFilter?.value || '';
      const filtered = Boolean(query || collection || language || author || selectedSpecial);
      const ordered = filtered ? booksByAuthor : books;
      const matching = ordered.filter(b =>
        normalize(`${b.title} ${b.originalTitle || ''} ${b.author}${(b.authorAliases || []).map(alias => ' ' + alias).join('')} ${b.collection}`).includes(query) &&
        (!collection || b.collection === collection) &&
        (!language || editionLanguage(b) === language) &&
        (!author || authorNames(b).includes(author))
      );
      const special = specials.get(selectedSpecial);
      const found = special ? matching.filter(b => special.books.has(b.id)) : matching;
      if (specials.size) updateSpecials(matching);
      $$('audio',list).forEach(audio => audio.pause());
      results = found;
      shown = 0;
      list.replaceChildren();
      appendBatch(false);
      if (!found.length) list.innerHTML = (language && !query && !collection && !author && !selectedSpecial
        ? `<div class="empty-state">Ainda não há edições em ${esc(languageLabels[language])} no catálogo.</div>`
        : '<div class="empty-state">Não encontrámos livros com estes filtros. Experimente outra seleção ou pesquisa.</div>');
      updateTotals(found,filtered,language,collection);
    }
    $('#search').addEventListener('input', render);
    $('#collection').addEventListener('change', render);
    languageFilter?.addEventListener('change', render);
    authorFilter?.addEventListener('change', render);
    render();
    $('#share-library').addEventListener('click', () => share(null));
  }
  let sharedBook = null;
  let previousLibraryVariant = '', libraryVariant = '';
  function chooseLibraryVariant() {
    // A fixed URL per card keeps crawler metadata and the dialog image in sync.
    const options = ['01','02','03'].filter(id => id !== previousLibraryVariant);
    previousLibraryVariant = options[Math.floor(Math.random() * options.length)];
    return previousLibraryVariant;
  }
  function share(b) {
    sharedBook = b;
    if (!b) libraryVariant = chooseLibraryVariant();
    $('#share-title').textContent = b ? 'Partilhar este livro' : 'Partilhar Os Nossos Livros';
    $('#share-preview-image').src = b ? bookAsset(b,'cover.jpg') : asset(`assets/partilha-biblioteca-${libraryVariant}.jpg`);
    $('#share-preview-image').removeAttribute('width');$('#share-preview-image').removeAttribute('height');
    $('#share-preview-image').parentElement.classList.toggle('share-book-preview',Boolean(b));
    $('#share-preview-title').parentElement.hidden=Boolean(b);
    $('#share-preview-image').alt = b ? `${b.title} — ${b.author}` : 'Os Nossos Livros — Biblioteca Universal';
    $('#share-preview-title').textContent = b ? `${b.title} · ${b.author}` : 'Os Nossos Livros';
    $('#share-card-download').href = $('#share-preview-image').src;
    $('#share-card-download').download = `${b ? b.id+'-capa' : `biblioteca-universal-partilha-${libraryVariant}`}.jpg`;
    $('#share-card-download').textContent = b ? 'Guardar capa' : 'Guardar imagem de partilha';
    $('#share-position-wrap').hidden = !(b && book && b.id === book.id && pageFlip);
    $('#share-position').checked = false;
    $('#share-native').hidden = typeof navigator.share !== 'function';
    updateShare(); openDialog($('#share-dialog'));
  }
  function updateShare() {
    const b = sharedBook;
    const url = b ? canonical(b) + ($('#share-position').checked ? `?pagina=${currentPage + 1}${root.dataset.piTranslation==='pt'?'&lingua=pt':''}` : '')
      : new URL(`../partilha/${libraryVariant}/`, canonicalBase).href;
    const links = {
      WhatsApp:`https://wa.me/?text=${encodeURIComponent(url)}`,
      Facebook:`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      Telegram:`https://t.me/share/url?url=${encodeURIComponent(url)}`,
      X:`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}`,
      LinkedIn:`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      Email:`mailto:?subject=${encodeURIComponent(b ? `${b.title} — ${b.author}` : 'Os Nossos Livros')}&body=${encodeURIComponent(url)}`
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
    try { await navigator.share({url:$('#share-url').value}); }
    catch (error) { if (error.name !== 'AbortError') toast('Escolha uma das opções de partilha ou copie a ligação.'); }
  });
  function safeMarkup(html) {
    const template = document.createElement('template'); template.innerHTML = html;
    function clean(node) {
      if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
      if (node.nodeType !== Node.ELEMENT_NODE) return document.createTextNode('');
      const allowed = ['P','H1','H2','H3','H4','H5','H6','EM','I','STRONG','B','BR','A','SUP','SUB','SMALL','SPAN'];
      const el = document.createElement(allowed.includes(node.tagName) ? node.tagName.toLowerCase() : 'span');
      const id = node.getAttribute('id'); if (id && /^[\w.:-]+$/.test(id)) el.id=id;
      if (node.tagName === 'A') {const href = node.getAttribute('href') || ''; if (/^https:\/\//.test(href)) {el.href = href; el.target = '_blank'; el.rel = 'noopener noreferrer';} else if (/^#[\w.:-]+$/.test(href)) el.setAttribute('href',href);noteLink(el,href);}
      node.childNodes.forEach(child => el.append(clean(child))); return el;
    }
    const fragment = document.createDocumentFragment(); template.content.childNodes.forEach(node => fragment.append(clean(node))); return fragment;
  }
  function noteLink(link,href) {
    if (href.startsWith('#linknote-')) {link.setAttribute('role','doc-noteref');link.setAttribute('aria-label',`Ler a nota ${href.slice(10)}`);}
    if (href.startsWith('#linknoteref-')) {link.setAttribute('role','doc-backlink');link.setAttribute('aria-label',`Regressar ao texto da nota ${href.slice(13)}`);}
  }
  function tokensFrom(html) {
    const holder = document.createElement('div'); holder.append(safeMarkup(html)); const tokens = [];
    function visit(node, italic, bold=false, href='') {
      const start=tokens.length;
      if (node.nodeType === Node.TEXT_NODE) (node.textContent.match(/\s+|\S+/g) || []).forEach(text => tokens.push({text,italic,bold,href}));
      else if (node.nodeName === 'BR') tokens.push({text:'\n',br:true,italic,bold,href});
      else node.childNodes.forEach(child => visit(child,italic || node.nodeName === 'EM' || node.nodeName === 'I',bold || node.nodeName === 'STRONG' || node.nodeName === 'B',node.nodeName === 'A' ? (node.getAttribute('href') || href) : href));
      if (node.nodeType === Node.ELEMENT_NODE && node.id) {
        if (tokens.length === start) tokens.push({text:'',italic,bold,href});
        tokens[start].anchors=[...(tokens[start].anchors || []),node.id];
      }
    }
    visit(holder,false); return tokens;
  }
  function paragraph(tokens, continued, first, meta={}) {
    const p = document.createElement(meta.kind === 'heading' ? 'h2' : 'p'); if (continued) p.classList.add('continued'); if (first) p.classList.add('start-paragraph');
    if (meta.sourceParagraph !== undefined) {p.dataset.sourceParagraph=meta.sourceParagraph;p.dataset.tokenOffset=meta.tokenOffset || 0;p.dataset.legendasOffset=meta.legendasOffset || 0;}
    if (meta.kind === 'heading') p.classList.add('reading-heading');
    if (meta.kind === 'footnote') p.classList.add('reading-footnote');
    if (meta.kind === 'verse') p.classList.add('reading-verse');
    if (meta.preserveWhitespace) p.classList.add('reading-preformatted');
    if (!continued) (meta.anchors || []).forEach(id => {const target=document.createElement('span');target.id=id;p.append(target);});
    let active = p, signature = '';
    tokens.forEach(token => {
      if (token.anchors?.length) {token.anchors.forEach(id => {const target=document.createElement('span');target.id=id;p.append(target);});signature='';}
      if (token.br) {p.append(document.createElement('br'));signature='';return;}
      const next = `${token.italic}|${token.bold}|${token.href}`;
      if (next !== signature) {
        active=p;signature=next;
        if (token.href) {const a=document.createElement('a');a.setAttribute('href',token.href);noteLink(a,token.href);if (token.href.startsWith('https://')) {a.target='_blank';a.rel='noopener noreferrer';}active=active.appendChild(a);}
        if (token.bold) active=active.appendChild(document.createElement('strong'));
        if (token.italic) active=active.appendChild(document.createElement('em'));
      }
      if (active.lastChild?.nodeType === Node.TEXT_NODE) active.lastChild.data+=token.text;else active.append(document.createTextNode(token.text));
    });
    return p;
  }
  function makePage(kind) {
    const page = document.createElement('div'); page.className = `page ${kind}`;
    const inner = document.createElement('div'); inner.className = 'page-inner'; page.append(inner); return page;
  }
  async function paginate(b, fontSize=16.5) {
    await Promise.all([document.fonts.load(`${fontSize}px "Biblioteca Serif"`),document.fonts.load(`italic ${fontSize}px "Biblioteca Serif"`),document.fonts.ready]);
    const pages = []; pages.contents=[];pages.anchors={};
    function cover(filename, label) {const p = document.createElement('div');p.className = 'page cover-page';p.dataset.density = 'hard';p.innerHTML = `<img src="${asset(`books/${b.id}/${filename}`)}" alt="${label}">`;fitShortCover(p.firstElementChild);pages.push(p);}
    cover('cover.jpg',`Capa de ${esc(b.title)}`);
    const title = makePage('title-page'); $('.page-inner', title).innerHTML = `<div class="library-label">Biblioteca Universal</div><div class="series-label">Coleção ${esc(b.collection)}${b.titlePage.specialCollection ? `<br><em lang="pt-PT" style="text-transform:none;letter-spacing:normal">${esc(b.titlePage.specialCollection)}</em>` : ''}</div><div class="book-author">${esc(b.author)}</div><h2 class="book-title">${esc(b.title)}</h2><div class="book-genre">${esc(b.titlePage.genre || 'Conto')}</div><div class="title-imprint">Prazeres Interrompidos<br>${esc(b.titlePage.dateLabel)}</div>`;pages.push(title);
    const technical = makePage('technical-page'); if (b.technical.join('').length>700) technical.classList.add('technical-page-long'); const ti = $('.page-inner',technical); ti.innerHTML = '<h2>Ficha técnica</h2>';b.technical.forEach(html => {const p = document.createElement('p');p.append(safeMarkup(html));ti.append(p);});pages.push(technical);
    const measure = document.createElement('div'); measure.className = 'book'; measure.style.cssText = 'position:fixed;left:-10000px;top:0;width:420px;visibility:hidden;pointer-events:none';document.body.append(measure);
    let active, prose, inner, bodyLimit;
    function newPage(first = false) {
      active = makePage('story-page'); inner = $('.page-inner',active);
      // PageFlip rewrites the outer page's inline styles on each turn.
      inner.style.setProperty('--reader-font-size',`${fontSize}px`);
      inner.innerHTML = `<div class="running-title">${esc(b.author)} · ${esc(b.title)}</div>${first ? `<h2 class="story-heading">${esc(b.title)}</h2>` : ''}<div class="page-prose"></div><span class="folio">${pages.length + 1}</span>`;
      prose = $('.page-prose',active); prose.lang=b.language || 'pt-PT'; measure.replaceChildren(active);
      bodyLimit=Math.min(inner.getBoundingClientRect().top+555, $('.folio',inner).getBoundingClientRect().top-Math.max(24,fontSize*1.65));
      pages.push(active);
    }
    const fits = () => prose.getBoundingClientRect().bottom <= bodyLimit;
    newPage(true);
    try { for (let index=0;index<b.paragraphs.length;index++) {
      const html=b.paragraphs[index], meta={...b.paragraphMeta?.[index],sourceParagraph:index};
      if (index && index % 80 === 0) await new Promise(resolve => requestAnimationFrame(resolve));
      if (meta.kind === 'heading' && prose.childElementCount && bodyLimit - prose.getBoundingClientRect().bottom < 100) newPage();
      const tokens = tokensFrom(html); let from = 0;
      const offsets=[0];for(const token of tokens)offsets.push(offsets.at(-1)+(token.br?0:token.text.length));
      while (from < tokens.length) {
        meta.tokenOffset=from;meta.legendasOffset=offsets[from];
        // Bound the fit search before constructing long verse blocks. Rendering
        // the whole remainder on every page made repagination unnecessarily slow.
        const remaining=tokens.length-from;
        let low=1,high=Math.min(128,remaining),best=0;
        while (true) {
          const candidate=paragraph(tokens.slice(from,from+high),from>0,index===0 && from===0,meta);prose.append(candidate);
          const fit=fits();candidate.remove();
          if (!fit) {high--;break;}
          best=high;if (best===remaining) {low=high+1;break;}
          low=high+1;high=Math.min(remaining,high*2);
        }
        while (low <= high) {const n = Math.floor((low + high) / 2);const candidate = paragraph(tokens.slice(from,from + n),from > 0,index === 0 && from === 0,meta);prose.append(candidate);if (fits()) {best=n;low=n+1;}else high=n-1;candidate.remove();}
        if (!best) {if (prose.childElementCount) {newPage();continue;}throw new Error('O texto não cabe na página.');}
        // Keep whitespace on this page only if it still fits. In verse it can add lines.
        let trailing=best;
        while (from + trailing < tokens.length && /^\s+$/.test(tokens[from + trailing].text)) trailing++;
        const fragment=count=>paragraph(tokens.slice(from,from + count),from > 0,index === 0 && from === 0,meta);
        const block=fragment(trailing);
        prose.append(block);
        if(trailing!==best && !fits()) block.replaceWith(fragment(best));
        else best=trailing;
        from += best; if (from < tokens.length) {newPage();if (pages.length % 16 === 0) await new Promise(resolve => requestAnimationFrame(resolve));}
      }
    }} finally {measure.remove();}
    // Replacing a measured page detaches it; the array retains the full sequence.
    // Index the finished pages, since a reference can occur halfway through a
    // paragraph that continues over several pages.
    pages.forEach((page,index) => page.querySelectorAll('[id]').forEach(target => {pages.anchors[target.id]=index;}));
    pages.locations=pages.map(page => $$('[data-source-paragraph]',page).map(p => ({paragraph:Number(p.dataset.sourceParagraph),offset:Number(p.dataset.tokenOffset)})));
    pages.contents=(b.contents || []).map(entry => [entry.title,pages.locations.findIndex(blocks => blocks.some(block => block.paragraph===entry.paragraph && block.offset===0))]).filter(([,index]) => index>=0);
    cover('back.jpg','Contracapa ilustrada');
    return pages;
  }

  // Only inventoried, active titles. A validated edition's own #idioma always wins.
  const pendingTranslation = new Set(["don-quijote","traite-sur-la-tolerance","histoire-des-treize","genie-du-christianisme","the-hammer-of-god","the-mission-of-jane","markheim","pansies","the-sign-of-the-broken-sword","the-wrong-shape","a-case-of-identity","a-descent-into-the-maelstrom","the-purloined-letter","the-ring-of-thoth","the-maltese-cat","the-descent-of-man","the-five-orange-pips","the-other-two","the-sins-of-prince-saradine","the-blue-cross","grace","the-secret-garden","an-ivy-spray-and-ladies-slippers","the-queer-feet","a-walking-delegate","the-adventure-of-the-blue-carbuncle","the-adventure-of-the-noble-bachelor","expiation","the-adventure-of-the-engineers-thumb","the-three-strangers","a-shropshire-lad","a-scandal-in-bohemia","each-in-his-own-tongue","the-ladys-maids-bell","the-poems-of-sappho","the-red-headed-league","the-man-with-the-twisted-lip","o-estranho-caso-de-benjamin-button","an-imaginative-woman","the-boscombe-valley-mystery","the-adventure-of-the-beryl-coronet","the-adventure-of-the-speckled-band","water-lilies","the-adventure-of-the-copper-beeches","tao-teh-king","will-o-the-mill","the-withered-arm","sobre-a-brevidade-da-vida","poppies-and-wheat","interlopers-at-the-knap","the-bridge-builders","may-flowers","little-button-rose","prometheus-bound","the-gold-bug","old-lady-lloyd","the-dead","canto-de-mim-mesmo","how-the-two-ivans-quarrelled","monday-or-tuesday","sobre-a-amizade","white-nights","a-letter-concerning-toleration","the-importance-of-being-earnest","the-treasure-of-franchard","o-tesouro","romeu-e-julieta","alice-no-pais-das-maravilhas","the-virgin-and-the-gipsy","symposium","the-kreutzer-sonata","elogio-da-loucura","arte-de-amar","a-estepe","o-duelo","notes-from-the-underground","o-grande-gatsby","o-homem-invisivel","poor-folk","consequencias-economicas-da-paz","a-ilha-do-tesouro","niels-lyhne","o-agente-secreto","my-own-story","robin-dos-bosques","rei-artur-e-os-seus-cavaleiros","the-fifteen-decisive-battles-of-the-world","little-women","ulysses","viagens-de-marco-polo"]);
  function mountPendingLanguage(book) {
    if (!pendingTranslation.has(book.id) || !/^(?:en|es|fr|it)(?:-|$)/.test(book.language) || $('#idioma')) return;
    const bar=$('.pi-player-lower');
    if (!bar || !bar.querySelector('.pi-player-tools')) return;
    const label=document.createElement('label');
    label.lang='pt-PT';label.className='pi-player-language-bar';
    const name=document.createElement('span');name.textContent='Língua';
    const select=document.createElement('select');select.id='pi-idioma-pendente';
    select.setAttribute('aria-label','Língua de leitura');
    select.append(new Option('Original','original'),new Option('Português','pt'));
    label.append(name,select);bar.classList.add('pi-player-lower-language');
    bar.insertBefore(label,bar.querySelector('.pi-player-tools'));
    const modal=document.createElement('dialog');modal.lang='pt-PT';modal.className='pi-em-breve';
    modal.setAttribute('aria-labelledby','pi-em-breve-title');
    const heading=document.createElement('h2');heading.id='pi-em-breve-title';heading.textContent='Em breve…';
    const info=document.createElement('p');info.textContent='A leitura em português ainda não está disponível para este livro.';
    const close=document.createElement('button');close.type='button';close.className='button small';close.textContent='Voltar ao livro';
    close.addEventListener('click',()=>modal.close());
    modal.addEventListener('close',()=>select.focus({preventScroll:true}));
    modal.append(heading,info,close);
    ($('#reader-surface') || document.body).append(modal);
    select.addEventListener('change',()=>{
      if(select.value!=='pt')return;
      select.value='original';
      if(!modal.open)modal.showModal();
      close.focus({preventScroll:true});
    });
    const css=document.createElement('style');css.textContent=`
     .pi-player-language-bar{display:inline-flex;align-items:center;gap:6px;color:inherit;font-size:.83rem;white-space:nowrap;flex-shrink:0}
     .pi-player-language-bar select{font:inherit;font-weight:600;min-height:32px;max-width:118px;padding:4px 5px;color:#fff8ee;background:#694456;border:1px solid #a48a95;border-radius:7px;cursor:pointer}
     .pi-player-language-bar select:focus-visible{outline:2px solid #ffe1a0;outline-offset:2px}
     @media(max-width:720px){.pi-player-language-bar>span{display:none}.pi-player-language-bar select{min-height:34px}}
     @media(max-width:425px){.pi-player-lower-language .pi-player-tools{font-size:0;gap:0}.pi-voz--integrado .pi-player-lower-language .pi-player-pages button{padding-inline:3px}.pi-player-lower-language .pi-player-language-bar select{max-width:95px;font-size:.78rem}}
    
      .pi-em-breve{border:1px solid #d6c6c5;border-radius:12px;background:#fffdf7;color:#352730;padding:1.1rem;width:min(330px,calc(100% - 32px));margin:auto;box-shadow:0 6px 18px #30132436}
      .pi-em-breve h2{margin:0 0 .4rem}.pi-em-breve p{margin:0 0 .8rem}.pi-em-breve::backdrop{background:#261a2480}
    `;document.head.append(css);
  }

  async function reader() {
    const edition = $('#idioma');
    const entrada = new URLSearchParams(location.search);
    const traduzido = Boolean(edition && entrada.get('lingua')==='pt');
    if (traduzido) root.dataset.piTranslation='pt';
    book = await getJSON(`books/${root.dataset.book}/data.json`);
    if (traduzido) {
      try {
        const pt = await getJSON(`books/${root.dataset.book}/portugues.json?v=${edition.dataset.version}`);
        if (!Array.isArray(pt) || pt.length!==book.paragraphs.length || !pt.every(x=>typeof x==='string' && x.trim())) throw Error('Tradução indisponível');
        book = {...book, language:'pt-PT', paragraphs:pt};
      } catch {
        // Never load original content with the Portuguese highlight key.
        const url=new URL(location.href);
        url.searchParams.delete('lingua');url.searchParams.delete('ancora');url.searchParams.set('traducao','indisponivel');
        location.replace(url.href);
        return;
      }
    }
    if (edition) {
      edition.value=traduzido?'pt':'original';
      if (entrada.get('traducao')==='indisponivel') {
        toast('A tradução não carregou. Foi aberto o original.');
        const url=new URL(location.href);url.searchParams.delete('traducao');
        history.replaceState(null,'',url.href);
      }
    }
    const progressKey=`pi-book-${book.id}${traduzido?'-pt':''}`;
    enhanceAudioPlayers();
    $('#reader-title').textContent = book.title; $('#reader-author').textContent = book.author;
    $('#reader-downloads').innerHTML = downloadButtons(book);
    $('#share-book').addEventListener('click', () => share(book));
    $$('[data-catalog-link]').forEach(a => {a.href = asset(embed ? '?embed=1' : './');});
    $$('[data-open-book]').forEach(a => {a.href = canonical(book)+(traduzido?'?lingua=pt':'');});
    let readerFontSize=16.5, changingFont=false;
    try {const saved=Number(localStorage.getItem(`pi-book-font-${book.id}`));if (saved>=13.5 && saved<=24) readerFontSize=saved;} catch {}
    if (traduzido) $('#text-content').lang='pt-PT';
    let pages = await paginate(book,readerFontSize);pageCount = pages.length;
    const holder = $('#book'); holder.replaceChildren(...pages); $('#reader-loading').hidden = true; $('#reader-ui').hidden = false;
    const viewport = $('#book-viewport'), stage = $('#book-stage');
    let portrait = false, savedPage = 0, initial = true;
    try {savedPage = Number(localStorage.getItem(progressKey)) || 0;} catch {}
    const requested = Number(new URLSearchParams(location.search).get('pagina'));
    let initialPage = requested > 0 ? Math.min(pageCount - 1,Math.floor(requested) - 1) : 0;
    if (edition) {
      const anchor=entrada.get('ancora');
      if(anchor==='fim')initialPage=pageCount-1;
      else if(anchor!==null && /^\d+$/.test(anchor)){
        const index=pages.locations.findIndex(blocks=>blocks.some(b=>b.paragraph===Number(anchor)));
        if(index!==-1)initialPage=index;
      }
      edition.addEventListener('change',()=>{
        const url=new URL(location.href);
        const selected=getSelection()?.anchorNode?.parentElement?.closest('[data-source-paragraph]');
        const onPage=pages.locations[currentPage]||[];
        const p=Number(selected?.dataset.sourceParagraph);
        const at=selected && (selected.closest('#text-content') || onPage.some(x=>x.paragraph===p)) ? p : onPage[0]?.paragraph;
        url.searchParams.delete('ancora');url.searchParams.set('pagina',currentPage+1);
        if(currentPage===pageCount-1)url.searchParams.set('ancora','fim');
        else if(Number.isInteger(at))url.searchParams.set('ancora',String(at));
        if(edition.value==='pt')url.searchParams.set('lingua','pt');else url.searchParams.delete('lingua');
        window.speechSynthesis?.cancel();location.assign(url.href);
      });
    }
    const surface=$('#reader-surface');
    const onMobile=()=>matchMedia('(pointer:coarse)').matches || matchMedia('(max-width:669px)').matches;
    let scaleFrame=0,lastWidth=-1,lastScale=-1;
    // Keep the settled mobile cover outside PageFlip's transformed layers.
    const stillCoverStyle=document.createElement('style');
    stillCoverStyle.textContent=`
      .pi-still-cover{position:absolute;z-index:3;top:0;height:100%;display:block;object-fit:contain;pointer-events:none;background:#fffdf7}
      .pi-still-cover[hidden]{display:none}
      .book-stage.pi-stage-cover-isolated{opacity:0}
    `;
    document.head.append(stillCoverStyle);
    const stillCover=document.createElement('img');
    stillCover.alt='';
    stillCover.setAttribute('aria-hidden','true');
    stillCover.className='pi-still-cover';
    stillCover.hidden=true;
    viewport.append(stillCover);
    function syncStillCover(nextState){
      const original=pages[0]?.querySelector('img');
      if(original && stillCover.getAttribute('src')!==original.getAttribute('src')){
        stillCover.src=original.src;
        fitShortCover(stillCover);
      }
      const state=typeof nextState==='string'?nextState:pageFlip?.getState();
      const visible=Boolean(onMobile() && portrait && currentPage===0 && state==='read' &&
        original && stillCover.complete && stillCover.naturalWidth>0);
      stillCover.style.left=stage.style.left;
      stillCover.style.width=(420*lastScale)+'px';
      stillCover.hidden=!visible;
      stage.classList.toggle('pi-stage-cover-isolated',visible);
    }
    stillCover.addEventListener('load',syncStillCover);
    stillCover.addEventListener('error',syncStillCover);

    function scheduleScale(){if(!scaleFrame)scaleFrame=requestAnimationFrame(()=>{scaleFrame=0;setScale();});}
    function setScale() {
      const width = viewport.clientWidth;
      if(width<1)return;
      const desiredPortrait = width < 670;
      const naturalWidth = desiredPortrait ? 420 : 840;
      const expanded=readingWindow || Boolean(document.fullscreenElement);
      let scale = expanded ? width / naturalWidth : Math.min(1.25,width / naturalWidth);
      if(expanded){
        const surfaceHeight=surface.clientHeight || window.innerHeight;
        const controls=$('#pi-voz.pi-voz--integrado');
        const panelHeight=controls && surface.contains(controls) ? controls.getBoundingClientRect().height+18 : $('.reader-controls').getBoundingClientRect().height;
        scale=Math.min(scale,Math.max(1,surfaceHeight-panelHeight-38)/594);
      }
      if(width!==lastWidth || scale!==lastScale){
        lastWidth=width;lastScale=scale;
        stage.style.width=`${naturalWidth}px`;stage.style.transform=`scale(${scale})`;stage.style.left=`${Math.max(0,(width-naturalWidth*scale)/2)}px`;viewport.style.height=`${594*scale}px`;
      }
      if (pageFlip && portrait !== desiredPortrait) {
        const index = currentPage; pageFlip.destroy();
        const replacement = document.createElement('div');replacement.id = 'book';replacement.className = 'book';stage.replaceChildren(replacement);
        replacement.append(...pages.map(p => p.cloneNode(true))); startFlip(replacement,desiredPortrait,index);
      }
      portrait = desiredPortrait;
      syncStillCover();
    }
    function startFlip(el,isPortrait,startPage) {
      portrait=isPortrait;
      pageFlip = new St.PageFlip(el,{width:420,height:594,size:'fixed',showCover:true,usePortrait:true,startPage,drawShadow:true,maxShadowOpacity:.2,flippingTime:matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 550,autoSize:false,mobileScrollSupport:false,useMouseEvents:true,clickEventForward:true,showPageCorners:true,disableFlipByClick:false});
      pageFlip.on('flip',event => updatePage(event.data));
      pageFlip.on('changeState',({data})=>syncStillCover(data));
      pageFlip.loadFromHTML($$('.page',el));
      updatePage(startPage);
    }
    function updatePage(index) {
      currentPage = Math.max(0,Math.min(pageCount - 1,index));
      $('#page-number').value = currentPage + 1;$('#page-number').max = pageCount;$('#page-total').textContent = pageCount;
      ['#previous-page','#previous-page-side'].forEach(id => {if ($(id)) $(id).disabled = currentPage === 0;});
      ['#next-page','#next-page-side'].forEach(id => {if ($(id)) $(id).disabled = currentPage >= pageCount - 1;});
      $('#page-announcement').textContent = `Página ${currentPage + 1} de ${pageCount}`;
      syncStillCover();
      if (!initial) {try {localStorage.setItem(progressKey,String(currentPage));} catch {}}
      const params = new URLSearchParams(location.search); if(edition)params.delete('ancora'); if (currentPage > 0) params.set('pagina',currentPage + 1);else params.delete('pagina');
      try {history.replaceState(null,'',`${location.pathname}${params.size ? '?'+params : ''}`);} catch {}
    }
    setScale(); startFlip(holder,portrait,initialPage); initial=false;
    const readerSize=new ResizeObserver(scheduleScale);readerSize.observe(surface);
    const audioBar=$('#pi-voz');if(audioBar)readerSize.observe(audioBar);
    window.addEventListener('resize',scheduleScale);
    document.addEventListener('fullscreenchange',scheduleScale);
    const jump = index => {const target=Math.max(0,Math.min(pageCount-1,index));pageFlip.turnToPage(target);updatePage(target);};
    function highlight(target) {
      if (!target) return;
      const visible=target.matches('span:empty') ? target.nextElementSibling || target.parentElement : target;
      visible.classList.add('note-highlight');visible.setAttribute('tabindex','-1');visible.focus({preventScroll:true});
      setTimeout(() => visible.classList.remove('note-highlight'),3000);
    }
    stage.addEventListener('click', event => {const a=event.target.closest('a[href^="#"]');if (!a) return;const id=a.getAttribute('href').slice(1),index=pages.anchors[id];if (index!==undefined) {event.preventDefault();event.stopPropagation();jump(index);highlight(stage.querySelector(`[id="${id}"]`));}},true);
    ['#previous-page','#previous-page-side'].forEach(id => $(id)?.addEventListener('click', () => pageFlip.flipPrev()));
    ['#next-page','#next-page-side'].forEach(id => $(id)?.addEventListener('click', () => pageFlip.flipNext()));
    $('#page-form').addEventListener('submit', event => {event.preventDefault();jump((Number($('#page-number').value) || 1) - 1);});
    $('#page-number').addEventListener('change', () => jump((Number($('#page-number').value) || 1) - 1));
    document.addEventListener('keydown', event => {if ($('dialog[open]') || /INPUT|SELECT|TEXTAREA|AUDIO/.test(event.target.tagName) || event.altKey || event.ctrlKey || event.metaKey) return;if (event.key === 'ArrowRight') {event.preventDefault();pageFlip.flipNext();}if (event.key === 'ArrowLeft') {event.preventDefault();pageFlip.flipPrev();}});
    if (savedPage > 0 && savedPage < pageCount && !requested) {$('#resume-banner').hidden=false;$('#resume-label').textContent = `Continuar a leitura na página ${savedPage + 1}?`;$('#resume-reading').addEventListener('click', () => {jump(savedPage);$('#resume-banner').hidden=true;});$('#dismiss-resume').addEventListener('click', () => {$('#resume-banner').hidden=true;});}
    const fullscreenButton=$('#fullscreen');
    const normal=document.createElement('button');normal.type='button';normal.className='button small';normal.textContent='Vista normal';
    $('.reader-tools').append(normal);
    let normalScroll=0;
    function updateFullscreenButtons(){
      normal.hidden=!readingWindow;
      fullscreenButton.hidden=readingWindow && onMobile();
    }
    function changeReadingWindow(next){
      const params=new URLSearchParams(location.search);
      if(next){normalScroll=window.scrollY;params.set('ecra','inteiro');}
      else params.delete('ecra');
      readingWindow=next;
      document.body.classList.toggle('reading-window',next);
      history.replaceState(null,'',`${location.pathname}${params.size?'?'+params:''}`);
      updateFullscreenButtons();syncStillCover();scheduleScale();
      window.scrollTo({top:next?0:normalScroll,behavior:'instant'});
      (next?normal:fullscreenButton).focus({preventScroll:true});
    }
    normal.addEventListener('click',async ()=>{
      try{if(document.fullscreenElement)await document.exitFullscreen();}catch{}
      changeReadingWindow(false);
    });
    fullscreenButton.addEventListener('click',async ()=>{
      if(onMobile()){changeReadingWindow(!readingWindow);return;}
      if(!readingWindow){
        const url=new URL(location.href);url.searchParams.set('ecra','inteiro');url.searchParams.set('pagina',currentPage+1);url.searchParams.delete('embed');
        window.open(url.href,'_blank','noopener');return;
      }
      try{if(document.fullscreenElement)await document.exitFullscreen();else await surface.requestFullscreen({navigationUI:'hide'});}
      catch{toast('O leitor já ocupa toda a janela.');}
    });
    window.addEventListener('resize',updateFullscreenButtons);
    updateFullscreenButtons();
    if(readingWindow && !onMobile() && navigator.userActivation?.isActive && document.fullscreenEnabled){
      surface.requestFullscreen({navigationUI:'hide'}).catch(()=>{});
    }
    const text = $('#text-content');text.replaceChildren();const heading=document.createElement('h2');heading.textContent=book.title;text.append(heading);book.paragraphs.forEach((html,index) => {const fragment=safeMarkup(html);(book.paragraphMeta?.[index]?.anchors || []).forEach(id => {const target=document.createElement('span');target.id=id;fragment.prepend(target);});const block=document.createElement('div');block.dataset.sourceParagraph=index;if (book.paragraphMeta?.[index]?.kind==='verse') block.className='reading-verse'+(book.paragraphMeta[index].preserveWhitespace?' reading-preformatted':'');else {block.className='pi-text-block';block.style.display='contents';}block.append(fragment);text.append(block);});
    text.addEventListener('click',event => {const a=event.target.closest('a[href^="#"]');if (!a) return;const target=text.querySelector(`[id="${a.getAttribute('href').slice(1)}"]`);if (target) {event.preventDefault();target.scrollIntoView({block:'start'});highlight(target);}});
    $('#text-mode').addEventListener('click', () => openDialog($('#text-dialog')));
    let fontSize = 20;$('#font-smaller').addEventListener('click', () => {fontSize=Math.max(16,fontSize-2);text.style.fontSize=fontSize+'px';});$('#font-larger').addEventListener('click', () => {fontSize=Math.min(32,fontSize+2);text.style.fontSize=fontSize+'px';});
    function refreshContents() {
      const entries = [['Capa',0],['Folha de rosto',1],['Ficha técnica',2],[book.title,3],...pages.contents,['Contracapa',pageCount - 1]];
      $('#contents-list').innerHTML = entries.map(([name,index]) => `<button data-page="${index}"><span>${esc(name)}</span><span>${index + 1}</span></button>`).join('');
      $$('#contents-list button').forEach(button => button.addEventListener('click', () => {jump(Number(button.dataset.page));$('#contents-dialog').close();}));
    }
    function fontControls() {
      $('#reader-font-smaller').disabled=changingFont || readerFontSize<=13.5;
      $('#reader-font-larger').disabled=changingFont || readerFontSize>=24;
      $('#reader-font-value').textContent=`${Math.round(readerFontSize/16.5*100)}%`;
    }
    async function changeFont(delta) {
      if (changingFont) return;
      const next=Math.max(13.5,Math.min(24,readerFontSize+delta));if (next===readerFontSize) return;
      const previousIndex=currentPage, location=pages.locations[currentPage]?.[0], atBack=currentPage===pageCount-1;
      changingFont=true;fontControls();$('#reader-surface').setAttribute('aria-busy','true');
      $('#reader-font-status').textContent='A ajustar a letra e o índice…';
      try {
        const updated=await paginate(book,next);
        let destination=atBack ? updated.length-1 : Math.min(previousIndex,updated.length-1);
        if (location) {for (let index=3;index<updated.locations.length;index++) {if (updated.locations[index].some(block => block.paragraph===location.paragraph && block.offset<=location.offset)) destination=index;}}
        pageFlip.destroy();pageFlip=null;
        pages=updated;pageCount=pages.length;readerFontSize=next;
        const replacement=document.createElement('div');replacement.id='book';replacement.className='book';replacement.append(...pages);stage.replaceChildren(replacement);
        setScale();startFlip(replacement,portrait,destination);refreshContents();
        $('#resume-banner').hidden=true;
        try {localStorage.setItem(`pi-book-font-${book.id}`,String(readerFontSize));} catch {}
        $('#reader-font-status').textContent=`Letra a ${Math.round(readerFontSize/16.5*100)}%. Índice atualizado: ${pageCount} páginas.`;
      } catch (error) {console.error(error);toast('Não foi possível ajustar a letra. A leitura foi mantida.');$('#reader-font-status').textContent='Não foi possível ajustar a letra.';}
      finally {changingFont=false;fontControls();$('#reader-surface').removeAttribute('aria-busy');}
    }
    refreshContents();fontControls();
    $('#reader-font-smaller').addEventListener('click',() => changeFont(-1.5));
    $('#reader-font-larger').addEventListener('click',() => changeFont(1.5));
    $('#contents').addEventListener('click', () => openDialog($('#contents-dialog')));
    // Non-sensitive diagnostics for editorial checks; no visitor data is transmitted.
    window.bibliotecaReader = {book, get pages(){return pages;}, get currentPage(){return currentPage;}, jump, get pageCount(){return pageCount;}};
    if(!traduzido&&/^(?:en|es|fr|it)(?:-|$)/i.test(book.language)){
      const legends=document.createElement('script');legends.src=asset('legendas.js?v=20261214a');
      legends.onload=()=>window.piMontarLegendas?.(book,edition?.dataset.version?()=>getJSON(`books/${book.id}/portugues.json?v=${edition.dataset.version}`):null);
      document.head.append(legends);
    }
    if(!edition)mountPendingLanguage(book);
  }
  const run = root.dataset.view === 'reader' ? reader : catalog;
  run().catch(error => {
    console.error(error);
    const target = $('#reader-loading') || $('#book-list');
    target.innerHTML = '<div class="reader-error"><p>Não foi possível carregar o livro. Tente atualizar a página.</p><button class="button" id="retry-load">Tentar novamente</button></div>';
    $('#retry-load')?.addEventListener('click', () => location.reload());
  });
})();
