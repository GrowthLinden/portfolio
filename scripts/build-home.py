"""Build the static portfolio, including the first picture for every slide."""

import base64
import html
import io
import json
from pathlib import Path
import subprocess

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'docs'
esc = html.escape


def embedded_preview(photo, cover):
    with Image.open(SITE / photo['src']) as original:
        width, height = original.size
        portrait = height > width
        pixels = (224 if portrait else 400) if cover else (144 if portrait else 256)
        preview = original.resize((min(pixels, width), max(1, round(height * min(pixels, width) / width))), Image.Resampling.LANCZOS)
        out = io.BytesIO()
        preview.save(out, 'WEBP', quality=48, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(out.getvalue()).decode('ascii')


def link(project, index, cls, content, label=''):
    aria = f' aria-label="{esc(label)}"' if label else ''
    return f'<a class="{cls}" href="{esc(project["images"][index]["src"])}" data-slide="{index}" aria-haspopup="dialog"{aria}>{content}</a>'


def card(project, featured):
    title = esc(project['title'])
    frames = []
    extras = []
    for i, photo in enumerate(project['images']):
        is_cover = i < (2 if project['cover'] == 'phones' else 1)
        path = Path(photo['src'])
        candidates = sorted((SITE / 'media/reading').glob(f'{path.stem}-*.avif'), key=lambda f: int(f.stem.rsplit('-', 1)[1]))
        if candidates:
            photo['reading'] = ', '.join(f'{f.relative_to(SITE).as_posix()} {f.stem.rsplit("-", 1)[1]}w' for f in candidates)
        data = embedded_preview(photo, is_cover)
        if is_cover:
            frames.append(f'<span class="frame frame-{i}"><img src="{data}" data-photo="{esc(photo["src"])}" alt="{esc(photo["label"])}"></span>')
        else:
            extras.append(f'<img data-photo="{esc(photo["src"])}" src="{data}" alt="">')
    stage = link(project, 0, f'stage {esc(project["cover"])}', ''.join(frames) + '<span class="expand" aria-hidden="true">⤢</span>', '查看' + project['title'] + '运行图')
    category = ('精选作品　/　' if featured else '') + esc(project['category'])
    if featured:
        lines = ''.join(f'<span class="title-line">{esc(line)}</span>' for line in project.get('titleLines', []))
        heading = f'<h1 id="feature-title">{lines or title}</h1>'
    else:
        heading = f'<h3>{title}</h3>'
    action = link(project, 0, 'primary-action' if featured else 'text-action', ('浏览项目图集' if featured else '查看图集') + '<span class="arrow">↗</span>')
    copy = f'<div class="copy"><p class="category">{category}</p>{heading}<p class="summary">{esc(project["summary"])}</p>{action}</div>'
    pid = esc(project['id'])
    prefix = '<template data-album="' + pid + '">' + ''.join(extras) + '</template>'
    if featured:
        strip = ''.join(link(project, i, 'image-link', esc(photo['label'])) for i, photo in enumerate(project['images']))
        return f'<section class="hero" id="feature" data-project="{pid}" aria-labelledby="feature-title">{copy}{stage}<div class="strip" role="group" aria-label="直接打开项目运行图">{strip}</div></section>' + prefix
    return prefix + f'<article class="project" data-project="{pid}">{stage}{copy}</article>'


def main():
    result = subprocess.check_output(['node', '--input-type=module', '-e', "import * as data from './docs/content.js'; console.log(JSON.stringify(data))"], cwd=ROOT)
    data = json.loads(result)
    cards = [card(project, i == 0) for i, project in enumerate(data['projects']) if project['images']]
    page = (ROOT / 'scripts/home.template.html').read_text(encoding='utf-8')
    values = {'CSS': (SITE / 'site.css').read_text(encoding='utf-8'), 'FEATURE': cards[0], 'CARDS': '\n'.join(cards[1:]),
              'DATA': json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c'), 'SCRIPT': (ROOT / 'scripts/gallery-ui.js').read_text(encoding='utf-8')}
    for key, value in values.items():
        page = page.replace('@@' + key + '@@', value)
    (SITE / 'index.html').write_bytes(page.encode('utf-8'))


if __name__ == '__main__':
    main()
