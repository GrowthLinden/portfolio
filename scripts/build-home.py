"""Build the static portfolio and its high-quality responsive screenshots."""

import html
import io
import json
from pathlib import Path
import subprocess

from PIL import Image, ImageChops, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'docs'
esc = html.escape


def encode_webp(image, quality):
    buffer = io.BytesIO()
    image.save(buffer, 'WEBP', quality=quality, method=6)
    return buffer.getvalue()


def enhance_text_edges(image):
    # 只增强明显的亮度边缘，每通道最多调整 7 级，避免细字周围出现明显光晕。
    rgb = image.convert('RGB')
    light = rgb.convert('L')
    detail = ImageChops.subtract(light, light.filter(ImageFilter.GaussianBlur(0.8)), offset=128)
    delta = detail.point(lambda x: 128 if abs(x - 128) < 4 else 128 + max(-7, min(7, round((x - 128) * 0.32))))
    return Image.merge('RGB', [ImageChops.add(channel, delta, offset=-128) for channel in rgb.split()])


def squared_error(encoded, reference):
    with Image.open(io.BytesIO(encoded)) as decoded:
        difference = ImageChops.difference(decoded.convert('RGB'), reference)
        return sum(ImageStat.Stat(difference).sum2)


def sharp_sources(photo):
    source = SITE / photo['src']
    master_url = photo.pop('master', None)
    full = SITE / master_url if master_url else source
    candidates = []
    with Image.open(source) as original, Image.open(full) as master:
        if master.size != original.size or full.stat().st_size > source.stat().st_size:
            raise ValueError(f'原图裁切不一致或超过原有流量预算：{full}')
        width, height = original.size
        sizes = (384, 640) if height > width else (800, 1200)
        for size in sizes:
            if size >= width:
                continue
            image = original.resize((size, round(height * size / width)), Image.Resampling.LANCZOS)
            baseline = encode_webp(image, 93)
            if len(baseline) >= source.stat().st_size * 0.9:
                continue
            filename = f'{source.stem}-{size}.webp'
            payload = baseline
            enhanced = enhance_text_edges(image)
            # 固定每个尺寸的传输预算，找不到合适编码时沿用已有版本。
            for quality in (92, 91, 90):
                candidate = encode_webp(enhanced, quality)
                if len(candidate) <= len(baseline) * 0.96:
                    filename = f'{source.stem}-{size}-v2.webp'
                    payload = candidate
                    break
            if master_url:
                if full.stat().st_size <= len(payload):
                    continue
                # 从原始像素直接缩放，只有文件不变大且更接近目标像素才替换旧预览。
                target = enhance_text_edges(master.resize(image.size, Image.Resampling.LANCZOS))
                budget = len(payload)
                for quality in (93, 92, 91, 90):
                    direct = encode_webp(target, quality)
                    if len(direct) <= budget:
                        if squared_error(direct, target) < squared_error(payload, target):
                            filename = f'{source.stem}-{size}-source.webp'
                            payload = direct
                        break
            path = SITE / 'media/sharp' / filename
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(payload)
            candidates.append(f'{path.relative_to(SITE).as_posix()} {size}w')
    if master_url:
        photo['src'] = master_url
    candidates.append(f'{photo["src"]} {width}w')
    photo['srcset'] = ', '.join(candidates)
    return width, height


def link(project, index, cls, content, label=''):
    aria = f' aria-label="{esc(label)}"' if label else ''
    return f'<a class="{cls}" href="{esc(project["images"][index]["src"])}" data-slide="{index}" aria-haspopup="dialog"{aria}>{content}</a>'


def card(project, featured):
    title = esc(project['title'])
    frames = []
    phones = project['cover'] == 'phones'
    sizes = ('(max-width: 600px) 40vw, (max-width: 780px) 22vw, min(17vw, 245px)' if phones
             else '(max-width: 600px) 90vw, min(44vw, 580px)')
    for i, photo in enumerate(project['images']):
        width, height = sharp_sources(photo)
        if i >= (2 if phones else 1):
            continue
        priority = 'fetchpriority="high"' if featured and i == 0 else ''
        loading = 'eager' if featured else 'lazy'
        frames.append(f'<span class="frame frame-{i}" data-state="loading"><img width="{width}" height="{height}" '
                      f'srcset="{esc(photo["srcset"])}" sizes="{sizes}" src="{esc(photo["src"])}" '
                      f'loading="{loading}" decoding="async" {priority} alt="{esc(photo["label"])}"></span>')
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
    if featured:
        strip = ''.join(link(project, i, 'image-link', esc(photo['label'])) for i, photo in enumerate(project['images']))
        return f'<section class="hero" id="feature" data-project="{pid}" aria-labelledby="feature-title">{copy}{stage}<div class="strip" role="group" aria-label="直接打开项目运行图">{strip}</div></section>'
    return f'<article class="project" data-project="{pid}">{stage}{copy}</article>'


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
