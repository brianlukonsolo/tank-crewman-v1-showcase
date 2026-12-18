(() => {
  'use strict';
  const captures = window.TANK_CAPTURE_DATA || [];
  const grid = document.getElementById('capture-gallery');
  const filters = document.getElementById('capture-filters');
  const count = document.getElementById('capture-count');
  const dialog = document.getElementById('capture-dialog');
  const stage = document.getElementById('capture-stage');
  const image = document.getElementById('capture-image');
  const loading = document.createElement('p');
  loading.className = 'capture-loading';
  loading.setAttribute('role', 'status');
  loading.hidden = true;
  stage.append(loading);
  const zoom = document.getElementById('capture-zoom');
  if (!grid || !filters || !dialog) return;
  let selected = 'All captures';
  let visible = captures;
  let current = 0;
  let trigger = null;
  let previousOverflow = '';
  const nodes = new Map();
  const place = capture => capture.country || 'Command screens';
  const group = capture => capture.country || capture.category;
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  function setZoom(next) {
    dialog.dataset.zoomed = String(next);
    zoom.setAttribute('aria-pressed', String(next));
    zoom.textContent = next ? 'Fit image' : 'Show full pixels';
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
  }
  function show(index) {
    current = (index + visible.length) % visible.length;
    const capture = visible[current];
    setZoom(false);
    stage.setAttribute('aria-busy', 'true');
    loading.textContent = 'Loading the original full-resolution frame…';
    loading.hidden = false;
    image.src = capture.src;
    image.alt = capture.alt;
    image.width = capture.width;
    image.height = capture.height;
    document.getElementById('capture-title').textContent = capture.title;
    document.getElementById('capture-place').textContent = place(capture) + ' / ACTUAL DEVELOPMENT BUILD';
    document.getElementById('capture-caption').textContent = capture.caption;
    document.getElementById('capture-position').textContent = (current + 1) + ' / ' + visible.length + ' · ' + capture.width + ' × ' + capture.height + ' original pixels';
    document.getElementById('capture-original').href = capture.src;
  }
  function open(capture, button) {
    if (!visible.length) return;
    trigger = button;
    show(visible.indexOf(capture));
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    document.getElementById('capture-close').focus();
  }
  for (const capture of captures) {
    const card = element('article', 'capture-card');
    if (capture.featured) card.classList.add('capture-featured');
    const button = element('button', 'capture-open');
    button.type = 'button';
    button.dataset.captureId = capture.id;
    button.setAttribute('aria-label', 'Open ' + capture.title + ', ' + place(capture) + ', full-resolution screenshot');
    const img = element('img');
    img.src = capture.thumbnail || capture.src;
    img.alt = capture.alt;
    img.width = capture.width;
    img.height = capture.height;
    img.loading = 'lazy';
    img.decoding = 'async';
    const affordance = element('span', 'capture-expand', 'View full frame ↗');
    affordance.setAttribute('aria-hidden', 'true');
    button.append(img, affordance);
    button.addEventListener('click', () => open(capture, button));
    const copy = element('div', 'capture-card-copy');
    copy.append(element('p', 'capture-kicker', place(capture) + ' / ' + capture.category), element('h3', '', capture.title), element('p', 'capture-card-caption', capture.caption));
    card.append(button, copy);
    grid.append(card);
    nodes.set(capture.id, card);
  }
  const commandGroups = [...new Set(captures.filter(capture => !capture.country).map(group))];
  const countryGroups = [...new Set(captures.filter(capture => capture.country).map(group))];
  const places = ['All captures', ...commandGroups, ...countryGroups];
  for (const name of places) {
    const total = name === 'All captures' ? captures.length : captures.filter(capture => group(capture) === name).length;
    const button = element('button', 'capture-filter', name);
    button.append(element('span', '', String(total)));
    button.type = 'button';
    button.setAttribute('aria-pressed', String(name === selected));
    button.addEventListener('click', () => {
      selected = name;
      visible = name === 'All captures' ? captures : captures.filter(capture => group(capture) === name);
      for (const capture of captures) {
        const card = nodes.get(capture.id);
        card.hidden = !visible.includes(capture);
        card.classList.toggle('capture-group-lead', name !== 'All captures' && Boolean(capture.country) && capture === visible[0]);
      }
      for (const sibling of filters.children) sibling.setAttribute('aria-pressed', String(sibling === button));
      count.textContent = visible.length + ' captures · ' + name;
    });
    filters.append(button);
  }
  count.textContent = captures.length + ' captures · All captures';
  image.addEventListener('load', () => {
    stage.removeAttribute('aria-busy');
    loading.hidden = true;
  });
  image.addEventListener('error', () => {
    stage.removeAttribute('aria-busy');
    loading.textContent = 'The image could not load. Try the original PNG link below.';
    loading.hidden = false;
  });
  document.getElementById('capture-close').addEventListener('click', () => dialog.close());
  document.getElementById('capture-previous').addEventListener('click', () => show(current - 1));
  document.getElementById('capture-next').addEventListener('click', () => show(current + 1));
  zoom.addEventListener('click', () => setZoom(dialog.dataset.zoomed !== 'true'));
  dialog.addEventListener('keydown', event => {
    if (dialog.dataset.zoomed === 'true') return;
    if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = previousOverflow;
    if (trigger) trigger.focus();
  });
})();
