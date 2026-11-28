import { projects, videos, contactEmail } from './content.js?v=a440ccd4';

const byId = id => document.getElementById(id);
const gallery = byId('gallery');
const photoStatus = byId('photo-status');
const retryPhoto = byId('retry-photo');
const zoom = byId('zoom');
let activeProject;
let activeIndex = 0;
let activeImage;
let nextPreview;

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

function clearNextPreview() {
  cancelImage(nextPreview?.image);
  nextPreview = null;
}

function prepareNextPreview() {
  const images = activeProject.images;
  const connection = navigator.connection;
  if (images.length < 2 || connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType)) return;
  const photo = images[(activeIndex + 1) % images.length];
  if (!photo.srcset || nextPreview?.photo === photo) return;
  clearNextPreview();
  nextPreview = {photo, image: makeImage(photo, false, 'low')};
}

async function displayPhoto(photo, enlarged = false) {
  let image;
  if (!enlarged && nextPreview?.photo === photo) {
    image = nextPreview.image;
    image.fetchPriority = 'high';
    nextPreview = null;
  } else {
    clearNextPreview();
    image = makeImage(photo, enlarged, 'high');
  }
  cancelImage(activeImage);
  activeImage = image;
  const isCurrent = () => gallery.open && activeImage === image;
  image.id = 'full-image';
  image.alt = `${activeProject.title} · ${photo.label}`;
  image.hidden = true;
  zoom.replaceChildren(image);
  zoom.disabled = true;
  zoom.setAttribute('aria-pressed', 'false');
  retryPhoto.hidden = true;
  photoStatus.textContent = `正在加载${enlarged ? '高清图' : '第 ' + (activeIndex + 1) + ' 张'} · ${photo.label}`;
  photoStatus.hidden = false;
  try {
    try {
      await image.decode();
    } catch (error) {
      if (!isCurrent() || !image.hasAttribute('srcset')) throw error;
      image.removeAttribute('srcset');
      image.src = photo.src;
      await image.decode();
    }
    // 快速翻页或重开图集时，迟到的解码结果只属于之前那张图。
    if (!isCurrent()) return;
    image.hidden = false;
    zoom.disabled = false;
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.setAttribute('aria-label', enlarged ? '缩小截图' : '放大截图');
    photoStatus.hidden = true;
    if (!enlarged) prepareNextPreview();
  } catch {
    if (!isCurrent()) return;
    photoStatus.textContent = `「${photo.label}」加载失败`;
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
  activeProject = project;
  byId('gallery-title').textContent = project.title;
  gallery.showModal();
  showSlide(index);
  document.body.classList.add('viewing');
}

function shotButton(project, index, label, className) {
  const trigger = element('button', className, label);
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', () => openGallery(project, index));
  return trigger;
}

// 将视口外的卡片留到快滚到时再加载，给首屏图片留出带宽。
const coverLoaders = new WeakMap();
const coverObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue;
    coverObserver.unobserve(target);
    coverLoaders.get(target)?.();
    coverLoaders.delete(target);
  }
}, {rootMargin: '160px 0px'}) : null;

function cover(project, featured) {
  const stage = shotButton(project, 0, '', `stage ${project.cover}`);
  stage.setAttribute('aria-label', `查看${project.title}运行图`);
  const figures = project.images.slice(0, project.cover === 'workspace' ? 1 : 2);
  const expand = element('span', 'expand', '⤢');
  expand.setAttribute('aria-hidden', 'true');
  stage.append(expand);
  function loadFigures() {
    for (const [index, photo] of figures.entries()) {
      const frame = element('span', `frame frame-${index}`);
      const image = element('img');
      image.alt = photo.label;
      image.loading = featured ? 'eager' : 'lazy';
      if (featured && index === 0) image.fetchPriority = 'high';
      if (photo.srcset) {
        // 手机叠图只占封面一小部分，普通卡片按单列或双列布局选图。
        image.sizes = project.cover === 'phones'
          ? '(max-width: 600px) calc(40vw - 20px), (max-width: 780px) 22vw, min(17vw, 245px)'
          : '(max-width: 600px) 90vw, min(42vw, 570px)';
        image.srcset = photo.srcset;
      }
      image.src = photo.src;
      frame.append(image);
      stage.insertBefore(frame, expand);
    }
  }
  if (featured || !coverObserver) {
    loadFigures();
  } else {
    coverLoaders.set(stage, loadFigures);
    coverObserver.observe(stage);
  }
  return stage;
}

function projectText(project, featured) {
  const copy = element('div', 'copy');
  const category = element('p', 'category', featured ? `精选作品　/　${project.category}` : project.category);
  const heading = element(featured ? 'h1' : 'h3', '', project.title);
  if (featured) {
    heading.id = 'feature-title';
    if (project.titleLines) heading.replaceChildren(...project.titleLines.map(line => element('span', 'title-line', line)));
  }
  const description = element('p', 'summary', project.summary);
  copy.append(category, heading, description);
  const action = shotButton(project, 0, '', featured ? 'primary-action' : 'text-action');
  action.append(document.createTextNode(featured ? '浏览项目图集' : '查看图集'), element('span', 'arrow', '↗'));
  copy.append(action);
  return copy;
}

for (const [index, project] of projects.entries()) {
  if (!project.images.length) continue;
  const featured = index === 0;
  const entry = featured ? byId('feature') : element('article', 'project');
  entry.dataset.project = project.id;
  if (featured) {
    entry.append(projectText(project, true), cover(project, true));
    const strip = element('div', 'strip');
    strip.setAttribute('role', 'group');
    strip.setAttribute('aria-label', '直接打开项目运行图');
    for (const [i, image] of project.images.entries()) {
      strip.append(shotButton(project, i, image.label, 'image-link'));
    }
    entry.append(strip);
  } else {
    entry.append(cover(project, false), projectText(project, false));
    byId('project-list').append(entry);
  }
}

byId('prev').addEventListener('click', () => showSlide(activeIndex - 1));
byId('next').addEventListener('click', () => showSlide(activeIndex + 1));
gallery.querySelector('.close').addEventListener('click', () => gallery.close());
gallery.addEventListener('close', () => {
  if (gallery.open) return;
  cancelImage(activeImage);
  activeImage = null;
  clearNextPreview();
  zoom.replaceChildren();
  document.body.classList.remove('viewing');
});
gallery.addEventListener('click', event => {
  if (event.target === gallery) {
    const {left, right, top, bottom} = gallery.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) gallery.close();
  }
});
gallery.addEventListener('keydown', event => {
  if (zoom.getAttribute('aria-pressed') === 'true') return;
  if (event.key === 'ArrowRight') showSlide(activeIndex + 1);
  if (event.key === 'ArrowLeft') showSlide(activeIndex - 1);
});
zoom.addEventListener('click', () => {
  const enlarge = zoom.getAttribute('aria-pressed') === 'false';
  displayPhoto(activeProject.images[activeIndex], enlarge);
});

if (videos.length) {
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
}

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
