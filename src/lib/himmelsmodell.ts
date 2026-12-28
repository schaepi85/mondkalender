import {
  AdditiveBlending, AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Group, Line, LineBasicMaterial, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PMREMGenerator, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, RingGeometry, SRGBColorSpace, Scene, ShaderMaterial, SphereGeometry, Sprite, SpriteMaterial, Texture, TorusGeometry, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EclipticGeoMoon, SunPosition } from 'astronomy-engine';
import { ZEICHEN } from '../../shared/zeichen.ts';
import { GOLD, GRUND, KNOCHEN } from './farben.ts';
import { pfad } from './vorrat.ts';

const BAHN = 3.3, INNEN = 4.55, AUSSEN = 6.35, STAND = 5.6;
const rad = (g: number) => (g * Math.PI) / 180;
/** Ekliptikale Länge läuft von oben gesehen gegen den Uhrzeigersinn. */
const ort = (laenge: number, r: number, y = 0) => new Vector3(Math.cos(rad(laenge)) * r, y, -Math.sin(rad(laenge)) * r);

export class HimmelsModell {
  private r: WebGLRenderer; private szene = new Scene(); private kamera = new PerspectiveCamera(32, 1, 0.1, 100); private steuer: OrbitControls;
  private erde: Mesh; private bahn: Mesh; private mond: Mesh; private sonne: Sprite; private licht = new DirectionalLight('#fff3da', 3.4); private strahl: Line; private schein: Sprite;
  private felder: Mesh[] = []; private figuren: { g: Group; m: MeshBasicMaterial; hell: number }[] = [];
  private lon = 0; private breite = 0; private sonnenlon = 0; private ziel = { lon: 0, breite: 0, sonne: 0 }; private lauf = 0; private an = false; private alt = 0; private ro: ResizeObserver; private ruhig: boolean; private auftritt = 0; private fern = 1;
  readonly bereit: Promise<void>; private tot = false;
  private uSonne = { value: new Vector3(1, 0, 0) };

  constructor(el: HTMLElement, ruhig: boolean) {
    this.ruhig = ruhig;
    this.r = new WebGLRenderer({ antialias: true, alpha: true });
    this.r.toneMapping = NeutralToneMapping; el.appendChild(this.r.domElement);
    const s = this.szene, warte: Promise<unknown>[] = [], tex = (n: string, farbe = true) => {
      const t = new Texture(), b = new Image(); if (farbe) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; b.crossOrigin = 'anonymous'; b.src = pfad(n);
      // erst fertig entpacken, dann hochladen: sonst stockt das Scrollen
      warte.push(b.decode().then(() => { if (this.tot) return; t.image = b; t.needsUpdate = true; this.r.initTexture(t); })); return t;
    };
    const pm = new PMREMGenerator(this.r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.32; pm.dispose();
    s.add(new AmbientLight('#fff', 0.5), this.licht);

    // Sterne
    const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) new Vector3().randomDirection().multiplyScalar(26 + Math.random() * 14).toArray(p, i * 3);
    s.add(new Points(new BufferGeometry().setAttribute('position', new BufferAttribute(p, 3)), new PointsMaterial({ color: GOLD, size: 0.1, transparent: true, opacity: 0.9, sizeAttenuation: true })));

    // Erde als Druck: Land in Moos und Ocker mit Umrisslinie, Meer mit Schraffur, die Nachtseite als Negativ mit goldenen Städten
    const kugel = new SphereGeometry(1, 96, 64);
    this.erde = new Mesh(kugel, new ShaderMaterial({
      uniforms: { tag: { value: tex('erde/tag', false) }, nacht: { value: tex('erde/nacht', false) }, sonne: this.uSonne },
      vertexShader: 'varying vec2 u; varying vec3 n; varying vec3 b; void main(){ u = uv; n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.); b = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D tag, nacht; uniform vec3 sonne; varying vec2 u; varying vec3 n; varying vec3 b;
        float land(vec2 p){ vec3 d = texture2D(tag, p).rgb; return 1. - smoothstep(.0, .09, d.b - d.r); }
        void main(){ float l = dot(n, sonne), t = smoothstep(-.02, .05, l), m = land(u); vec2 e = vec2(.0016, .0032);
          float kante = clamp(abs(land(u + vec2(e.x, 0.)) - land(u - vec2(e.x, 0.))) + abs(land(u + vec2(0., e.y)) - land(u - vec2(0., e.y))), 0., 1.);
          vec3 d = texture2D(tag, u).rgb; float eis = smoothstep(.55, .75, d.r), duerr = smoothstep(.06, .3, d.r - d.b);
          float schnitt = abs(fract(u.y * 74. + sin(u.x * 60.) * .16) - .5) * 2., w = fwidth(u.y * 74.) * 2.;
          float strich = 1. - smoothstep(.0, w + .02, schnitt - (.62 - .5 * clamp(l, 0., 1.)));
          vec3 meer = mix(vec3(.20,.50,.53), vec3(.10,.24,.38), strich), erde = mix(mix(vec3(.42,.52,.24), vec3(.84,.63,.27), duerr), vec3(.95,.91,.83), eis); erde = mix(erde, erde * .62, strich * .7);
          vec3 c = mix(meer, erde, m); c = mix(c, vec3(.11,.10,.17), kante);
          vec3 k = mix(vec3(.09,.12,.27), vec3(.27,.24,.44), m); k = mix(k, vec3(.88,.68,.34), kante); k += smoothstep(.18, .5, texture2D(nacht, u).r) * vec3(1., .75, .32);
          c = mix(k, c, t); c = mix(c, vec3(.11,.10,.17), smoothstep(.34, .22, dot(n, b))); gl_FragColor = vec4(c, 1.); }`,
    }));
    this.erde.rotation.z = rad(-23.4);
    s.add(this.erde);

    // Mond
    // Das Gesicht schaut immer zum Betrachter, das Licht darauf kommt von der Sonne
    const mk = new SphereGeometry(0.5, 64, 48), mu = mk.attributes.uv as BufferAttribute, mp = mk.attributes.position as BufferAttribute;
    for (let i = 0; i < mu.count; i++) mu.setXY(i, 0.5 + mp.getX(i) * 0.98, 0.5 + mp.getY(i) * 0.98);
    this.mond = new Mesh(mk, new MeshStandardMaterial({ map: tex('moon/gesicht'), roughness: 1, envMapIntensity: 0.5, emissive: new Color('#2b3a86'), emissiveIntensity: 0.35 }));
    s.add(this.mond);
    this.schein = this.leuchte(KNOCHEN, 2, 0.16);
    this.sonne = new Sprite(new SpriteMaterial({ map: tex('sonne'), transparent: true, depthWrite: false, toneMapped: false })); this.sonne.scale.setScalar(3.4); s.add(this.schein, this.sonne);

    // Messingringe
    const messing = new MeshStandardMaterial({ color: '#c9a45c', metalness: 0.9, roughness: 0.35, envMapIntensity: 2.6 });
    this.bahn = new Mesh(new TorusGeometry(BAHN, 0.014, 12, 240), messing); s.add(this.bahn);
    for (const [r, d] of [[INNEN - 0.05, 0.035], [AUSSEN + 0.05, 0.05]] as const) { const t = new Mesh(new TorusGeometry(r, d, 12, 240), messing); t.rotation.x = Math.PI / 2; s.add(t); }
    for (let i = 0; i < 72; i++) { const kurz = i % 6 !== 0, m = new Mesh(new PlaneGeometry(kurz ? 0.1 : 0.2, 0.018), messing); m.rotation.x = -Math.PI / 2; m.rotation.z = rad(i * 5); m.position.copy(ort(i * 5, INNEN + (kurz ? 0.05 : 0.1), 0.012)); s.add(m); }

    // Tierkreis: farbige Felder, darauf stehende Figuren
    const bogen = tex('bild/tierkreis');
    ZEICHEN.forEach((z, i) => {
      const f = new Mesh(new RingGeometry(INNEN, AUSSEN, 40, 1, rad(i * 30 + 0.35), rad(29.3)), new MeshBasicMaterial({ color: GRUND[z.element], side: DoubleSide, toneMapped: false }));
      f.rotation.x = -Math.PI / 2; s.add(f); this.felder.push(f);
      const g = new PlaneGeometry(2.15, 2.15), sp = i % 4, ze = Math.floor(i / 4), uv = g.attributes.uv as BufferAttribute;
      for (let j = 0; j < uv.count; j++) uv.setXY(j, (sp + uv.getX(j)) / 4, 1 - (ze + 1 - uv.getY(j)) / 3);
      const m = new MeshBasicMaterial({ map: bogen, transparent: true, alphaTest: 0.3, side: DoubleSide, toneMapped: false });
      const gr = new Group(); gr.rotation.order = 'YXZ'; const b = new Mesh(g, m); b.position.y = 1.02; gr.add(b); gr.position.copy(ort(i * 30 + 15, STAND)); s.add(gr); this.figuren.push({ g: gr, m, hell: 0 });
    });

    this.strahl = new Line(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(6), 3)), new LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.9 })); s.add(this.strahl);

    this.kamera.position.set(0, 7.2, 14.5);
    const o = (this.steuer = new OrbitControls(this.kamera, this.r.domElement)); o.enableZoom = false; o.enablePan = false; o.enableDamping = true; o.dampingFactor = 0.06; o.minPolarAngle = 0.5; o.maxPolarAngle = 1.42; o.target.set(0, 0.1, 0);
    o.autoRotate = !ruhig; o.autoRotateSpeed = 0.35; o.addEventListener('start', () => { o.autoRotate = false; });
    this.r.domElement.style.touchAction = 'pan-y';
    if (ruhig) o.addEventListener('change', () => this.einmal());
    this.bereit = Promise.all(warte).then(async () => { if (this.tot) return; await this.r.compileAsync(s, this.kamera); if (!this.tot) this.male(1); });
    this.ro = new ResizeObserver(() => { const b = el.clientWidth, h = el.clientHeight; if (!b || !h) return; this.r.setPixelRatio(Math.min(devicePixelRatio, 2)); this.r.setSize(b, h); this.kamera.aspect = b / h; const eng = b / h < 1.15; this.kamera.fov = eng ? 44 : 32; this.fern = Math.max(1, 0.42 / (Math.tan(rad(this.kamera.fov / 2)) * this.kamera.aspect)); this.kamera.position.setLength((eng ? 15.4 : 17.1) * this.fern); this.kamera.updateProjectionMatrix(); this.einmal(); });
    this.ro.observe(el); this.kamera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
  }
  private leuchte(farbe: string, g: number, a: number) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, v = x.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, '#fff'); v.addColorStop(0.16, farbe); v.addColorStop(0.42, `${farbe}44`); v.addColorStop(1, `${farbe}00`); x.fillStyle = v; x.fillRect(0, 0, 128, 128);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; const s = new Sprite(new SpriteMaterial({ map: t, transparent: true, opacity: a, blending: AdditiveBlending, depthWrite: false })); s.scale.setScalar(g); return s;
  }
  setze(ms: number, sofort: boolean) {
    const m = EclipticGeoMoon(new Date(ms)), so = SunPosition(new Date(ms)).elon;
    const nah = (a: number, b: number) => a + ((((b - a) % 360) + 540) % 360) - 180;
    // Mondbahn um 5,145° gegen die Ekliptik gekippt, Knoten nach mittlerer Bewegung
    const kn = rad(125.045 - 0.0529538 * ((ms - 946728000000) / 86400000)), n = rad(5.145);
    this.bahn.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(Math.sin(kn) * Math.sin(n), Math.cos(n), Math.cos(kn) * Math.sin(n)));
    this.ziel = { lon: nah(this.lon, m.lon), breite: m.lat, sonne: nah(this.sonnenlon, so) };
    if (sofort || this.ruhig) { this.lon = this.ziel.lon; this.breite = this.ziel.breite; this.sonnenlon = this.ziel.sonne; }
    if (sofort) { const w = rad(m.lon); const steil = this.kamera.aspect < 1.15 ? 0.95 : 0.514; this.kamera.position.set(Math.cos(w - 1.05) * Math.cos(steil), Math.sin(steil), -Math.sin(w - 1.05) * Math.cos(steil)).multiplyScalar((steil > 0.6 ? 15.4 : 17.1) * this.fern); this.steuer.update(); }
    this.einmal();
  }
  laufe(an: boolean) { if (an === this.an) return; this.an = an; cancelAnimationFrame(this.lauf); this.alt = 0; if (an && !this.ruhig) this.lauf = requestAnimationFrame(this.schritt); else if (an) this.einmal(); }
  private einmal() { if (this.ruhig && this.an) requestAnimationFrame(() => this.male(1)); }
  private schritt = (t: number) => { if (!this.an) return; const dt = this.alt ? Math.min(0.05, (t - this.alt) / 1000) : 0.016; this.alt = t; this.steuer.update(dt); this.male(1 - Math.exp(-dt * 5), dt); this.lauf = requestAnimationFrame(this.schritt); };
  private male(k: number, dt = 0) {
    this.lon += (this.ziel.lon - this.lon) * k; this.breite += (this.ziel.breite - this.breite) * k; this.sonnenlon += (this.ziel.sonne - this.sonnenlon) * k; this.auftritt = this.ruhig ? 1 : Math.min(1, this.auftritt + dt / 1.4);
    const mp = ort(this.lon, Math.cos(rad(this.breite)) * BAHN, Math.sin(rad(this.breite)) * BAHN), eng = this.kamera.aspect < 1.15, sp = ort(this.sonnenlon, eng ? 7.5 : 8.6, 1.1);
    this.mond.position.copy(mp); this.mond.quaternion.copy(this.kamera.quaternion); this.schein.position.copy(mp);
    this.sonne.position.copy(sp); this.sonne.scale.setScalar(eng ? 2.7 : 3.4); this.licht.position.copy(sp); this.uSonne.value.copy(sp).normalize(); this.erde.rotation.y += dt * 0.12;
    const zi = Math.floor((((this.lon % 360) + 360) % 360) / 30);
    const li = this.strahl.geometry.attributes.position as BufferAttribute; li.setXYZ(0, 0, 0, 0); const e = ort(this.lon, AUSSEN, 0.03); li.setXYZ(1, e.x, e.y, e.z); li.needsUpdate = true;
    const neigung = Math.asin(this.kamera.position.y / this.kamera.position.length());
    this.figuren.forEach((f, i) => {
      const an = i === zi ? 1 : 0; f.hell += (an - f.hell) * Math.min(1, k * 0.8);
      const auf = Math.max(0, Math.min(1, this.auftritt * 2.2 - i * 0.1)), a = 1 - Math.pow(1 - auf, 3);
      // Figuren drehen sich zur Kamera, die aktive tritt vor und wächst
      f.g.rotation.y = Math.atan2(this.kamera.position.x - f.g.position.x, this.kamera.position.z - f.g.position.z);
      // bei steilem Blick lehnen sie sich zurück, damit sie nicht gestaucht wirken
      f.g.rotation.x = -Math.max(0, neigung - 0.3) * 0.85; f.g.scale.setScalar(Math.max(0.001, a * (0.9 + f.hell * 0.42) * (eng ? 1.25 : 1))); f.g.position.y = f.hell * 0.12;
      f.m.color.setScalar(0.82 + f.hell * 0.18); (this.felder[i]!.material as MeshBasicMaterial).color.set(GRUND[ZEICHEN[i]!.element]).multiplyScalar(0.94 + f.hell * 0.5);
    });
    this.r.render(this.szene, this.kamera);
  }
  schluss() { this.tot = true; this.an = false; cancelAnimationFrame(this.lauf); this.ro.disconnect(); this.steuer.dispose(); this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); }
}
