import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { libration, mondstand } from '../../shared/himmel.ts';
import { bildnummer } from '../lib/band.ts';
import { pfad } from '../lib/vorrat.ts';

const VERTEX = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }`;

/** Kugel per Strahlschnitt mit gedrucktem Gesicht. Das Licht kommt aus der echten Phase, die dunkle Seite zeigt den Druck als Negativ in Blau und Gold. */
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; out vec4 aus;
uniform sampler2D gesicht; uniform float phase, px; uniform vec2 lib, blick;
void main(){
  vec2 q = v / .985; float r2 = dot(q, q);
  float rand = clamp((1. - sqrt(r2)) * px + .5, 0., 1.);
  if (rand <= 0.) { aus = vec4(0.); return; }
  float z = sqrt(max(0., 1. - r2)); vec3 n = vec3(q, z);
  vec2 w = lib + blick; float cx = cos(w.x), sx = sin(w.x), cy = cos(w.y), sy = sin(w.y);
  vec3 s = vec3(n.x, cx * n.y + sx * n.z, -sx * n.y + cx * n.z); s = vec3(cy * s.x + sy * s.z, s.y, -sy * s.x + cy * s.z);
  vec3 c = texture(gesicht, vec2(.5) + vec2(s.x, -s.y) * .492).rgb; float hell = dot(c, vec3(.3, .59, .11));
  float l = q.x * sin(phase) - z * cos(phase);
  // Die Schattengrenze folgt den Schnitten im Druck, statt weich zu verlaufen
  float tag = smoothstep(-.03, .05, l + (hell - .62) * .22);
  vec3 t = c * mix(.84, 1.04, smoothstep(0., .55, l)); float strich = smoothstep(.72, .34, hell);
  vec3 d = mix(vec3(.125, .155, .36), vec3(.80, .62, .32), strich * .62);
  float gold = smoothstep(.12, .3, c.g - c.b) * smoothstep(.5, .7, c.r);
  t += gold * vec3(1., .85, .5) * pow(max(0., sin(q.x * 2.6 + q.y * 1.7 + blick.y * 22.)), 8.) * .45;
  aus = vec4(clamp(mix(d, t, tag), 0., 1.) * rand, rand);
}`;

export interface MondGriff { setze(ms: number): void; blick(x: number, y: number): void }

/** Geschnittener Strahlenkranz: lange und kurze Striche im Wechsel */
const STRAHLEN = Array.from({ length: 72 }, (_, i) => [i * 5, i % 2 ? 78 : 77, i % 6 === 0 ? 96 : i % 3 === 0 ? 90 : i % 2 ? 82 : 85, i % 3 === 0 ? 1.1 : 0.8] as const);

export function Mond({ ref, onBereit }: { ref: Ref<MondGriff>; onBereit?: () => void }) {
  const flaeche = useRef<HTMLCanvasElement>(null);
  const ersatz = useRef<HTMLDivElement>(null);
  const letzte = useRef(0);
  const schau = useRef<[number, number]>([0, 0]);
  const male = useRef<(ms: number) => void>(undefined);

  useImperativeHandle(ref, () => ({
    setze(ms) {
      letzte.current = ms;
      if (male.current) male.current(ms);
      else if (ersatz.current) { const i = bildnummer(mondstand(ms).phase); ersatz.current.style.backgroundPosition = `${((i % 10) / 9) * 100}% ${(Math.floor(i / 10) / 5) * 100}%`; }
    },
    // Das Gesicht dreht sich ein wenig zum Zeiger
    blick(x, y) { if (Math.abs(x - schau.current[0]) + Math.abs(y - schau.current[1]) < 0.002) return; schau.current = [x, y]; male.current?.(letzte.current); },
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
      if (!antwort.ok) throw new Error(`Mondbild ${name} fehlt`);
      const bild = await createImageBitmap(await antwort.blob(), { colorSpaceConversion: 'none' });
      if (!da) return;
      gl.activeTexture(gl.TEXTURE0 + platz); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild); bild.close();
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    const zeichne = (ms: number) => {
      const d = Math.min(devicePixelRatio || 1, 2), g = Math.round(el.clientWidth * d);
      if (el.width !== g) { el.width = g; el.height = g; }
      gl.viewport(0, 0, g, g);
      const l = libration(ms);
      gl.uniform1f(u('phase'), (mondstand(ms).phase * Math.PI) / 180);
      gl.uniform2f(u('lib'), (l.lat * Math.PI) / 180, (l.lon * Math.PI) / 180);
      gl.uniform2f(u('blick'), schau.current[1] * 0.14, -schau.current[0] * 0.2);
      gl.uniform1f(u('px'), g / 2);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    lade('gesicht', 0).then(() => {
      if (!da) return;
      gl.uniform1i(u('gesicht'), 0);
      male.current = zeichne; zeichne(letzte.current); el.dataset.bereit = 'ja'; onBereit?.();
    }).catch(() => undefined);
    const ro = new ResizeObserver(() => male.current?.(letzte.current)); ro.observe(el);
    return () => { da = false; ro.disconnect(); male.current = undefined; gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  }, []);

  return (
    <div className="mond" aria-hidden="true">
      <svg className="strahlen" viewBox="-100 -100 200 200">{STRAHLEN.map(([w, a, b, s], i) => <path key={i} d={`M0 ${-a}V${-b}`} transform={`rotate(${w})`} strokeWidth={s} />)}</svg>
      <div className="mond-ersatz" ref={ersatz} />
      <canvas ref={flaeche} />
    </div>
  );
}

export function Phasenbild({ phase, groesse, className = '' }: { phase: number; groesse?: number; className?: string }) {
  const i = bildnummer(phase);
  return <span aria-hidden="true" className={`phasenbild ${className}`} style={{ width: groesse, height: groesse, backgroundPosition: `${((i % 10) / 9) * 100}% ${(Math.floor(i / 10) / 5) * 100}%` }} />;
}
