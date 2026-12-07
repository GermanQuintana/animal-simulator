/* WAIRUA · motor de simulación visual (WebGL 1, sin dependencias)
   Pipeline por especie: color (en RGB lineal) -> desenfoque separable con
   sigma variable (agudeza + estría visual) -> composición (split, ventana de Snell). */
(function () {
  'use strict';
  /* Tipo de archivo, con la extensión como respaldo cuando el móvil no lo indica. */
  (window.WAIRUA = window.WAIRUA || {}).fileKind = function (file) {
    const t = file.type || '';
    if (t.startsWith('image/')) return 'image';
    if (t.startsWith('video/')) return 'video';
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (/^(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/.test(ext)) return 'image';
    if (/^(mp4|m4v|mov|webm|3gp|mkv)$/.test(ext)) return 'video';
    return t ? 'other' : 'image';
  };

  const VERT = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main(){ v_uv = a_pos*0.5+0.5; gl_Position = vec4(a_pos,0.,1.); }`;

  const COLOR_FRAG = `
    precision highp float;
    varying vec2 v_uv;
    uniform sampler2D u_src, u_heat;
    uniform mat3 u_cvd;
    uniform float u_sat, u_light, u_gain, u_depth, u_water, u_uv, u_time, u_flipY, u_mode;
    vec3 iron(float t){ t=clamp(t,0.,1.); return clamp(vec3(1.6*t-0.15, 2.0*t*t-0.35, 0.5*sin(t*3.1416*1.4)+ (t>0.85?(t-0.85)*5.:0.)),0.,1.); }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)) + u_time*37.0) * 43758.5453); }
    vec3 toLin(vec3 c){ return pow(max(c,0.0), vec3(2.2)); }
    vec3 toSRGB(vec3 c){ return pow(clamp(c,0.0,1.0), vec3(1.0/2.2)); }
    void main(){
      vec2 uv = vec2(v_uv.x, u_flipY > 0.5 ? 1.0 - v_uv.y : v_uv.y);
      vec3 s = texture2D(u_src, uv).rgb;
      vec3 c = toLin(s);

      // Estimación ilustrativa de reflectancia UV: superficies muy saturadas
      // en azul/violeta y blancos brillantes. No es una medida.
      float uvEst = 0.0;
      if (u_uv > 0.0 || (u_mode > 0.5 && u_mode < 1.5)) {
        float mx = max(s.r, max(s.g, s.b));
        float mn = min(s.r, min(s.g, s.b));
        float sat = mx > 0.0 ? (mx - mn) / mx : 0.0;
        float blueish = smoothstep(0.0, 0.35, s.b - 0.5*(s.r + s.g) + 0.15);
        float whites = smoothstep(0.78, 0.98, mn);
        float yellowCentre = smoothstep(0.25, 0.6, s.r + s.g - 2.0*s.b) * smoothstep(0.55,0.9,mx);
        uvEst = clamp(blueish*sat*0.8 + whites*0.5 + yellowCentre*0.35, 0.0, 1.0);
      }

      // Atenuación del agua (Beer-Lambert simplificado, coeficientes orientativos por metro)
      if (u_water > 0.5) {
        vec3 k = vec3(0.42, 0.075, 0.035);
        vec3 t = exp(-k * u_depth);
        vec3 waterCol = vec3(0.004, 0.06, 0.085);
        c = c * t + waterCol * (1.0 - exp(-0.18 * u_depth));
      }

      // Abeja: sin receptor para el rojo; el UV (estimado) se muestra en magenta
      if (u_mode > 0.5 && u_mode < 1.5) {
        float uvL = pow(uvEst, 2.2);
        c = vec3(uvL * 0.75 + c.r * 0.06, c.g, c.b * 0.9 + uvL * 0.55);
      }
      // Serpiente: calor estimado (el RGB no contiene temperatura; heurística ilustrativa)
      float heat = 0.0;
      if (u_mode > 1.5) heat = texture2D(u_heat, v_uv).r;
      // Dicromacia (Machado 2009, en RGB lineal)
      c = u_cvd * c;

      // Saturación percibida
      float L = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(L), c, u_sat);

      // Luz ambiente: la escena se oscurece; cada especie recupera parte con su ganancia
      float night = 1.0 - u_light;
      if (night > 0.0) {
        float ambient = mix(1.0, 0.05, night);
        float gain = min(u_gain, 1.0/ambient);
        vec3 scot = vec3(dot(c, vec3(0.03, 0.55, 0.42)));
        float rod = smoothstep(0.0, 0.85, night);
        c = mix(c, scot * vec3(0.92, 0.98, 1.06), rod);
        c *= ambient * gain;
        float n = (hash(v_uv*vec2(913.0,577.0)) - 0.5) * 0.09 * night / sqrt(gain);
        c += n;
      }

      vec3 outc = toSRGB(c);
      if (u_mode > 1.5) {
        // el infrarrojo térmico no depende de la luz visible
        float g = dot(outc, vec3(0.299, 0.587, 0.114));
        outc = mix(vec3(g) * 0.55, iron(heat), 0.72);
      }
      if (u_uv > 0.0 && u_mode < 0.5) {
        vec3 uvTint = vec3(0.78, 0.36, 1.0);
        outc = mix(outc, outc*0.55 + uvTint*0.65, uvEst * u_uv);
      }
      gl_FragColor = vec4(outc, 1.0);
    }`;

  // Memoria térmica: el calor de cada píxel se enfría poco a poco, dejando estela
  const HEAT_FRAG = `
    precision highp float;
    varying vec2 v_uv;
    uniform sampler2D u_src, u_prev;
    uniform float u_decay, u_aspect, u_brushR;
    uniform vec3 u_brush; // x, y (uv), intensidad
    void main(){
      vec3 s = texture2D(u_src, vec2(v_uv.x, 1.0 - v_uv.y)).rgb;
      float lum = dot(s, vec3(0.299, 0.587, 0.114));
      float warm = smoothstep(0.03, 0.22, s.r - max(s.g, s.b)) * smoothstep(0.1, 0.4, lum);
      float now = clamp(0.12*lum + 0.9*warm, 0.0, 1.0);
      float prev = texture2D(u_prev, v_uv).r;
      vec2 d = (v_uv - u_brush.xy) * vec2(u_aspect, 1.0);
      float b = u_brush.z * exp(-dot(d, d) / (u_brushR * u_brushR));
      float h = max(now, min(1.0, prev * u_decay + b));
      gl_FragColor = vec4(h, now, 0.0, 1.0);
    }`;

  const BLUR_FRAG = `
    precision highp float;
    varying vec2 v_uv;
    uniform sampler2D u_src;
    uniform vec2 u_dir;      // (1/w,0) o (0,1/h)
    uniform float u_sigma;   // px en el centro
    uniform float u_streak;  // 0..1 estría visual horizontal
    uniform float u_periph;  // desenfoque periférico extra
    uniform float u_extra;   // desenfoque añadido por patología (px)
    void main(){
      float dy = abs(v_uv.y - 0.5);
      float r = length((v_uv - 0.5) * vec2(1.0, 0.8));
      float mult = 1.0 + u_streak * smoothstep(0.08, 0.5, dy) * 1.6 + u_periph * smoothstep(0.25, 0.75, r);
      float sigma = u_sigma * mult + u_extra;
      if (sigma < 0.35) { gl_FragColor = texture2D(u_src, v_uv); return; }
      float step = max(sigma / 2.6, 0.5);
      vec3 acc = vec3(0.0); float wsum = 0.0;
      for (int i = -8; i <= 8; i++) {
        float x = float(i) * step;
        float w = exp(-0.5 * x * x / (sigma * sigma));
        acc += texture2D(u_src, v_uv + u_dir * x).rgb * w;
        wsum += w;
      }
      gl_FragColor = vec4(acc / wsum, 1.0);
    }`;

  const FINAL_FRAG = `
    precision highp float;
    varying vec2 v_uv;
    uniform sampler2D u_left, u_right;
    uniform float u_split, u_aspect, u_snell, u_hex;
    uniform float u_pt, u_ps, u_plight; // patología: tipo, gravedad 0..1, luz ambiente
    uniform vec2 u_res;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vnoise(vec2 p){
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
    }
    // r: distancia al centro normalizada (1 = esquina)
    float radial(vec2 uv){ vec2 p = (uv - 0.5) * vec2(u_aspect, 1.0); return length(p) / (0.5 * length(vec2(u_aspect, 1.0))); }
    vec3 patho(sampler2D t, vec2 uv){
      float s = u_ps;
      vec2 q = uv;
      float edge = 0.0;
      if (u_pt > 3.5 && u_pt < 4.5) {
        // desprendimiento: «cortina» desde arriba con borde ondulado y distorsión cercana
        float lim = 1.02 - s * 1.08 + 0.05 * sin(uv.x * 9.0 + 1.3) + 0.025 * sin(uv.x * 23.0);
        float d = uv.y - lim;            // >0 dentro de la zona despegada
        edge = smoothstep(-0.16, 0.0, d);
        q += vec2(sin(uv.y * 60.0) * 0.012, sin(uv.x * 45.0) * 0.015) * smoothstep(-0.16, 0.0, d) * (1.0 - smoothstep(0.0, 0.05, d));
      }
      vec3 c = texture2D(t, clamp(q, 0.0, 1.0)).rgb;
      float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
      float r = radial(uv);
      if (u_pt < 1.5) {                                   // cataratas
        vec3 haze = vec3(0.86, 0.85, 0.80);
        float spots = smoothstep(0.45, 0.8, vnoise(uv * vec2(u_aspect, 1.0) * 5.0 + 3.0)) * smoothstep(0.1, 0.6, s);
        c = mix(vec3(lum), c, 1.0 - 0.55 * s);
        c = mix(c, haze, clamp(s * 0.5 + spots * 0.45, 0.0, 0.95));
        c = mix(c, haze * (0.62 + 0.38 * lum), smoothstep(0.8, 1.0, s) * 0.92);
      } else if (u_pt < 2.5) {                            // esclerosis nuclear
        c = mix(vec3(lum), c, 0.9);
        c = mix(c, vec3(0.78, 0.82, 0.88), 0.07 * s);
      } else if (u_pt < 3.5) {                            // glaucoma
        float R = mix(1.15, 0.1, s);
        float m = smoothstep(R, R - 0.3, r);
        c = mix(c, vec3(0.62, 0.70, 0.80) * (0.4 + 0.6 * lum), s * 0.3);  // edema corneal
        c *= 1.0 - 0.35 * s;
        c = mix(c * 0.05, c, m);
      } else if (u_pt < 4.5) {                            // desprendimiento
        c = mix(c, c * 0.05 + vec3(0.01), edge);
      } else if (u_pt < 5.5) {                            // atrofia progresiva de retina
        float night = smoothstep(0.0, 0.45, s);
        c *= mix(1.0, smoothstep(0.08, 0.75, u_plight), night);
        float R = mix(1.35, 0.05, smoothstep(0.35, 1.0, s));
        c = mix(c * 0.04, c, smoothstep(R, R - 0.3, r));
      }
      return c;
    }
    vec3 hexSample(sampler2D t, vec2 uv){
      float cells = 72.0;
      vec2 p = uv * vec2(u_aspect, 1.0) * cells / 1.7320508;
      vec2 r = vec2(1.0, 1.7320508), h = r * 0.5;
      vec2 a = mod(p, r) - h, b = mod(p - h, r) - h;
      vec2 g = dot(a, a) < dot(b, b) ? a : b;
      vec2 cen = (p - g) * 1.7320508 / cells / vec2(u_aspect, 1.0);
      vec3 c = texture2D(t, clamp(cen, 0.0, 1.0)).rgb;
      float e = smoothstep(0.38, 0.5, length(g));
      return c * (1.0 - 0.45 * e);
    }
    vec3 snell(sampler2D t, vec2 uv){
      vec2 p = (uv - 0.5) * vec2(u_aspect, 1.0);
      float r = length(p);
      float R = 0.47;
      if (r < R) {
        float k = r / R;
        // comprime 180° del exterior en ~97° del cono de Snell
        float theta = asin(clamp(k, 0.0, 1.0)) / 1.5708;
        vec2 dir = r > 0.0 ? p / r : vec2(0.0);
        vec2 q = dir * theta * 0.5 * vec2(1.0/u_aspect, 1.0) * 1.35;
        vec3 c = texture2D(t, clamp(q + 0.5, 0.0, 1.0)).rgb;
        float edge = smoothstep(R*0.86, R, r);
        return mix(c, c * vec3(0.7, 0.9, 1.0) + vec3(0.02, 0.05, 0.06), edge);
      }
      // fuera: reflexión total interna, la superficie actúa como espejo oscuro
      vec2 m = vec2(uv.x, 1.0 - uv.y);
      vec3 refl = texture2D(t, m).rgb * 0.22 + vec3(0.0, 0.05, 0.07);
      float ring = exp(-pow((r - R) * 60.0, 2.0)) * 0.25;
      return refl + ring * vec3(0.5, 0.9, 1.0);
    }
    void main(){
      bool right = v_uv.x >= u_split;
      vec3 c;
      if (right && u_pt > 0.5) c = patho(u_right, v_uv);
      else if (right) c = u_snell > 0.5 ? snell(u_right, v_uv) : (u_hex > 0.5 ? hexSample(u_right, v_uv) : texture2D(u_right, v_uv).rgb);
      else c = texture2D(u_left, v_uv).rgb;
      gl_FragColor = vec4(c, 1.0);
    }`;

  // Machado et al. 2009, severidad 1.0 (filas)
  const MATS = {
    none:   [1,0,0, 0,1,0, 0,0,1],
    deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.011820, 0.042940, 0.968881],
    protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998]
  };
  // WebGL espera column-major
  function colMajor(m) { return new Float32Array([m[0],m[3],m[6], m[1],m[4],m[7], m[2],m[5],m[8]]); }

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(gl, frag) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, 'a_pos');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
    return { p, u };
  }

  class SenseEngine {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false });
      if (!gl) throw new Error('WebGL no disponible');
      this.gl = gl;
      this.pColor = program(gl, COLOR_FRAG);
      this.pBlur = program(gl, BLUR_FRAG);
      this.pFinal = program(gl, FINAL_FRAG);
      this.pHeat = program(gl, HEAT_FRAG);
      this.heat = []; this.heatIdx = 0;
      this.brush = null;
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.src = this._tex();
      this.fbos = [];
      this.w = 0; this.h = 0;
      this.source = null;
      this.t0 = performance.now();
    }
    _tex() {
      const gl = this.gl, t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    _fbo(w, h) {
      const gl = this.gl, tex = this._tex();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { fb, tex };
    }
    /** el: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement */
    setSource(el, maxSide = 1600) {
      this.source = el;
      const sw = el.videoWidth || el.naturalWidth || el.width;
      const sh = el.videoHeight || el.naturalHeight || el.height;
      const k = Math.min(1, maxSide / Math.max(sw, sh));
      const w = Math.round(sw * k), h = Math.round(sh * k);
      if (w !== this.w || h !== this.h) {
        this.w = w; this.h = h;
        this.canvas.width = w; this.canvas.height = h;
        const gl = this.gl;
        this.fbos.forEach(f => { gl.deleteFramebuffer(f.fb); gl.deleteTexture(f.tex); });
        // 0,1,2: animal (color, blurH, blurV) · 3,4,5: humano
        this.fbos = [0,1,2,3,4,5].map(() => this._fbo(w, h));
        this.heat.forEach(f => { gl.deleteFramebuffer(f.fb); gl.deleteTexture(f.tex); });
        this.heat = [this._fbo(w, h), this._fbo(w, h)];
      }
      /* Las fotos de móvil (12 a 200 Mpx) superan el tamaño máximo de textura de muchas
         GPU Android (4096 px): la imagen se reduce primero en un canvas al tamaño de trabajo. */
      if (k < 1) {
        this.scaler = this.scaler || document.createElement('canvas');
        this.scaler.width = w; this.scaler.height = h;
        this.scalerCtx = this.scaler.getContext('2d');
        this.scalerCtx.imageSmoothingQuality = 'high';
      }
      this.scaled = k < 1;
      this.upload();
    }
    upload() {
      const gl = this.gl;
      if (!this.source) return;
      let src = this.source;
      if (this.scaled) {
        try { this.scalerCtx.drawImage(this.source, 0, 0, this.w, this.h); src = this.scaler; }
        catch (e) { console.warn('[WAIRUA] no se pudo reducir la fuente', e); }
      }
      gl.bindTexture(gl.TEXTURE_2D, this.src);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      } catch (e) { console.warn('[WAIRUA] no se pudo leer la fuente', e); }
    }
    _draw(target) {
      const gl = this.gl;
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
      gl.viewport(0, 0, this.w, this.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    clearHeat() {
      const gl = this.gl;
      this.heat.forEach(f => { gl.bindFramebuffer(gl.FRAMEBUFFER, f.fb); gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT); });
    }
    _updateHeat(env) {
      const gl = this.gl;
      const prev = this.heat[this.heatIdx], next = this.heat[1 - this.heatIdx];
      gl.useProgram(this.pHeat.p);
      const u = this.pHeat.u;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.src);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, prev.tex);
      gl.uniform1i(u.u_src, 0); gl.uniform1i(u.u_prev, 1);
      gl.uniform1f(u.u_decay, env.heatDecay ?? 0.994);
      gl.uniform1f(u.u_aspect, this.w / this.h);
      gl.uniform1f(u.u_brushR, 0.035);
      const b = this.brush;
      gl.uniform3f(u.u_brush, b ? b.x : -9, b ? 1 - b.y : -9, b ? (b.strength ?? 0.35) : 0);
      this.brush = null;
      this._draw(next);
      gl.activeTexture(gl.TEXTURE0);
      this.heatIdx = 1 - this.heatIdx;
    }
    _pipeline(cfg, env, base) {
      const gl = this.gl;
      const [fColor, fH, fV] = [this.fbos[base], this.fbos[base+1], this.fbos[base+2]];
      // color
      gl.useProgram(this.pColor.p);
      const u = this.pColor.u;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.src);
      gl.uniform1i(u.u_src, 0);
      gl.uniformMatrix3fv(u.u_cvd, false, colMajor(MATS[cfg.matrix || 'none']));
      gl.uniform1f(u.u_sat, cfg.sat ?? 1);
      gl.uniform1f(u.u_light, env.light ?? 1);
      gl.uniform1f(u.u_gain, cfg.gain ?? 1);
      gl.uniform1f(u.u_depth, env.depth ?? 3);
      gl.uniform1f(u.u_water, cfg.water ? 1 : 0);
      gl.uniform1f(u.u_uv, cfg.uv && env.uv ? env.uv : 0);
      gl.uniform1f(u.u_time, ((performance.now() - this.t0) / 1000) % 100);
      gl.uniform1f(u.u_flipY, 1);
      gl.uniform1f(u.u_mode, cfg.mode === 'bee' ? 1 : cfg.mode === 'thermal' ? 2 : 0);
      if (cfg.mode === 'thermal') {
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.heat[this.heatIdx].tex);
        gl.uniform1i(u.u_heat, 1);
        gl.activeTexture(gl.TEXTURE0);
      }
      this._draw(fColor);
      // desenfoque por agudeza
      const ppd = this.w / (env.sceneDeg || 16);
      const humanSigma = ppd / (60 * 2.5);
      const sigma = Math.max(0, ppd / ((cfg.acuity || 60) * 2.5) - humanSigma) * (env.acuityScale ?? 1);
      gl.useProgram(this.pBlur.p);
      const b = this.pBlur.u;
      gl.uniform1i(b.u_src, 0);
      gl.uniform1f(b.u_sigma, sigma);
      gl.uniform1f(b.u_streak, cfg.streak || 0);
      gl.uniform1f(b.u_periph, cfg.periph ?? (cfg.acuity < 30 ? 0.8 : 0.2));
      gl.uniform1f(b.u_extra, (cfg.extraBlur || 0) * this.w / 1000);
      gl.bindTexture(gl.TEXTURE_2D, fColor.tex);
      gl.uniform2f(b.u_dir, 1 / this.w, 0);
      this._draw(fH);
      gl.bindTexture(gl.TEXTURE_2D, fH.tex);
      gl.uniform2f(b.u_dir, 0, 1 / this.h);
      this._draw(fV);
      return fV.tex;
    }
    /**
     * animal: config sim de la especie (+ gain)
     * env: { light 0..1, depth m, sceneDeg, uv 0..1, split 0..1, snell bool }
     */
    render(animal, env) {
      if (!this.source || !this.w) return;
      if (this.source instanceof HTMLVideoElement) this.upload();
      const gl = this.gl;
      const human = env.left || { matrix: 'none', sat: 1, acuity: 60, gain: 1, streak: 0, periph: 0.1 };
      const split = env.split ?? 0;
      if (animal.mode === 'thermal' || (env.left && env.left.mode === 'thermal')) this._updateHeat(env);
      const texA = this._pipeline(animal, env, 0);
      const texH = split > 0 ? this._pipeline(human, env, 3) : texA;
      gl.useProgram(this.pFinal.p);
      const f = this.pFinal.u;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texH);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texA);
      gl.uniform1i(f.u_left, 0); gl.uniform1i(f.u_right, 1);
      gl.uniform1f(f.u_split, split);
      gl.uniform1f(f.u_aspect, this.w / this.h);
      gl.uniform1f(f.u_snell, env.snell ? 1 : 0);
      gl.uniform1f(f.u_hex, animal.hex ? 1 : 0);
      const pt = animal.patho || null;
      gl.uniform1f(f.u_pt, pt ? pt.type : 0);
      gl.uniform1f(f.u_ps, pt ? pt.sev : 0);
      gl.uniform1f(f.u_plight, env.light ?? 1);
      this._draw(null);
      gl.activeTexture(gl.TEXTURE0);
    }
  }

  /** Convierte la ficha de especie en la configuración del motor */
  SenseEngine.configFor = function (sp) {
    if (!sp || sp.id === 'human') return { matrix: 'none', sat: 1, acuity: 60, gain: 1, streak: 0, periph: 0.1 };
    const s = sp.sim;
    return {
      matrix: s.matrix, sat: s.sat, acuity: s.acuity, gain: sp.vision.lowLight,
      streak: s.streak, water: !!s.water, uv: !!s.uv, mode: s.mode || null, hex: !!s.hex
    };
  };

  window.WAIRUA = window.WAIRUA || {};
  WAIRUA.SenseEngine = SenseEngine;
})();
