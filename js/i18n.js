/* WAIRUA — idiomas (español / inglés).
   El contenido se escribe en español. En inglés, este módulo traduce al vuelo
   los textos, atributos y rótulos de canvas con el diccionario de js/i18n-en.js.
   El idioma va en la dirección (?lang=en): no se usan cookies ni almacenamiento local. */
(function () {
  'use strict';
  var W = (window.WAIRUA = window.WAIRUA || {});

  function pickLang() {
    var m = /[?&]lang=(es|en)\b/.exec(location.search);
    if (m) return m[1];
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'es';
    return /^(es|gl|ca|eu)\b/i.test(nav) ? 'es' : 'en';
  }

  var lang = pickLang();
  W.lang = lang;
  document.documentElement.lang = lang;
  if (lang === 'en') document.documentElement.classList.add('lang-en');

  /* ---------- diccionario ---------- */
  var DICT = null, TPL = null;
  var NUM = /\d+(?:[.,]\d+)*(?:[  ]\d{3}(?!\d))*/g;

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }

  function ensureDict() {
    if (DICT) return DICT;
    DICT = {}; TPL = {};
    var src = W.I18N_EN || {};
    for (var k in src) {
      var nk = norm(k);
      if (nk.indexOf('#') >= 0) TPL[nk] = src[k];
      else DICT[nk] = src[k];
    }
    return DICT;
  }

  function enNum(n) { return n.replace(/(\d),(\d)/g, '$1.$2'); }

  function lookup(text) {
    var r = lookupRaw(text);
    if (r != null) return r;
    /* puntuación suelta alrededor (". Dicrómata", "Perro:") */
    var m = /^([\s.,:;·()\-–—]*)([\s\S]*?)([\s.,:;·()\-–—]*)$/.exec(text);
    if (m && (m[1] || m[3]) && m[2]) {
      r = lookupRaw(m[2]);
      if (r != null) return m[1] + r + m[3];
    }
    return null;
  }

  function lookupRaw(text) {
    var key = norm(text);
    if (!key) return null;
    ensureDict();
    if (Object.prototype.hasOwnProperty.call(DICT, key)) return DICT[key];
    var nums = key.match(NUM);
    if (!nums) return null;
    var tk = key.replace(NUM, '#');
    if (!Object.prototype.hasOwnProperty.call(TPL, tk)) return null;
    var i = 0;
    return TPL[tk].replace(/#/g, function () { return enNum(nums[i++] || ''); });
  }

  function t(text) {
    if (lang !== 'en' || text == null) return text;
    var s = String(text);
    var r = lookup(s);
    if (r == null) { if (W.i18nMiss) W.i18nMiss(s); return s; }
    var lead = /^\s*/.exec(s)[0], tail = /\s*$/.exec(s)[0];
    return lead + r + tail;
  }
  W.t = t;

  /* ---------- selector de idioma ---------- */
  W.setLang = function (l) {
    var u = new URL(location.href);
    u.searchParams.set('lang', l);
    location.replace(u.toString());
  };

  function mountSwitch() {
    var bar = document.querySelector('.topbar');
    if (!bar || bar.querySelector('.lang-switch')) return;
    var box = document.createElement('div');
    box.className = 'lang-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', lang === 'en' ? 'Language' : 'Idioma');
    [['es', 'ES', 'Español'], ['en', 'EN', 'English']].forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = o[1];
      b.title = o[2];
      b.lang = o[0];
      b.setAttribute('aria-pressed', String(o[0] === lang));
      if (o[0] !== lang) b.addEventListener('click', function () { W.setLang(o[0]); });
      box.appendChild(b);
    });
    bar.appendChild(box);
  }

  /* Los enlaces internos conservan el idioma elegido. */
  function keepLangInLinks(root) {
    if (!/[?&]lang=/.test(location.search)) return;
    var links = (root || document).querySelectorAll('a[href$=".html"], a[href*=".html#"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], h = a.getAttribute('href');
      if (/^[a-z]+:/i.test(h) || /[?&]lang=/.test(h)) continue;
      var p = h.split('#');
      a.setAttribute('href', p[0] + '?lang=' + lang + (p[1] != null ? '#' + p[1] : ''));
    }
  }

  if (lang !== 'en') {
    document.addEventListener('DOMContentLoaded', function () { mountSwitch(); keepLangInLinks(); });
    return;
  }

  /* ---------- traducción del DOM (solo inglés) ---------- */
  var INLINE = { B: 1, I: 1, EM: 1, STRONG: 1, BR: 1, SUP: 1, SUB: 1, ABBR: 1, SMALL: 1, A: 1, SPAN: 1, CITE: 1, Q: 1, MARK: 1, WBR: 1 };
  var SKIP = { SCRIPT: 1, STYLE: 1, CANVAS: 1, TEXTAREA: 1, CODE: 1 };
  var ATTRS = ['alt', 'aria-label', 'title', 'placeholder', 'data-zone', 'data-label', 'aria-valuetext'];
  var done = new WeakMap();

  function hasDirectText(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true;
    return false;
  }

  /* Un bloque se traduce entero (con su marcado en línea) si no tiene hijos con id ni controles. */
  function inlineOnly(el) {
    var all = el.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (!INLINE[c.tagName] || c.id) return false;
    }
    return true;
  }

  function translateAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v && /[a-záéíóúñ]/i.test(v)) {
        var r = lookup(v);
        if (r != null && r !== v) el.setAttribute(ATTRS[i], r);
        else if (r == null && W.i18nMiss) W.i18nMiss(v);
      }
    }
  }

  function translateTextNodes(el, quiet) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType !== 3 || !/[a-záéíóúñ]/i.test(n.nodeValue)) continue;
      var v = n.nodeValue, r = lookup(v);
      if (r != null) {
        var out = /^\s*/.exec(v)[0] + r + /\s*$/.exec(v)[0];
        if (out !== v) n.nodeValue = out;
      } else if (W.i18nMiss && !quiet) W.i18nMiss(v);
    }
  }

  function translateEl(el) {
    if (SKIP[el.tagName]) return;
    if (el.hasAttribute && el.hasAttribute('data-no-i18n')) return;
    translateAttrs(el);
    if (hasDirectText(el)) {
      var html = el.innerHTML;
      if (done.get(el) === html) return;
      if (el.children.length && inlineOnly(el)) {
        var r = lookup(html);
        if (r != null) {
          el.innerHTML = r;
          done.set(el, el.innerHTML);
          var kids = el.getElementsByTagName('*');
          for (var k = 0; k < kids.length; k++) translateAttrs(kids[k]);
          return;
        }
        /* si el bloque completo no está, cada trozo de texto por separado */
        if (W.i18nMiss) W.i18nMiss(html);
        translateTextNodes(el, true);
      } else translateTextNodes(el);
      done.set(el, el.innerHTML);
    }
    var c = el.firstElementChild;
    while (c) { var next = c.nextElementSibling; translateEl(c); c = next; }
  }

  function translateTree(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (root.parentNode) translateEl(root.parentNode); return; }
    if (root.nodeType === 1) translateEl(root);
  }
  W.translateTree = translateTree;

  /* Rótulos dibujados en canvas */
  var C2D = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (C2D) {
    ['fillText', 'strokeText', 'measureText'].forEach(function (fn) {
      var orig = C2D[fn];
      C2D[fn] = function (text) {
        var args = Array.prototype.slice.call(arguments);
        if (typeof text === 'string' && /[a-záéíóúñ]/i.test(text)) args[0] = t(text);
        return orig.apply(this, args);
      };
    });
  }

  /* Diálogos y textos puestos por código */
  var pending = new Set(), scheduled = false;
  function flush() {
    scheduled = false;
    var list = Array.from(pending); pending.clear();
    for (var i = 0; i < list.length; i++) if (list[i].isConnected) translateTree(list[i]);
  }
  var mo = new MutationObserver(function (recs) {
    for (var i = 0; i < recs.length; i++) {
      var r = recs[i];
      if (r.type === 'attributes') { translateAttrs(r.target); continue; }
      var tgt = r.type === 'characterData' ? r.target.parentNode : r.target;
      if (tgt && tgt.nodeType === 1) pending.add(tgt);
    }
    if (!scheduled && pending.size) { scheduled = true; Promise.resolve().then(flush); }
  });

  function start() {
    document.title = t(document.title);
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t(md.getAttribute('content')));
    translateTree(document.body);
    mountSwitch();
    keepLangInLinks();
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  document.addEventListener('DOMContentLoaded', start);
})();
