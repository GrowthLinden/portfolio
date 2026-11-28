const {projects, videos, contactEmail} = JSON.parse(document.getElementById('portfolio-data').textContent);

const byId = id => document.getElementById(id);
const gallery = byId('gallery');
const photoStatus = byId('photo-status');
const retryPhoto = byId('retry-photo');
const zoom = byId('zoom');
let activeProject;
let activeIndex = 0;
let activeImage;
const prepared = new Map();
let warmingTimer;
let warmingVersion = 0;
let preparedProject;
function updateCover(image, failed = false) {
  const frame = image.parentElement;
  if (!frame?.matches('.stage .frame')) return;
  if (failed && image.hasAttribute('srcset') && image.currentSrc !== image.src) {
    image.removeAttribute('srcset');
    return;
  }
  frame.dataset.state = failed ? 'error' : 'ready';
}

document.addEventListener('load', event => {
  if (event.target instanceof HTMLImageElement) updateCover(event.target);
}, true);
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement) updateCover(event.target, true);
}, true);
// 首屏图片可能在这段脚本执行前已经加载完毕。
for (const image of document.querySelectorAll('.frame img')) {
  if (image.complete) updateCover(image, !image.naturalWidth);
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

const gallerySizes = '(max-width: 600px) calc(100vw - 50px), min(90vw, clamp(960px, 71vw, 1360px))';

function makeImage(photo, enlarged, priority) {
  const image = new Image();
  image.fetchPriority = priority;
  image.decoding = 'async';
  if (!enlarged && photo.srcset) {
    image.sizes = gallerySizes;
    image.srcset = photo.srcset;
  }
  image.src = photo.src;
  return image;
}

function cancelImage(image) {
  if (image && !image.complete) {
    image.removeAttribute('srcset');
    image.removeAttribute('src');
  }
}

function allowPrefetch() {
  const connection = navigator.connection;
  return !connection?.saveData && !['slow-2g', '2g'].includes(connection?.effectiveType);
}

function stopWarming() {
  clearTimeout(warmingTimer);
  warmingVersion++;
}

function resetPrepared(project) {
  stopWarming();
  if (preparedProject === project) return;
  for (const image of prepared.values()) cancelImage(image);
  prepared.clear();
  preparedProject = project;
}

function prepare(photo) {
  if (!prepared.has(photo)) prepared.set(photo, makeImage(photo, false, 'low'));
  return prepared.get(photo);
}

function warmFollowing() {
  stopWarming();
  if (!allowPrefetch()) return;
  const version = warmingVersion;
  const images = activeProject.images;
  const index = activeIndex;
  // 为当前图先留出带宽，再依次准备后面最多三张。切页或关闭即停止旧队列。
  warmingTimer = setTimeout(async () => {
    for (let step = 1; step < Math.min(images.length, 4) && version === warmingVersion; step++) {
      const photo = images[(index + step) % images.length];
      if (!photo.srcset) continue;
      try { await prepare(photo).decode(); } catch { return; }
    }
  }, 150);
}

async function displayPhoto(photo, enlarged = false) {
  stopWarming();
  const image = (!enlarged && prepared.get(photo)) || makeImage(photo, enlarged, 'high');
  image.fetchPriority = 'high';
  prepared.delete(photo);
  cancelImage(activeImage);
  activeImage = image;
  const isCurrent = () => gallery.open && activeImage === image;
  image.id = 'full-image';
  image.alt = `${activeProject.title} · ${photo.label}`;
  image.hidden = true;
  zoom.replaceChildren(image);
  zoom.disabled = true;
  zoom.setAttribute('aria-busy', 'true');
  zoom.setAttribute('aria-pressed', 'false');
  retryPhoto.hidden = true;
  photoStatus.dataset.state = 'loading';
  photoStatus.textContent = `正在加载${enlarged ? '原图' : '图片'} · ${photo.label}`;
  photoStatus.hidden = false;
  if (!enlarged) warmFollowing();
  try {
    try {
      await image.decode();
    } catch (error) {
      if (!isCurrent() || !image.hasAttribute('srcset') || image.currentSrc === image.src) throw error;
      image.removeAttribute('srcset');
      image.src = photo.src;
      await image.decode();
    }
    if (!isCurrent()) return;
    image.hidden = false;
    zoom.disabled = false;
    zoom.setAttribute('aria-busy', 'false');
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.setAttribute('aria-label', enlarged ? '缩小截图' : '放大截图');
    photoStatus.hidden = true;
  } catch {
    if (!isCurrent()) return;
    zoom.setAttribute('aria-busy', 'false');
    photoStatus.dataset.state = 'error';
    photoStatus.textContent = `「${photo.label}」加载失败`;
    photoStatus.hidden = false;
    retryPhoto.hidden = false;
    retryPhoto.onclick = () => displayPhoto(photo, enlarged);
  }
}

function showSlide(index) {
  const images = activeProject.images;
  activeIndex = (index + images.length) % images.length;
  const photo = images[activeIndex];
  zoom.setAttribute('aria-pressed', 'false');
  zoom.setAttribute('aria-label', '放大截图');
  displayPhoto(photo, false);
  const details = byId('slide-details');
  details.replaceChildren(element('strong', '', `${activeIndex + 1} / ${images.length}　${photo.label}`), element('span', '', photo.caption));
  byId('prev').hidden = byId('next').hidden = images.length < 2;
}

function openGallery(project, index = 0) {
  resetPrepared(project);
  activeProject = project;
  byId('gallery-title').textContent = project.title;
  gallery.showModal();
  showSlide(index);
  document.body.classList.add('viewing');
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[data-slide]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const project = projects.find(item => item.id === link.closest('[data-project]').dataset.project);
  if (!project) return;
  event.preventDefault();
  openGallery(project, Number(link.dataset.slide));
});

function warmOnIntent(event) {
  const link = event.target.closest('a[data-slide]');
  if (!link || gallery.open || !allowPrefetch() || link.contains(event.relatedTarget)) return;
  const project = projects.find(item => item.id === link.closest('[data-project]').dataset.project);
  if (!project) return;
  resetPrepared(project);
  const photo = project.images[Number(link.dataset.slide)];
  if (photo.srcset) warmingTimer = setTimeout(() => prepare(photo), 90);
}
document.addEventListener('pointerover', warmOnIntent);
document.addEventListener('focusin', warmOnIntent);

byId('prev').addEventListener('click', () => showSlide(activeIndex - 1));
byId('next').addEventListener('click', () => showSlide(activeIndex + 1));
gallery.querySelector('.close').addEventListener('click', () => gallery.close());
gallery.addEventListener('close', () => {
  if (gallery.open) return;
  cancelImage(activeImage);
  activeImage = null;
  resetPrepared(null);
  zoom.replaceChildren();
  document.body.classList.remove('viewing');
});
gallery.addEventListener('click', event => {
  if (event.target === gallery) {
    const {left, right, top, bottom} = gallery.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) gallery.close();
  }
});
let touchStart;
const photoArea = gallery.querySelector('.photo-area');
photoArea.addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 && zoom.getAttribute('aria-pressed') !== 'true' ? event.touches[0] : null;
}, {passive: true});
photoArea.addEventListener('touchcancel', () => { touchStart = null; });
photoArea.addEventListener('touchend', event => {
  if (!touchStart || event.touches.length) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touchStart.clientX;
  const dy = end.clientY - touchStart.clientY;
  touchStart = null;
  if (Math.abs(dx) < 52 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
  event.preventDefault();
  showSlide(activeIndex + (dx < 0 ? 1 : -1));
}, {passive: false});
gallery.addEventListener('keydown', event => {
  if (zoom.getAttribute('aria-pressed') === 'true') return;
  if (event.key === 'ArrowRight') showSlide(activeIndex + 1);
  if (event.key === 'ArrowLeft') showSlide(activeIndex - 1);
});
zoom.addEventListener('click', () => {
  const enlarge = zoom.getAttribute('aria-pressed') === 'false';
  displayPhoto(activeProject.images[activeIndex], enlarge);
});

document.addEventListener('DOMContentLoaded', () => {
  if (!videos.length) return;
  byId('films').hidden = false;
  byId('films-nav').hidden = false;
  for (const film of videos) {
    const figure = element('figure', 'film');
    const player = element('video');
    player.controls = true;
    player.playsInline = true;
    player.preload = 'none';
    player.poster = film.poster;
    player.src = film.src;
    player.setAttribute('aria-label', film.title);
    const status = element('p', 'media-error');
    status.setAttribute('role', 'status');
    player.addEventListener('error', () => { status.textContent = '这段影像暂时无法加载，请稍后再试。'; });
    const screen = element('div', 'film-screen');
    const play = element('button', 'play-cover');
    play.type = 'button';
    play.setAttribute('aria-label', `播放${film.title}`);
    const icon = element('span', '', '▶');
    icon.setAttribute('aria-hidden', 'true');
    play.append(icon);
    play.addEventListener('click', async () => {
      status.textContent = '';
      try {
        await player.play();
        play.hidden = true;
        player.focus();
      } catch {
        status.textContent = '这段影像暂时无法播放，请重试。';
      }
    });
    screen.append(player, play);
    figure.append(screen, element('figcaption', '', film.title), status);
    byId('film-list').append(figure);
  }
});

if (contactEmail) {
  const contact = byId('contact');
  const address = byId('contact-address');
  const status = byId('copy-status');
  address.textContent = contactEmail;
  byId('compose-email').href = `mailto:${contactEmail}`;
  contact.hidden = false;
  byId('copy-email').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      status.textContent = '邮箱已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = '已选中邮箱，可手动复制';
    }
  });
  contact.addEventListener('toggle', () => { status.textContent = ''; });
  document.addEventListener('click', event => {
    if (contact.open && !contact.contains(event.target)) contact.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && contact.open) {
      contact.open = false;
      contact.querySelector('summary').focus();
    }
  });
}

// 到这里图集控件已就绪，交还浏览器解析期间收到的打开请求。
document.removeEventListener('click', window.rememberGalleryClick);
window.pendingGalleryLink?.click();
delete window.pendingGalleryLink;
