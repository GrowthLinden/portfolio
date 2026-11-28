"""Encode gallery reading copies. The portfolio keeps WebP fallbacks and full originals."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess

from PIL import Image

media = Path(__file__).resolve().parents[1] / 'docs' / 'media'


def encode(source):
    with Image.open(source) as img:
        widths = sorted({min(img.width, target) for target in (720, 1080)})
    for width in widths:
        destination = media / 'reading' / f'{source.stem}-{width}.avif'
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(source),
                        '-map_metadata', '-1', '-vf', f'scale={width}:-2:flags=lanczos', '-pix_fmt', 'yuv420p',
                        '-frames:v', '1', '-c:v', 'libaom-av1', '-cpu-used', '6', '-threads', '2',
                        '-still-picture', '1', '-crf', '34', str(destination)], check=True)


if __name__ == '__main__':
    (media / 'reading').mkdir(exist_ok=True)
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(encode, sorted(media.glob('*.webp'))))
