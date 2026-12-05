"""Regenera js/i18n-en.js a partir de tools/i18n-en.json.

El diccionario va de español (clave) a inglés (valor). Las claves con '#'
son plantillas: cada '#' recoge un número del texto original.
Uso: python3 tools/build-i18n.py
"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
d = json.loads((root / 'tools/i18n-en.json').read_text(encoding='utf-8'))
js = ('/* Generado desde tools/i18n-en.json (español -> inglés). */\n'
      'window.WAIRUA=window.WAIRUA||{};WAIRUA.I18N_EN=' + json.dumps(d, ensure_ascii=False, indent=0, sort_keys=True) + ';\n')
(root / 'js/i18n-en.js').write_text(js, encoding='utf-8')
print(len(d), 'entradas')
