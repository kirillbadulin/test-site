'use strict';
(() => {
  const { products, categories, documents, services = [], solutions = [], projects = [] } = window.DOLYA;
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const $ = s => document.querySelector(s);
  const escape = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths = {
    arrow:'M4 12h15M13 5l7 7-7 7', down:'M12 4v16M5 13l7 7 7-7', close:'M6 6l12 12M6 18 18 6',
    search:'M20 20l-5-5M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14', menu:'M4 6h16M4 12h16M4 18h16',
    external:'M14 3h7v7M21 3 11 13M10 4H4v16h16v-6', file:'M7 3h7l4 4v14H7zM14 3v5h4M10 12h5M10 16h5',
    compare:'M8 5v14M16 3v18M4 9l4-4 4 4M12 15l4 4 4-4', check:'M5 12l4 4L20 5',
    info:'M12 10v7M12 7v.1M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20',
    truck:'M3 6h12v12H3zM15 10h4l3 4v4h-7M7 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
    pressure:'M12 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 11l4-4M8 22h8M6 11h1M17 11h1M12 5v1',
    nozzle:'M4 7h11v10H4zM15 9h4v6h-4M2 9v6M21 8l2-2M21 12h2M21 16l2 2M7 7v10M11 7v10',
    hose:'M18 13a6 6 0 1 0-6 6M15 13a3 3 0 1 0-3 3M12 19h5c4 0 5-3 5-6V9M20 5h4v4h-4z',
    tool:'M14 3a6 6 0 0 0-7 8L2 17l5 5 6-6a6 6 0 0 0 8-7l-4 3-4-4z',
    home:'M2 11 12 3l10 8M5 10v11h14V10M9 21v-7h6v7',
    water:'M12 2c0 0-7 8-7 13a7 7 0 0 0 14 0c0-5-7-13-7-13M8 14c0 3 2 5 4 5',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    download:'M12 3v12M7 10l5 5 5-5M4 17v4h16v-4'
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name] || paths.grid}"/></svg>`;
  const hydrateIcons = root => root.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  const restore = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  let comparison = restore('dolya-comparison', []);
  if (!Array.isArray(comparison)) comparison = [];
  comparison = comparison.filter(id => products.some(p => p.id === id && p.compare)).slice(0,3);
  let category = categories.some(c => c.id === params.get('category')) ? params.get('category') : 'all';
  let task = 'all';
  let query = params.get('q') || '';
  let toastTimer;
  const toast = message => { $('#toast').textContent = message; $('#toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3500); };
  const productURL = p => `product.html?id=${encodeURIComponent(p.id)}`;
  const sourceURL = p => p.document ? `${documents[p.document].file}#page=${p.page || 1}` : p.source;
  const normalize = v => String(v).toLowerCase().replaceAll('ё','е');
  const matches = (p, text) => normalize([p.name,p.type,p.description,p.badge,...p.specs.flat()].join(' ')).includes(normalize(text.trim()));
  const metricHTML = p => `<div class="card-metrics">${p.metrics.map(m => `<div><strong>${escape(m[0])}</strong><small>${escape(m[1])}</small></div>`).join('')}</div>`;
  const photoClass = p => ['mvu-631228','mvu-sitrak','covers','uvt','uvd-hot'].includes(p.id) ? 'photo-scene' : '';

  $('#site-header').innerHTML = `<div class="utility-bar"><div class="wrap"><span>ДОЛЯ / ТЕХНОЛОГИИ ВЫСОКОГО ДАВЛЕНИЯ</span><div class="utility-location"><span>БЕЛАРУСЬ · РОССИЯ</span><a href="tel:+375173671707">+375 17 367 17 07</a></div></div></div><header class="header"><div class="wrap"><a class="logo" href="index.html" aria-label="ДОЛЯ — главная"><img src="assets/logo.png" alt="ДОЛЯ"><span class="logo-note">Производство<br>и сервис</span></a><nav class="header-nav" id="main-navigation" aria-label="Главная навигация"><a class="${page==='catalog'||page==='product'?'active':''}" href="catalog.html">Каталог</a><a class="${page==='solutions'?'active':''}" href="solutions.html">Решения</a><a href="index.html#production">Производство</a><a class="${page==='service'?'active':''}" href="service.html">Сервис</a><a class="${page==='procurement'||page==='documents'?'active':''}" href="procurement.html">Заказчикам и закупкам</a><a class="${page==='services'?'active':''}" href="services.html">Услуги</a></nav><div class="header-tools"><button class="icon-button" data-open-search aria-label="Поиск оборудования">${icon('search')}</button><button class="button primary header-cta" data-request="Подбор оборудования">Подбор по ТЗ ${icon('arrow')}</button><button class="icon-button mobile-toggle" aria-label="Открыть меню" aria-controls="main-navigation" aria-expanded="false">${icon('menu')}</button></div></div></header>`;
  $('#site-footer').innerHTML = `<footer class="footer"><div class="wrap footer-layout"><div class="footer-brand"><a class="footer-logo" href="index.html"><img src="assets/logo.png" alt="ДОЛЯ"></a><p>Техника и технологии высокого давления.<br>Производство, подбор исполнения и сервис.</p></div><div><h3>Оборудование и материалы</h3><div class="footer-links"><a href="catalog.html">Каталог</a><a href="solutions.html">Решения</a><a href="index.html#production">Производство</a><a href="documents.html">Технические материалы</a></div></div><div><h3>Сервис и заказчикам</h3><div class="footer-links"><a href="service.html">Сервис</a><a href="procurement.html">Заказчикам и закупкам</a><a href="services.html">Услуги</a><a href="projects.html">Проекты</a></div></div><div class="footer-contact"><h3>Обсудить рабочую задачу</h3><a href="tel:+375173671707">+375 17 367 17 07</a><a class="email" href="mailto:info@dolya.com">info@dolya.com</a><p>Контакты опубликованы на dolya.com.</p></div></div><div class="wrap footer-bottom"><span>Предварительный дизайн-прототип · 2026. Отправка заявок не подключена.</span><a href="https://www.dolya.com/" target="_blank" rel="noopener">Действующий сайт компании ↗</a></div></footer>`;
  $('#design-tools').innerHTML = `<div class="palette-tools" role="group" aria-label="Цветовая концепция"><a href="review.html" title="Сравнить варианты">Цветовые варианты</a><button class="palette-option" data-palette="blue2" aria-label="Тёмно-синий и синий логотипа" title="Синий v2"></button><button class="palette-option" data-palette="orange2" aria-label="Тёмно-синий и оранжевый" title="Синий + оранжевый v2"></button><button class="palette-option" data-palette="graphite2" aria-label="Графит и синий логотипа" title="Графит + синий v2"></button><span>|</span><button class="palette-option" data-palette="blue" aria-label="Ледяной голубой (v1)" title="v1: синий"></button><button class="palette-option" data-palette="orange" aria-label="Оранжевый (v1)" title="v1: оранжевый"></button><button class="palette-option" data-palette="graphite" aria-label="Зелёный (v1)" title="v1: зелёный"></button></div>`;
  const PALETTES = ['blue','orange','graphite','blue2','orange2','graphite2'];
  const FIXED_PALETTE = window.DOLYA_FIXED_PALETTE;
  const setPalette = value => { const choice = PALETTES.includes(value) ? value : 'blue2'; document.documentElement.dataset.palette = choice; store('dolya-palette', choice); document.querySelectorAll('.palette-option').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.palette===choice))); };
  setPalette(FIXED_PALETTE || params.get('palette') || restore('dolya-palette','blue2'));
  if (FIXED_PALETTE || window.DOLYA_CLIENT || params.get('shot')) $('#design-tools').innerHTML = '';
  if (window.DOLYA_CLIENT) {
    const paletteNames = {blue2:'Вариант 1 · Синий логотипа', orange2:'Вариант 2 · Синий + оранжевый', graphite2:'Вариант 3 · Графит + синий'};
    const choice = document.documentElement.dataset.palette;
    const bar = document.createElement('div');
    bar.className = 'variant-bar';
    bar.innerHTML = `<span>${paletteNames[choice] || ''}</span><a href="../index.html">К выбору вариантов</a>`;
    document.body.append(bar);
  }

  function productCard(p) {
    return `<article class="product-card"><a class="product-image" href="${productURL(p)}" aria-label="${escape(p.name)} — карточка"><span class="product-badge">${escape(p.badge)}</span><img class="${photoClass(p)}" src="${p.image}" alt="${escape(p.name)} — изображение из каталога или иллюстрация серии" loading="lazy"></a><div class="product-body"><div class="product-type">${escape(p.type)}</div><h3><a href="${productURL(p)}">${escape(p.name)}</a></h3><p>${escape(p.tagline)}</p>${metricHTML(p)}</div><div class="product-foot"><a class="text-link" href="${productURL(p)}">Характеристики ${icon('arrow')}</a>${p.compare?`<button class="compare-add ${comparison.includes(p.id)?'selected':''}" data-compare="${p.id}" aria-pressed="${comparison.includes(p.id)}">${icon(comparison.includes(p.id)?'check':'compare')} Сравнить</button>`:`<a class="text-link" href="${escape(sourceURL(p))}" target="_blank" rel="noopener">Источник ${icon('file')}</a>`}</div></article>`;
  }
  function documentCard(doc, selected) {
    const file = selected && selected.document ? `${doc.file}#page=${selected.page || 1}` : doc.file;
    return `<article class="document-card"><div class="document-card-top"><div class="pdf-icon">PDF</div><span>Опубликованный каталог · ${doc.year}</span></div><h3>${escape(doc.name)}</h3><p>${escape(doc.description)}</p><div class="document-meta"><span>${doc.pages}</span><span>${doc.size}</span><span>${selected && selected.document ? `Изделие: стр. ${selected.page}` : 'Данные каталога 2025'}</span></div><a class="text-link" href="${file}" target="_blank" rel="noopener">Открыть PDF ${icon('external')}</a></article>`;
  }
  function updateCompare() {
    store('dolya-comparison', comparison);
    document.querySelectorAll('[data-compare]').forEach(b => {const active=comparison.includes(b.dataset.compare); b.classList.toggle('selected',active); b.setAttribute('aria-pressed',String(active)); if(b.classList.contains('compare-add')) b.innerHTML=`${icon(active?'check':'compare')} Сравнить`;});
    let bar=$('.compare-bar');
    if(!comparison.length){bar?.remove();return;}
    if(!bar){bar=document.createElement('div');bar.className='compare-bar';document.body.append(bar);}
    bar.innerHTML=`<span>В сравнении: ${comparison.length} ${comparison.length===1?'модель':'модели'}</span><button class="button primary" data-show-comparison ${comparison.length<2?'disabled':''}>Сравнить ${icon('arrow')}</button><button class="icon-button" data-clear-comparison aria-label="Очистить сравнение">${icon('close')}</button>`;
  }
  function download(text, name) {
    const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function parameterText(p) {
    return [`ДОЛЯ — сводка опубликованных параметров`,p.name,p.type,'',...p.specs.map(([k,v])=>`${k}: ${v}`),'',`Источник: ${p.document ? documents[p.document].name+' — каталог 2025, стр. '+p.page : p.source}`,`Примечание: ${p.note}`,'','Сводка прототипа. Не заменяет паспорт и согласованную комплектацию.'].join('\n');
  }
  function openModal(title, content, wide=false) {
    const previous=$('#overlay-root dialog');if(previous)previous.close();
    $('#overlay-root').innerHTML=`<dialog class="modal ${wide?'modal-wide':''}" aria-labelledby="dialog-title"><div class="modal-header"><h2 id="dialog-title">${escape(title)}</h2><button class="icon-button" data-close-modal aria-label="Закрыть окно">${icon('close')}</button></div><div class="modal-body">${content}</div></dialog>`;
    const modal=$('#overlay-root dialog');modal.showModal();
    modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
    return modal;
  }
  function openRequest(subject) {
    const modal=openModal('Подготовить технический запрос',`<p class="modal-intro">Опишите задачу и необходимые параметры. Запрос можно сохранить для обсуждения с изготовителем.</p><form id="request-form"><div class="request-grid"><label class="form-field wide">Предмет запроса<input name="subject" required value="${escape(subject)}"></label><label class="form-field">Организация<input name="company" placeholder="Название организации" required autocomplete="organization"></label><label class="form-field">Место поставки<select name="country"><option>Беларусь</option><option>Россия</option><option>Другая страна</option></select></label><label class="form-field">Контактное лицо<input name="name" placeholder="Имя" required autocomplete="name"></label><label class="form-field">Электронная почта<input name="email" placeholder="name@company.ru" type="email" required autocomplete="email"></label><label class="form-field wide">Рабочая задача и условия объекта<textarea name="task" placeholder="Что требуется очистить, рабочий режим, доступ к объекту, количество и сроки…" required></textarea></label></div><div class="form-footer"><p>Форма прототипа. Данные остаются в браузере; запрос не отправляется в компанию.</p><button class="button primary" type="submit">Подготовить текст ${icon('arrow')}</button></div></form><div class="request-preview" hidden><label class="form-field">Подготовленный запрос<textarea id="request-text" readonly></textarea></label><button class="button dark-button" id="download-request">Скачать запрос .txt ${icon('download')}</button></div>`);
    modal.querySelector('form').addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.currentTarget); const text=['Технический запрос — ДОЛЯ','',...['subject','company','country','name','email','task'].map((k,i)=>`${['Предмет','Организация','Место поставки','Контактное лицо','Электронная почта','Задача'][i]}: ${data.get(k)}`),'','Просим уточнить исполнение, комплектацию, рабочие режимы и доступные документы.','Запрос подготовлен локально; в компанию не отправлен.'].join('\n');$('#request-text').value=text;$('.request-preview').hidden=false;$('#request-text').focus();toast('Текст запроса подготовлен');});
    $('#download-request').addEventListener('click',()=>download($('#request-text').value,'dolya-request.txt'));
  }
  function openComparison() {
    const selected=comparison.map(id=>products.find(p=>p.id===id));
    if(selected.length<2){toast('Добавьте минимум две машины');return;}
    const fields=[['sludge','Вакуум-цистерна'],['water','Бак воды'],['pressure','Давление насоса ВД'],['flow','Расход насоса ВД'],['mass','Полная масса, не более'],['recycle','Рециклинг в источнике']];
    const modal=openModal('Сравнение исполнений ДОЛЯ',`<p class="modal-intro">Сопоставление опубликованных параметров. Модели различаются вместимостью, массой и компоновкой.</p><div class="compare-scroll"><table class="comparison-table"><thead><tr><th scope="col">Параметр</th>${selected.map(p=>`<th scope="col"><h3>${escape(p.name)}</h3><a class="text-link" href="${productURL(p)}">Карточка ${icon('arrow')}</a></th>`).join('')}</tr></thead><tbody>${fields.map(([key,label])=>`<tr><td>${label}</td>${selected.map(p=>`<td>${escape(p.compare[key])}</td>`).join('')}</tr>`).join('')}<tr><td>Источник</td>${selected.map(p=>`<td><a class="text-link" href="${sourceURL(p)}" target="_blank" rel="noopener">Каталог 2025 · стр. ${p.page} ${icon('external')}</a></td>`).join('')}</tr></tbody></table></div><div class="comparison-footer"><p>Отсутствие заявленного рециклинга не подтверждает невозможность иной комплектации. Параметры окончательного исполнения уточняются по паспорту.</p><button class="button primary" id="download-comparison">Скачать сравнение ${icon('download')}</button></div>`,true);
    modal.querySelector('#download-comparison').addEventListener('click',()=>download(selected.map(parameterText).join('\n\n────────────────────────\n\n'),'dolya-comparison.txt'));
  }
  function renderCatalog() {
    $('#category-filters').innerHTML=categories.map(c=>`<button class="category-filter ${category===c.id?'active':''}" data-category="${c.id}" aria-pressed="${category===c.id}"><span>${c.label}</span><small>${c.id==='all'?products.length:products.filter(p=>p.category===c.id).length}</small></button>`).join('');
    const found=products.filter(p=>(category==='all'||p.category===category)&&(task==='all'||p.task.includes(task))&&matches(p,query));
    $('#catalog-products').innerHTML=found.map(productCard).join('');
    $('#result-count').textContent=`Найдено позиций: ${found.length} из ${products.length}`;
    $('#empty-results').hidden=found.length!==0;
    $('#catalog-products').hidden=found.length===0;
  }
  function resetFilters() {category='all';task='all';query='';$('#catalog-search').value='';$('#task-filter').value='all';const next=new URL(location.href);next.search='';history.replaceState({},'',next.href);renderCatalog();}
  if(page==='home') {
    $('#category-grid').innerHTML=categories.slice(1).map(c=>`<a class="category-card" href="catalog.html?category=${c.id}">${icon(c.icon)}<div><strong>${c.label}</strong><small>Модели и исполнения</small></div><span class="small-arrow">${icon('arrow')}</span></a>`).join('')+`<a class="category-card category-all" href="catalog.html">${icon('grid')}<div><strong>Весь каталог</strong><small>Все направления</small></div><span class="small-arrow">${icon('arrow')}</span></a>`;
    $('#featured-products').innerHTML=['mvu-631228','uvd-900','nozzle-fdt'].map(id=>productCard(products.find(p=>p.id===id))).join('');
  }
  if(page==='catalog') {
    $('#catalog-search').value=query;renderCatalog();
    $('#catalog-search').addEventListener('input',e=>{query=e.target.value;renderCatalog();});
    $('#task-filter').addEventListener('change',e=>{task=e.target.value;renderCatalog();});
    $('#reset-filters').addEventListener('click',resetFilters);$('#empty-reset').addEventListener('click',resetFilters);
  }
  if(page==='product') {
    const p=products.find(p=>p.id===params.get('id')) || (!params.has('id') ? products[0] : null);
    if(!p){$('#product-content').innerHTML='<section class="wrap section empty-state"><h1>Изделие не найдено</h1><p>Проверьте ссылку или выберите изделие в каталоге.</p><a class="button primary" href="catalog.html">Открыть каталог</a></section>';}
    else {
      document.title=`${p.name} — характеристики и материалы · ДОЛЯ`;
      const siblings=products.filter(s=>s.category===p.category&&s.id!==p.id).slice(0,4);
      const categoryName=categories.find(c=>c.id===p.category).label;
      $('#product-content').innerHTML=`<div class="wrap product-page"><nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span>/</span><a href="catalog.html">Каталог</a><span>/</span><a href="catalog.html?category=${p.category}">${categoryName}</a><span>/</span><span>${escape(p.name)}</span></nav><div class="product-top"><div class="product-gallery"><span class="product-badge">${escape(p.badge)}</span><img class="${photoClass(p)}" src="${p.image}" alt="${escape(p.name)}"><span class="image-note">Изображение изделия или семейства · источник: dolya.com</span></div><div class="product-summary"><div class="eyebrow dark">${escape(p.type)}</div><h1>${escape(p.name)}</h1><p>${escape(p.description)}</p>${metricHTML(p)}<div class="product-actions"><button class="button primary" data-request="${escape(p.name)} — уточнение исполнения и комплектации">Уточнить исполнение ${icon('arrow')}</button>${p.compare?`<button class="button secondary compare-add" data-compare="${p.id}" aria-pressed="${comparison.includes(p.id)}">${icon('compare')} Сравнить</button>`:''}<button class="button secondary" data-download-product="${p.id}">Сводка параметров ${icon('download')}</button></div><a class="source-link" style="color:var(--muted)" href="${escape(sourceURL(p))}" target="_blank" rel="noopener">${p.document?`Каталог 2025 · стр. ${p.page}`:'Опубликованная страница изделия'} ${icon('external')}</a></div></div><nav class="product-navigation" aria-label="Разделы карточки"><a href="#features">Технические особенности</a><a href="#specifications">Характеристики</a><a href="#variants">Исполнения</a><a href="#materials">Материалы</a></nav><section class="product-section" id="features"><div class="eyebrow dark">Задача → возможность → источник</div><h2>Технические особенности</h2><div class="features-grid">${p.features.map(([title,text],i)=>`<article class="feature-block"><span class="feature-num">0${i+1}</span><h3>${escape(title)}</h3><p>${escape(text)}</p><a class="text-link" href="${escape(sourceURL(p))}" target="_blank" rel="noopener">${p.document?'Сведения в каталоге':'Страница изготовителя'} ${icon('external')}</a></article>`).join('')}</div></section><section class="product-section" id="specifications"><h2>Опубликованные характеристики</h2><div class="specs-layout"><table class="spec-table"><tbody>${p.specs.map(([k,v])=>`<tr><th scope="row">${escape(k)}</th><td>${escape(v)}</td></tr>`).join('')}</tbody></table><aside class="source-box">${icon('file')}<h3>Источник и условия</h3><p>${escape(p.note)}</p><a class="button secondary" href="${escape(sourceURL(p))}" target="_blank" rel="noopener">Открыть источник ${icon('external')}</a></aside></div></section><section class="product-section" id="variants"><h2>Исполнение под условия объекта</h2><p class="section-intro">Уточните необходимые рабочие режимы, геометрию объекта, присоединения и комплект оснастки. Доступные варианты подтверждаются изготовителем.</p>${siblings.length?`<div class="subheading" style="margin-top:25px"><h3>Другие изделия этого направления</h3></div><div class="variants-list">${siblings.map(s=>`<a class="variant" href="${productURL(s)}"><div><h3>${escape(s.name)}</h3><p>${escape(s.tagline)}</p></div>${icon('arrow')}</a>`).join('')}</div>`:''}<p class="variants-note">${escape(p.note)}</p></section><section class="product-section" id="materials"><h2>Материалы выбранного изделия</h2><div class="document-grid">${p.document?documentCard(documents[p.document],p):`<article class="document-card"><h3>Страница изготовителя</h3><p>Описание и опубликованные сведения об изделии.</p><a class="text-link" href="${escape(p.source)}" target="_blank" rel="noopener">Открыть страницу ${icon('external')}</a></article>`}<article class="document-card"><div class="document-card-top">${icon('file')}<span>Для согласованного исполнения</span></div><h3>Паспорт и комплектация</h3><p>Запросите паспорт, чертёж, состав поставки и применимые действующие документы. Каталог не заменяет эти материалы.</p><button class="text-link" data-request="${escape(p.name)} — паспорт, чертёж и комплект документов">Подготовить запрос ${icon('arrow')}</button></article></div></section><div class="product-bottom-cta"><div><h3>Проверить применимость к вашей задаче</h3><p>Подготовьте исходные данные объекта и требуемый рабочий режим.</p></div><button class="button primary" data-request="${escape(p.name)} — подбор по условиям объекта">Подготовить технический запрос ${icon('arrow')}</button></div></div>`;
    }
  }
  if(page==='documents') {
    const select=$('#document-model');select.innerHTML=`<option value="all">Все опубликованные каталоги</option>`+products.map(p=>`<option value="${p.id}">${escape(p.name)} — ${escape(p.type)}</option>`).join('');
    if(products.some(p=>p.id===params.get('id')))select.value=params.get('id');
    const renderDocuments=()=>{const p=products.find(p=>p.id===select.value);$('#document-model-note').textContent=p?p.note:'Два каталога 2025 года. Серийный статус и действующие документы уточняются отдельно.';$('#document-cards').innerHTML=p?(p.document?documentCard(documents[p.document],p):`<article class="document-card"><h3>${escape(p.name)}</h3><p>Отдельный каталог в этой подборке отсутствует. Доступна страница изготовителя.</p><a class="text-link" href="${escape(p.source)}" target="_blank" rel="noopener">Открыть источник ${icon('external')}</a></article>`):Object.values(documents).map(d=>documentCard(d)).join('');};
    select.addEventListener('change',renderDocuments);renderDocuments();
    $('#request-documents').addEventListener('click',()=>openRequest(`${select.value==='all'?'Выбранное оборудование':products.find(p=>p.id===select.value).name} — паспорт, чертёж, комплектация и документы`));
  }
  function serviceCard(s) {
    return `<article class="product-card service-card"><a class="product-image" href="${s.link}"><img class="photo-scene" src="${s.image}" alt="${escape(s.title)}" loading="lazy"></a><div class="product-body"><div class="product-type">${escape(s.type)} · ${escape(s.metric)}</div><h3>${escape(s.title)}</h3><p>${escape(s.description)}</p></div><div class="product-foot"><a class="text-link" href="${s.link}">Детали услуги ${icon('arrow')}</a><button class="text-link" data-request="${escape(s.title)}">Рассчитать работу</button></div></article>`;
  }
  if(page==='services') {
    $('#services-content').innerHTML=`<section class="page-heading wrap"><nav class="breadcrumbs"><a href="index.html">Главная</a><span>/</span><span>Услуги</span></nav><div class="eyebrow dark">Промышленная очистка</div><h1>Семь направлений<br><span>работ на объекте.</span></h1><p>Каждое направление — с предметом договора, условиями и результатом приёмки.<br>География: по всей Беларуси.</p></section><section class="wrap"><div class="product-grid">${services.map(serviceCard).join('')}</div><div class="technical-note"><span data-icon="info"></span><p>Рассчитайте стоимость аналогичной услуги на месте и условия приёмки. Коммерческие условия уточняются по объекту.</p></div></section>`;
    hydrateIcons(document);updateCompare();
  }
  if(page==='service') {
    $('#service-content').innerHTML=`<section class="page-heading wrap"><nav class="breadcrumbs"><a href="index.html">Главная</a><span>/</span><span>Сервис</span></nav><div class="eyebrow dark">После поставки</div><h1>Сервис и поддержка<br><span>техники.</span></h1><p>Запчасти, ремонт насосов и машин, изготовление и испытания РВД, модернизация, обучение, гарантия.</p></section><section class="wrap service-page"><div class="section-heading"><div><div class="eyebrow dark">Направления</div><h2>Что доступно<br>после покупки.</h2></div><p>Заказ детали выполняется по модели машины. Предварительно уточняйте исполнения и сроки поставки.</p></div><div class="service-links large"><button data-request="Заказ запчастей">Заказ запчастей по модели машины <span data-icon="arrow"></span></button><button data-request="Ремонт насосов">Ремонт насосов высокого давления <span data-icon="arrow"></span></button><button data-request="Изготовление и испытания РВД">Изготовление, ремонт и испытания РВД <span data-icon="arrow"></span></button><button data-request="Модернизация техники">Модернизация и дооборудование техники <span data-icon="arrow"></span></button><button data-request="Обучение персонала">Обучение персонала заказчика <span data-icon="arrow"></span></button></div><div class="contact-band wrap" style="margin-top:50px"><div><div class="eyebrow dark">Есть техническое задание?</div><h2>Начните с вашей задачи.</h2><p>Опишите объект, режим работы и необходимые параметры.</p></div><button class="button primary" data-request="Ремонт и модернизация техники">Подготовить запрос <span data-icon="arrow"></span></button></div></section>`;
    hydrateIcons(document);updateCompare();
  }
  if(page==='solutions') {
    $('#solutions-content').innerHTML=`<section class="page-heading wrap"><nav class="breadcrumbs"><a href="index.html">Главная</a><span>/</span><span>Решения</span></nav><div class="eyebrow dark">Задача → технология → модель</div><h1>Решения<br><span>по задачам.</span></h1><p>Каждое решение ведёт к тем же карточкам каталога. Проверка совместимости — часть подбора.</p></section><section class="wrap"><div class="product-grid">${solutions.map(s=>{const prods=s.products.map(id=>products.find(p=>p.id===id)).filter(Boolean);const svc=services.find(x=>x.id===s.service);return `<article class="product-card solution-page-card"><div class="product-body"><div class="product-type">Решение</div><h3>${escape(s.title)}</h3><p>${escape(s.description)}</p><div class="solution-links">${prods.map(p=>`<a class="text-link" href="${productURL(p)}">${escape(p.name)} ${icon('arrow')}</a>`).join('')}</div></div><div class="product-foot"><a class="text-link" href="${svc ? svc.link : 'services.html'}">Услуга: ${svc ? escape(svc.title) : 'Услуги'} ${icon('arrow')}</a></div></article>`}).join('')}</div></section>`;
    hydrateIcons(document);updateCompare();
  }
  if(page==='procurement') {
    $('#procurement-content').innerHTML=`<section class="page-heading wrap"><nav class="breadcrumbs"><a href="index.html">Главная</a><span>/</span><span>Заказчикам и закупкам</span></nav><div class="eyebrow dark">Для закупщика и инженера</div><h1>Материалы к закупке<br><span>по модели и стране.</span></h1><p>Выберите модель и исполнение. Увидите применимые документы и их статус, скачаете доступные материалы и запросите недостающие по конкретной закупке.</p></section><section class="wrap procurement-page"><div class="document-selector"><label for="procurement-model">Выберите изделие</label><select id="procurement-model"></select></div><div id="procurement-info" class="procurement-info"></div><div class="document-checklist" style="margin-top:20px"><ul><li><span>01</span><div><strong>Паспорт и рабочие режимы</strong><p>Обозначение, параметры, условия измерений и ограничения.</p></div></li><li><span>02</span><div><strong>Чертёж и состав поставки</strong><p>Габариты, шасси, надстройка, привод и оснастка.</p></div></li><li><span>03</span><div><strong>Применимые действующие документы</strong><p>Документы соответствия и происхождения для выбранного исполнения.</p></div></li><li><span>04</span><div><strong>Гарантия и сервис</strong><p>Условия поставки, обучения, обслуживания и запасных частей.</p></div></li></ul><div class="procurement-actions"><div class="compact"><h3>Запрос КП по закупке</h3><p>Укажите модель/задачу, количество, страну и место поставки, сроки, номер/ссылку закупки и ТЗ.</p></div><button class="button primary" id="request-kp">Подготовить запрос КП <span data-icon="arrow"></span></button><a class="button secondary" href="documents.html">Открыть каталоги 2025 <span data-icon="external"></span></a></div></div><div class="technical-note"><span data-icon="info"></span><p>Применимость национального режима и критериев оценки определяют по документации конкретной закупки и действующим правилам. Этот раздел помогает подготовить материалы, но не заменяет проверку по конкретной закупке.</p></div></section>`;
    const procSelect=$('#procurement-model');procSelect.innerHTML=`<option value="all">Все модели</option>`+products.map(p=>`<option value="${p.id}">${escape(p.name)}</option>`).join('');
    const renderProc=()=>{const p=products.find(x=>x.id===procSelect.value);$('#procurement-info').innerHTML=p?`<div class="procurement-grid"><div><div class="eyebrow dark">Выбранное исполнение</div><h2>${escape(p.name)}</h2><p class="section-intro">${escape(p.description)}</p></div><div class="procurement-docs"><div class="document-card"><div class="document-card-top"><span>Опубликованный материал</span></div><h3>${p.document?escape(documents[p.document].name):'Страница изделия'}</h3><p>${p.document?'Каталог 2025, стр. '+p.page+'. Опубликованный материал, не паспорт.':'Описание на dolya.com. Паспорт запрашивается отдельно.'}</p><a class="text-link" href="${sourceURL(p)}" target="_blank" rel="noopener">Открыть ${icon('external')}</a></div><div class="document-card"><div class="document-card-top"><span>Для согласованного исполнения</span></div><h3>Паспорт, чертёж, комплектация</h3><p>Дата, срок действия и страна применения — в паспорте конкретного исполнения. Каталог не заменяет эти материалы.</p><button class="text-link" data-request="${escape(p.name)} — паспорт, чертёж и комплект документов">Запросить ${icon('arrow')}</button></div></div></div>`:`<div class="technical-note"><span data-icon="info"></span><p>Два каталога 2025 года доступны в разделе технических материалов. Серийный статус и действующие документы уточняются отдельно.</p></div>`;hydrateIcons($('#procurement-info'));};
    procSelect.addEventListener('change',renderProc);renderProc();
    $('#request-kp').addEventListener('click',()=>openRequest('Запрос КП — модель, закупка, ТЗ'));
    hydrateIcons(document);updateCompare();
  }
  if(page==='projects') {
    $('#projects-content').innerHTML=`<section class="page-heading wrap"><nav class="breadcrumbs"><a href="index.html">Главная</a><span>/</span><span>Проекты</span></nav><div class="eyebrow dark">Реализованные работы</div><h1>Проекты<br><span>с параметрами.</span></h1><p>Каждый проект: объект и задача → модель или метод → условия → объём → критерий приёмки → результат.</p></section><section class="wrap"><div class="project-grid">${projects.map(p=>`<article class="project-card"><div class="eyebrow dark">${escape(p.object)}</div><h2>${escape(p.title)}</h2><div class="project-details"><div><span>Метод / модель</span><strong>${escape(p.method)}</strong></div><div><span>Условия</span><strong>${escape(p.conditions)}</strong></div><div><span>Объём</span><strong>${escape(p.volume)}</strong></div><div><span>Результат и приёмка</span><strong>${escape(p.result)}</strong></div></div><p class="project-source">${escape(p.source)}</p></article>`).join('')}</div><div class="contact-band wrap" style="margin-top:50px"><div><div class="eyebrow dark">Ваш проект?</div><h2>Расскажите о вашей задаче.</h2><p>Опишите объект, режим работы и необходимые параметры.</p></div><button class="button primary" data-request="Подбор оборудования по техническому заданию">Подготовить запрос <span data-icon="arrow"></span></button></div></section>`;
    hydrateIcons(document);updateCompare();
  }
  hydrateIcons(document);updateCompare();
  // global search includes services
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.palette){setPalette(b.dataset.palette);return;}
    if(b.hasAttribute('data-request')){openRequest(b.dataset.request);return;}
    if(b.hasAttribute('data-close-modal')){$('#overlay-root dialog')?.close();return;}
    if(b.classList.contains('mobile-toggle')){const open=$('#main-navigation').classList.toggle('open');b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');return;}
    if(b.dataset.category){category=b.dataset.category;const url=new URL(location.href);url.searchParams.set('category',category);history.replaceState({},'',url.href);renderCatalog();return;}
    if(b.dataset.compare){const id=b.dataset.compare;if(comparison.includes(id))comparison=comparison.filter(v=>v!==id);else if(comparison.length<3)comparison.push(id);else{toast('Можно сравнить до трёх машин');return;}updateCompare();return;}
    if(b.hasAttribute('data-clear-comparison')){comparison=[];updateCompare();return;}
    if(b.hasAttribute('data-show-comparison')){openComparison();return;}
    if(b.dataset.downloadProduct){const p=products.find(p=>p.id===b.dataset.downloadProduct);download(parameterText(p),`${p.id}-parameters.txt`);return;}
    if(b.hasAttribute('data-open-search')){
      const modal=openModal('Поиск оборудования',`<div class="search-dialog"><label class="search-field">${icon('search')}<input id="global-search" type="search" placeholder="Например: МВУ, ФДТ, 900 бар" aria-label="Поиск модели или параметра"></label><div id="search-results"></div></div>`);
      const input=modal.querySelector('input');const render=()=>{const found=products.filter(p=>matches(p,input.value)).slice(0,8);const svcFound=services.filter(s=>normalize([s.title,s.description,s.metric].join(' ')).includes(normalize(input.value))).slice(0,4);const hits=found.map(p=>`<a class="search-hit" href="${productURL(p)}"><div><strong>${escape(p.name)}</strong><small>${escape(p.type)}</small></div>${icon('arrow')}</a>`).join('')+svcFound.map(s=>`<a class="search-hit" href="${s.link}"><div><strong>${escape(s.title)}</strong><small>Услуга</small></div>${icon('arrow')}</a>`).join('');$('#search-results').innerHTML=hits||'<p>Ничего не найдено. Измените запрос.</p>';};input.addEventListener('input',render);render();input.focus();
    }
  });
  if(page==='product'&&location.hash){requestAnimationFrame(()=>$(location.hash)?.scrollIntoView());}
})();
