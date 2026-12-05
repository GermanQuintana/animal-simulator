"""Incrusta las fotos de assets/img/*.jpg en assets/img/embedded.js como data URLs.
Así la web funciona abriendo index.html con doble clic (sin servidor local).
Uso: python tools/embed-images.py   (redimensiona a 1600 px si Pillow está instalado)"""
import base64, io, json, pathlib, sys

root = pathlib.Path(__file__).resolve().parent.parent
img_dir = root / 'assets' / 'img'
out = {}
for p in sorted(img_dir.glob('*.jpg')):
    data = p.read_bytes()
    try:
        from PIL import Image
        im = Image.open(io.BytesIO(data)).convert('RGB')
        im.thumbnail((1600, 1600))
        buf = io.BytesIO(); im.save(buf, 'JPEG', quality=84, optimize=True, progressive=True)
        data = buf.getvalue()
    except ImportError:
        pass
    out[p.stem] = 'data:image/jpeg;base64,' + base64.b64encode(data).decode()
    print(f'{p.name}: {len(data)//1024} KB')
js = 'window.WAIRUA = window.WAIRUA || {};\nWAIRUA.EMBEDDED = ' + json.dumps(out) + ';\n'
(img_dir / 'embedded.js').write_text(js, encoding='utf-8')
print('Escrito', img_dir / 'embedded.js')
