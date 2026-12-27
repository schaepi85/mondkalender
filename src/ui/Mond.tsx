import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { libration, mondstand } from '../../shared/himmel.ts';
import { bildnummer } from '../lib/band.ts';
import { pfad } from '../lib/vorrat.ts';

const VERTEX = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }`;

/** Kugel per Strahlschnitt: NASA-Farbkarte, Relief aus der Höhenkarte, Licht aus der echten Phase. */
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; out vec4 aus;
uniform sampler2D farbe, relief; uniform float phase; uniform vec2 lib; uniform float px;
const float PI = 3.14159265;
vec2 karte(vec3 n){ return vec2(atan(n.x, n.z) / (2. * PI) + .5, .5 - asin(clamp(n.y, -1., 1.)) / PI); }
void main(){
  vec2 q = v / .985; float r2 = dot(q, q);
  float rand = clamp((1. - sqrt(r2)) * px + .5, 0., 1.);
  if (rand <= 0.) { aus = vec4(0.); return; }
  float z = sqrt(max(0., 1. - r2)); vec3 n = vec3(q, z);
  float cx = cos(lib.x), sx = sin(lib.x), cy = cos(lib.y), sy = sin(lib.y);
  vec3 s = vec3(n.x, cx * n.y + sx * n.z, -sx * n.y + cx * n.z);
  s = vec3(cy * s.x + sy * s.z, s.y, -sy * s.x + cy * s.z);
  vec2 uv = karte(s); vec2 e = vec2(2.2 / 3072., 2.2 / 1536.);
  vec3 c = textureLod(farbe, uv, 0.).rgb;
  float hx = textureLod(relief, uv + vec2(e.x, 0.), 0.).r - textureLod(relief, uv - vec2(e.x, 0.), 0.).r;
  float hy = textureLod(relief, uv - vec2(0., e.y), 0.).r - textureLod(relief, uv + vec2(0., e.y), 0.).r;
  vec3 b = normalize(vec3(n.x - 11.5 * hx * n.z, n.y - 11.5 * hy, n.z));
  vec3 l = vec3(sin(phase), 0., -cos(phase));
  float roh = clamp(dot(n, l), 0., 1.), nl = clamp(dot(b, l), 0., 1.);
  float tag = clamp(roh * 14., 0., 1.);
  float licht = nl / (nl + z + .05) * 1.9 * tag;
  vec3 o = pow(clamp(c * licht * 1.62 * vec3(1.04, .985, .90), 0., 1.), vec3(.88));
  o += c * vec3(.10, .12, .15) * (1. - tag) * (.4 + .6 * z);
  float a = rand * clamp(.62 + tag, 0., 1.);
  aus = vec4(o * a, a);
}`;

export interface MondGriff { setze(ms: number): void }

export function Mond({ ref, onBereit }: { ref: Ref<MondGriff>; onBereit?: () => void }) {
  const flaeche = useRef<HTMLCanvasElement>(null);
  const ersatz = useRef<HTMLDivElement>(null);
  const letzte = useRef(0);
  const male = useRef<(ms: number) => void>(undefined);

  useImperativeHandle(ref, () => ({
    setze(ms) {
      letzte.current = ms;
      if (male.current) male.current(ms);
      else if (ersatz.current) { const i = bildnummer(mondstand(ms).phase); ersatz.current.style.backgroundPosition = `${((i % 10) / 9) * 100}% ${(Math.floor(i / 10) / 5) * 100}%`; }
    },
  }));

  useEffect(() => {
    const el = flaeche.current!;
    const gl = el.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    let da = true;
    const teil = (art: number, text: string) => { const s = gl.createShader(art)!; gl.shaderSource(s, text); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, teil(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(prog, teil(gl.FRAGMENT_SHADER, FRAGMENT)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const lade = async (name: string, platz: number) => {
      const antwort = await fetch(pfad(`moon/${name}`));
      if (!antwort.ok) throw new Error(`Mondkarte ${name} fehlt`);
      const bild = await createImageBitmap(await antwort.blob(), { colorSpaceConversion: 'none' });
      if (!da) return;
      gl.activeTexture(gl.TEXTURE0 + platz); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild); bild.close();
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    const zeichne = (ms: number) => {
      const d = Math.min(devicePixelRatio || 1, 2), g = Math.round(el.clientWidth * d);
      if (el.width !== g) { el.width = g; el.height = g; }
      gl.viewport(0, 0, g, g);
      const l = libration(ms);
      gl.uniform1f(u('phase'), (mondstand(ms).phase * Math.PI) / 180);
      gl.uniform2f(u('lib'), (l.lat * Math.PI) / 180, (l.lon * Math.PI) / 180);
      gl.uniform1f(u('px'), g / 2);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    Promise.all([lade('farbe', 0), lade('hoehe', 1)]).then(() => {
      if (!da) return;
      gl.uniform1i(u('farbe'), 0); gl.uniform1i(u('relief'), 1);
      male.current = zeichne; zeichne(letzte.current); el.dataset.bereit = 'ja'; onBereit?.();
    }).catch(() => undefined);
    const ro = new ResizeObserver(() => male.current?.(letzte.current)); ro.observe(el);
    return () => { da = false; ro.disconnect(); male.current = undefined; gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  }, []);

  return (
    <div className="mond" aria-hidden="true">
      <div className="mond-ersatz" ref={ersatz} />
      <canvas ref={flaeche} />
    </div>
  );
}

export function Phasenbild({ phase, groesse, className = '' }: { phase: number; groesse?: number; className?: string }) {
  const i = bildnummer(phase);
  return <span aria-hidden="true" className={`phasenbild ${className}`} style={{ width: groesse, height: groesse, backgroundPosition: `${((i % 10) / 9) * 100}% ${(Math.floor(i / 10) / 5) * 100}%` }} />;
}
