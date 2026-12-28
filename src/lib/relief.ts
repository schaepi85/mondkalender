import { MOBIL, pfad } from './vorrat.ts';

/**
 * Zeichnet Drucke mit Tiefe: eine Tiefenkarte verschiebt nahe Teile stärker als ferne (Parallaxe),
 * Goldlinien schimmern, wenn sich der Blick bewegt.
 */
const VERTEX = `#version 300 es
in vec2 p; uniform vec4 rahmen; uniform vec2 flaeche; uniform vec2 dreh; out vec2 v; out vec2 px;
void main(){
  v = p; vec2 q = p - .5; vec2 m = rahmen.xy + rahmen.zw * .5;
  // leichte Kippung im Raum: dreh.x um die Hochachse, dreh.y um die Querachse
  float tz = q.x * sin(dreh.x) + q.y * sin(dreh.y); vec2 r = vec2(q.x * cos(dreh.x), q.y * cos(dreh.y)) / (1. + tz * .55);
  px = m + r * rahmen.zw; vec2 g = px / flaeche * 2. - 1.; gl_Position = vec4(g.x, -g.y, 0., 1.);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; in vec2 px; out vec4 aus;
uniform sampler2D bild, tiefe; uniform vec4 zelle, tzelle; uniform vec2 schub, korn; uniform vec3 licht, nebel, ton;
uniform float grund, kraft, dunst, deckung, form, mitte, glanz;
float T(vec2 u){ return texture(tiefe, tzelle.xy + clamp(u, .002, .998) * tzelle.zw).r; }
void main(){
  vec2 u = v; for (int i = 0; i < 7; i++) u = mix(u, v - schub * (T(u) - mitte), .72);
  if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) discard;
  vec4 c = texture(bild, zelle.xy + u * zelle.zw); if (c.a < .004) discard;
  float t = T(u); vec2 e = korn;
  vec2 g = vec2(T(u + vec2(e.x, 0.)) - T(u - vec2(e.x, 0.)), T(u + vec2(0., e.y)) - T(u - vec2(0., e.y)));
  vec3 n = normalize(vec3(-g * form, 1.)); vec3 l = normalize(vec3(licht.xy - px, licht.z));
  float hell = grund + kraft * max(dot(n, l), 0.);
  vec3 r = c.rgb / c.a, f = r * hell * ton;
  // Goldfarbe schimmert wie Blattgold: ein Lichtstreif wandert mit dem Blick, das Korn glitzert
  float gold = smoothstep(.12, .30, r.g - r.b) * smoothstep(.45, .7, r.r) * smoothstep(.0, .12, r.r - r.g) * (1. - smoothstep(.34, .46, r.r - r.g));
  float streif = pow(max(0., sin((px.x * .8 + px.y * .55) / 210. + glanz)), 10.), kornlicht = fract(sin(dot(floor(px * 1.5), vec2(12.99, 78.23))) * 43758.5);
  f += gold * vec3(1., .84, .5) * (streif * .42 + step(.985, kornlicht) * streif * .5);
  f = mix(f, nebel, dunst * pow(1. - t, 1.6));
  aus = vec4(f, 1.) * c.a * deckung;
}`;

export interface Quad {
  bild: string; tiefe: string;
  /** Rechteck in CSS-Pixeln */
  x: number; y: number; w: number; h: number;
  /** Ausschnitt im Bild und in der Tiefenkarte, 0..1 */
  zelle?: [number, number, number, number]; tzelle?: [number, number, number, number];
  /** Parallaxe in Anteilen der Breite */
  schub: [number, number];
  dreh?: [number, number];
  licht: [number, number, number];
  grund?: number; kraft?: number; form?: number; mitte?: number; deckung?: number; dunst?: number; nebel?: [number, number, number]; ton?: [number, number, number];
}
export const rgb = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];

/** Auflösung sinkt, wenn das Gerät die Bilder nicht flüssig zeichnet. */
const guete = { max: MOBIL && innerWidth > 700 ? 1.5 : 2, summe: 0, n: 0 };
function messe(dt: number) {
  if (dt > 200) return; // Tabwechsel
  guete.summe += dt; if (++guete.n < 45) return;
  // im Stromsparmodus zeichnet Safari nur 30 Bilder je Sekunde, das ist kein Grund
  if (guete.summe / guete.n > 38 && guete.max > 1) guete.max = Math.max(1, guete.max - 0.5);
  guete.summe = guete.n = 0;
}

export class Relief {
  private gl: WebGL2RenderingContext; private u: Record<string, WebGLUniformLocation | null> = {};
  private texturen = new Map<string, { t: WebGLTexture; w: number; h: number } | 'lädt' | 'fehlt'>();
  private unterwegs = new Map<string, Promise<void>>();
  private tot = false;
  private el: HTMLCanvasElement; private fertig: () => void;
  static neu(el: HTMLCanvasElement, fertig: () => void): Relief | undefined { try { return new Relief(el, fertig); } catch { return undefined; } }
  private constructor(el: HTMLCanvasElement, fertig: () => void) {
    this.el = el; this.fertig = fertig;
    const gl = el.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
    if (!gl) throw new Error('kein WebGL');
    this.gl = gl;
    const teil = (a: number, t: string) => { const s = gl.createShader(a)!; gl.shaderSource(s, t); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'Shader'); return s; };
    const p = gl.createProgram()!; gl.attachShader(p, teil(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(p, teil(gl.FRAGMENT_SHADER, FRAGMENT)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['rahmen', 'flaeche', 'dreh', 'bild', 'tiefe', 'zelle', 'tzelle', 'schub', 'korn', 'licht', 'nebel', 'ton', 'grund', 'kraft', 'dunst', 'deckung', 'form', 'mitte', 'glanz']) this.u[n] = gl.getUniformLocation(p, n);
    gl.uniform1i(this.u.bild!, 0); gl.uniform1i(this.u.tiefe!, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  private hol(name: string, farbe: boolean) {
    const da = this.texturen.get(name);
    if (da) return typeof da === 'string' ? undefined : da;
    this.texturen.set(name, 'lädt');
    this.unterwegs.set(name, fetch(pfad(name)).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(name))))
      .then((b) => createImageBitmap(b, { premultiplyAlpha: farbe ? 'premultiply' : 'none', colorSpaceConversion: 'none' })).then((b) => {
        if (this.tot) return;
        const gl = this.gl, t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
        if (farbe) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, farbe ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        this.texturen.set(name, { t, w: b.width, h: b.height }); b.close(); this.fertig();
      }).catch(() => { this.texturen.set(name, 'fehlt'); }));
    return undefined;
  }
  /** Fertig, wenn beide Texturen auf der Grafikkarte liegen (oder fehlen) */
  vorladen(bild: string, tiefe: string): Promise<unknown> { this.hol(bild, true); this.hol(tiefe, false); return Promise.all([this.unterwegs.get(bild), this.unterwegs.get(tiefe)]); }
  /** true, wenn alle Quads gezeichnet werden konnten */
  zeichne(quads: Quad[]): boolean {
    const { gl, el, u } = this, d = Math.min(devicePixelRatio || 1, guete.max), b = el.clientWidth, h = el.clientHeight;
    if (!b || !h) return false;
    if (el.width !== Math.round(b * d) || el.height !== Math.round(h * d)) { el.width = Math.round(b * d); el.height = Math.round(h * d); }
    gl.viewport(0, 0, el.width, el.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u.flaeche!, b, h); gl.uniform1f(u.glanz!, zeiger.x * 2.4 + zeiger.y * 1.2 + zeiger.zuletzt / 2600);
    let ganz = true;
    for (const q of quads) {
      const f = this.hol(q.bild, true), t = this.hol(q.tiefe, false);
      if (!f || !t) { ganz = false; continue; }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, f.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t.t);
      const z = q.zelle ?? [0, 0, 1, 1], tz = q.tzelle ?? z;
      gl.uniform4f(u.rahmen!, q.x, q.y, q.w, q.h); gl.uniform4fv(u.zelle!, z); gl.uniform4fv(u.tzelle!, tz); gl.uniform2fv(u.schub!, q.schub); gl.uniform2fv(u.dreh!, q.dreh ?? [0, 0]);
      gl.uniform2f(u.korn!, 1.6 / (t.w * tz[2]), 1.6 / (t.h * tz[3])); gl.uniform3fv(u.licht!, q.licht); gl.uniform3fv(u.nebel!, q.nebel ?? [0, 0, 0]); gl.uniform3fv(u.ton!, q.ton ?? [1, 1, 1]);
      gl.uniform1f(u.grund!, q.grund ?? 0.5); gl.uniform1f(u.kraft!, q.kraft ?? 0.7); gl.uniform1f(u.dunst!, q.dunst ?? 0); gl.uniform1f(u.deckung!, q.deckung ?? 1); gl.uniform1f(u.form!, q.form ?? 9); gl.uniform1f(u.mitte!, q.mitte ?? 0.5);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    return ganz;
  }
  schluss() { this.tot = true; this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}

/** Zeigerposition im Fenster, −1..1, weich nachgeführt. Auf Touchgeräten schwingt das Bild von selbst. */
const zeiger = { x: 0, y: 0, zx: 0, zy: 0, zuletzt: 0 };
if (typeof window !== 'undefined') addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; zeiger.zx = (e.clientX / innerWidth) * 2 - 1; zeiger.zy = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
export function blickwinkel(t: number): [number, number] {
  if (t !== zeiger.zuletzt) { zeiger.zuletzt = t; zeiger.x += (zeiger.zx - zeiger.x) * 0.06; zeiger.y += (zeiger.zy - zeiger.y) * 0.06; }
  return [zeiger.x * 0.75 + Math.sin(t / 3400) * 0.4, zeiger.y * 0.6 + Math.sin(t / 4300 + 1) * 0.25];
}

/** Bildschleife, die nur läuft, solange das Element zu sehen ist. */
export function schleife(el: Element, mal: (t: number) => void, still: boolean): () => void {
  let lauf = 0, da = false, alt = 0;
  const r = (t: number) => { if (!da) return; if (alt) messe(t - alt); alt = t; mal(t); if (!still) lauf = requestAnimationFrame(r); };
  const io = new IntersectionObserver(([e]) => { da = e!.isIntersecting; cancelAnimationFrame(lauf); alt = 0; if (da) lauf = requestAnimationFrame(r); }, { rootMargin: '120px' });
  io.observe(el);
  return () => { da = false; io.disconnect(); cancelAnimationFrame(lauf); };
}
