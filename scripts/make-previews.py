"""Generate responsive WebP previews for one portfolio screenshot."""

import argparse
from pathlib import Path

from PIL import Image, ImageOps


MEDIA = Path(__file__).resolve().parents[1] / 'docs' / 'media'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('filename', help='Original image filename inside docs/media')
    parser.add_argument('widths', nargs='+', type=int, help='Preview widths in pixels')
    args = parser.parse_args()
    source = MEDIA / args.filename
    if source.resolve().parent != MEDIA or min(args.widths) < 1:
        parser.error('Use a filename inside docs/media and positive widths.')

    directory = MEDIA / 'previews'
    directory.mkdir(exist_ok=True)
    candidates = []
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original)
        for width in sorted({min(width, image.width) for width in args.widths}):
            height = max(1, round(width * image.height / image.width))
            preview = image.resize((width, height), Image.Resampling.LANCZOS)
            output = directory / f'{source.stem}-{width}.webp'
            preview.save(output, 'WEBP', quality=76, method=6, exif=b'', xmp=b'', icc_profile=b'')
            candidates.append(f'media/previews/{output.name} {width}w')
    print(', '.join(candidates))


if __name__ == '__main__':
    main()
