// LIFE THE GAME · avatar caricatura original, armado por código con formas redondeadas.
// Lo usan Inicio (index.html) y el Laboratorio (avatar-prueba.html). No descarga modelos.
// Motor 3D: three.js r160 (licencia MIT), copiado en ./vendor.
import * as THREE from './vendor/three.module.min.js';

export { THREE };

// ---------- Look (colores) ----------
export const OPC = {
  piel: ['#f3cfae', '#e0ab84', '#c08a62', '#93603f', '#5f3c28'],
  pelo: ['#17100c', '#3b2416', '#6e4a2b', '#c9a25a', '#7d1e22'],
  cabeza: ['corto', 'gorra', 'rapado'],
  sudadera: ['#17171b', '#8f1d23', '#5f5f68', '#e6e6ea', '#4a5a3a', '#24324d'],
  pantalon: ['#1c1c22', '#54545c', '#34405a', '#a8957a', '#3d4a36'],
  tenis: ['#ededf0', '#1a1a1f', '#a3232b', '#8a8a92']
};
export const NOMBRES = { piel: 'Piel', pelo: 'Pelo', cabeza: 'Cabeza', sudadera: 'Sudadera', pantalon: 'Pants', tenis: 'Tenis' };
export const TXT_CABEZA = { corto: 'Corto', gorra: 'Gorra', rapado: 'Rapado' };
// El look vive en el teléfono, aparte de los datos de LIFE (no va en el respaldo).
const LOOK_KEY = 'lifeTheGame.avatarLook', LOOK_VIEJO = 'lifeTheGame.avatarPrueba';
export function lookPorDefecto() { return { piel: OPC.piel[1], pelo: OPC.pelo[0], cabeza: 'corto', sudadera: OPC.sudadera[0], pantalon: OPC.pantalon[2], tenis: OPC.tenis[0] }; }
export function leerLook() {
  const look = lookPorDefecto();
  try {
    const g = JSON.parse(localStorage.getItem(LOOK_KEY) || localStorage.getItem(LOOK_VIEJO) || 'null');
    if (g) for (const k in look) if (OPC[k].includes(g[k])) look[k] = g[k];
  } catch (e) { /* sin guardar: look por defecto */ }
  return look;
}
export function guardarLook(look) {
  try { localStorage.setItem(LOOK_KEY, JSON.stringify(look)); localStorage.removeItem(LOOK_VIEJO); } catch (e) { /* si no se puede guardar, igual se ve */ }
}

// ---------- Construcción ----------
export function crearAvatar({ sillaSiempre = false } = {}) {
  const mat = (color, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness });
  const M = {
    piel: mat('#e0ab84', 0.55), pielOsc: mat('#c99470', 0.6),
    pelo: mat('#17100c', 0.9),
    sudadera: mat('#17171b'), sudaderaOsc: mat('#101013'),
    pantalon: mat('#34405a'), pantalonOsc: mat('#28314a'),
    tenis: mat('#ededf0', 0.6), suela: mat('#f7f7f7', 0.7), detalle: mat('#b3262d', 0.6),
    gorra: mat('#b3262d', 0.8), cordon: mat('#e9e9ee', 0.7),
    ojo: mat('#ffffff', 0.3), iris: mat('#3a2416', 0.25), pupila: mat('#0b0b0d', 0.2), brillo: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    boca: mat('#5a1a1e', 0.5), lengua: mat('#c4505a', 0.5), dientes: mat('#ffffff', 0.4)
  };
  const osc = (hex, f) => new THREE.Color(hex).multiplyScalar(f);

  // Logo LIFE en el pecho (textura dibujada).
  const logoCanvas = document.createElement('canvas'); logoCanvas.width = 256; logoCanvas.height = 128;
  const logoTex = new THREE.CanvasTexture(logoCanvas); logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 4;
  function pintarLogo(claro) {
    const g = logoCanvas.getContext('2d'); g.clearRect(0, 0, 256, 128);
    g.fillStyle = claro ? '#17171b' : '#f2f2f4';
    g.font = '900 92px -apple-system, "Segoe UI", Roboto, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('LIFE', 128, 70);
    g.fillStyle = '#b3262d'; g.fillRect(70, 112, 116, 9);
    logoTex.needsUpdate = true;
  }

  const ESF = new THREE.SphereGeometry(1, 32, 20);
  const esfera = (m, sx, sy, sz, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(ESF, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); return o; };
  const capsula = (m, r, largo, y) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, largo, 6, 18), m); o.position.y = y; return o; };
  const aroM = (m, r, tubo, y, esz = 1) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, tubo, 10, 28), m); o.rotation.x = Math.PI / 2; o.position.y = y; o.scale.set(1, esz, 1); return o; };
  const grupo = (padre, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g); return g; };

  const raiz = new THREE.Group();
  const J = {}; // articulaciones
  J.cadera = grupo(raiz);
  J.cadera.add(esfera(M.pantalon, 0.148, 0.1, 0.112, 0, 0.02, 0));

  // Torso con sudadera
  J.torso = grupo(J.cadera, 0, 0.02, 0);
  {
    const t = capsula(M.sudadera, 0.16, 0.14, 0.2); t.scale.set(1.06, 1, 0.76); J.torso.add(t);
    J.torso.add(aroM(M.sudaderaOsc, 0.152, 0.026, 0.015, 0.76));            // resorte de abajo
    J.torso.add(esfera(M.sudaderaOsc, 0.1, 0.055, 0.03, 0, 0.1, 0.112));    // bolsa canguro
    for (const s of [-1, 1]) { const c = capsula(M.cordon, 0.0075, 0.065, 0.3); c.position.set(s * 0.032, 0.3, 0.124); c.rotation.z = s * 0.08; J.torso.add(c); }
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.05), new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: 0.8 }));
    logo.position.set(0, 0.215, 0.129); J.torso.add(logo);
    const capucha = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.045, 12, 28), M.sudadera);
    capucha.position.set(0, 0.405, -0.035); capucha.rotation.x = Math.PI / 2 - 0.45; J.torso.add(capucha);
  }

  // Cuello y cabeza
  J.cuello = grupo(J.torso, 0, 0.42, 0);
  { const n = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.09, 16), M.piel); n.position.y = 0.03; J.cuello.add(n); }
  J.cabeza = grupo(J.cuello, 0, 0.05, 0);
  const R = 0.2; // radio de la cabeza
  const cara = grupo(J.cabeza, 0, 0.19, 0);
  cara.add(esfera(M.piel, R, R * 1.08, R * 0.98));
  for (const s of [-1, 1]) cara.add(esfera(M.piel, 0.026, 0.048, 0.04, s * R * 0.99, -0.005, -0.005)); // orejas
  cara.add(esfera(M.pielOsc, 0.024, 0.022, 0.024, 0, -0.035, R * 0.97)); // nariz
  // Ojos grandes y expresivos
  const sobreCara = (x, y) => { const v = new THREE.Vector3(x, y, 0); v.z = Math.sqrt(Math.max(0, 1 - (x / R) ** 2 - (y / (R * 1.08)) ** 2)) * R * 0.98; return v; };
  const ojos = [];
  for (const s of [-1, 1]) {
    const g = grupo(cara); const p = sobreCara(s * 0.07, 0.012); g.position.copy(p).addScaledVector(p.clone().normalize(), -0.004);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(p.x * 0.6, p.y * 0.3, p.z).normalize()); // mira al frente
    g.add(esfera(M.ojo, 0.042, 0.056, 0.03, 0, 0, 0));
    g.add(esfera(M.iris, 0.027, 0.033, 0.012, s * -0.003, -0.004, 0.022));
    g.add(esfera(M.pupila, 0.014, 0.017, 0.008, s * -0.003, -0.004, 0.03));
    g.add(esfera(M.brillo, 0.008, 0.008, 0.005, s * -0.011, 0.009, 0.036));
    ojos.push(g);
  }
  const cejas = [];
  for (const s of [-1, 1]) {
    const c = capsula(M.pelo, 0.0095, 0.04, 0); const p = sobreCara(s * 0.074, 0.08); c.position.copy(p); c.position.z += 0.004;
    c.rotation.z = Math.PI / 2 + s * 0.12; c.rotation.y = s * 0.35; cara.add(c); cejas.push({ m: c, y: p.y });
  }
  // Boca: sonrisa y boca abierta (para festejar)
  const sonrisa = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0075, 8, 20, Math.PI), M.boca);
  { const p = sobreCara(0, -0.085); sonrisa.position.copy(p); sonrisa.rotation.z = Math.PI; sonrisa.rotation.x = -0.35; cara.add(sonrisa); }
  const bocaAbierta = grupo(cara); { const p = sobreCara(0, -0.09); bocaAbierta.position.copy(p); bocaAbierta.rotation.x = -0.35;
    bocaAbierta.add(esfera(M.boca, 0.036, 0.028, 0.012)); bocaAbierta.add(esfera(M.lengua, 0.022, 0.012, 0.01, 0, -0.012, 0.004)); bocaAbierta.add(esfera(M.dientes, 0.026, 0.007, 0.01, 0, 0.018, 0.004)); }
  bocaAbierta.visible = false;
  // Peinados
  const pelo = {
    corto: (() => { const g = grupo(cara); const m = new THREE.Mesh(new THREE.SphereGeometry(R * 1.045, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), M.pelo);
      m.scale.set(1, 1.1, 1); m.rotation.x = -0.42; m.position.set(0, 0.012, -0.006); g.add(m);
      const copete = esfera(M.pelo, 0.13, 0.04, 0.075, 0.025, R * 0.9, 0.105); copete.rotation.set(-0.75, 0, -0.18); g.add(copete);
      for (const s of [-1, 1]) g.add(esfera(M.pelo, 0.03, 0.06, 0.05, s * R * 0.95, 0.05, -0.02)); // patillas
      return g; })(),
    gorra: (() => { const g = grupo(cara); const d = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), M.gorra);
      d.rotation.x = -0.18; d.position.y = 0.02; g.add(d);
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.014, 28, 1, false, -Math.PI / 2, Math.PI), M.gorra);
      v.scale.set(1, 1, 0.85); v.position.set(0, 0.075, 0.16); v.rotation.x = 0.12; g.add(v);
      g.add(esfera(M.gorra, 0.02, 0.012, 0.02, 0, R * 1.07 + 0.012, -0.03));
      for (const s of [-1, 1]) g.add(esfera(M.pelo, 0.028, 0.05, 0.045, s * R * 0.96, 0.03, -0.02));
      return g; })(),
    rapado: (() => { const g = grupo(cara); const m = new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), M.pelo);
      m.scale.set(1, 1.085, 1); m.rotation.x = -0.5; m.position.y = 0.005; g.add(m); return g; })()
  };

  // Brazos
  function brazo(s) {
    const hombro = grupo(J.torso, s * 0.19, 0.355, 0);
    hombro.add(esfera(M.sudadera, 0.064, 0.064, 0.064));
    hombro.add(capsula(M.sudadera, 0.053, 0.1, -0.1));
    const codo = grupo(hombro, 0, -0.205, 0);
    codo.add(esfera(M.sudadera, 0.05, 0.05, 0.05));
    codo.add(capsula(M.sudadera, 0.047, 0.09, -0.085));
    codo.add(aroM(M.sudaderaOsc, 0.042, 0.016, -0.17));
    const mano = grupo(codo, 0, -0.19, 0);
    mano.add(esfera(M.piel, 0.042, 0.052, 0.034, 0, -0.035, 0));
    mano.add(esfera(M.piel, 0.016, 0.026, 0.016, -s * 0.03, -0.025, 0.02));
    return { hombro, codo, mano };
  }
  J.bL = brazo(1); J.bR = brazo(-1);

  // Puff (vape desechable) en la mano derecha; solo se ve en el estado «fumando».
  const puff = grupo(J.bR.mano, 0.005, -0.06, 0.035);
  {
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.085, 0.016), new THREE.MeshStandardMaterial({ color: '#7b3fd0', roughness: 0.35, metalness: 0.3 }));
    puff.add(cuerpo);
    const franja = new THREE.Mesh(new THREE.BoxGeometry(0.031, 0.012, 0.017), new THREE.MeshStandardMaterial({ color: '#ff4fa3', roughness: 0.4, emissive: '#ff4fa3', emissiveIntensity: 0.4 }));
    franja.position.y = 0.022; puff.add(franja);
    const boquilla = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.02, 0.011), mat('#111114', 0.5));
    boquilla.position.y = -0.052; puff.add(boquilla);
  }
  puff.visible = false;

  // Humo: bolitas transparentes que suben y se desvanecen (pocas, para cuidar la batería).
  const humo = new THREE.Group(); raiz.add(humo);
  const HUMO_GEO = new THREE.SphereGeometry(1, 10, 8);
  const bocanadas = Array.from({ length: 10 }, () => {
    const m = new THREE.Mesh(HUMO_GEO, new THREE.MeshBasicMaterial({ color: '#e8e4ee', transparent: true, opacity: 0, depthWrite: false }));
    m.visible = false; humo.add(m); return { m, vida: 0, v: new THREE.Vector3() };
  });
  const posBoca = new THREE.Vector3();
  function soltarHumo() {
    const b = bocanadas.find(x => x.vida <= 0); if (!b) return;
    sonrisa.getWorldPosition(posBoca); raiz.worldToLocal(posBoca);
    b.m.position.copy(posBoca); b.m.position.z += 0.02;
    b.v.set(-0.05 + (Math.random() - 0.5) * 0.06, 0.2 + Math.random() * 0.06, 0.16 + Math.random() * 0.05); // sube y se aleja de la cara
    b.vida = 2.4; b.m.visible = true;
  }
  function moverHumo(dt) {
    for (const b of bocanadas) {
      if (b.vida <= 0) continue;
      b.vida -= dt;
      if (b.vida <= 0) { b.m.visible = false; continue; }
      const f = 1 - b.vida / 2.4; // 0 → 1
      b.m.position.addScaledVector(b.v, dt);
      b.v.multiplyScalar(1 - dt * 0.5);
      b.m.scale.setScalar(0.02 + f * 0.09);
      b.m.material.opacity = 0.38 * (1 - f) * Math.min(1, f * 8);
    }
  }

  // Piernas con pants y tenis
  function pierna(s) {
    const muslo = grupo(J.cadera, s * 0.08, -0.02, 0);
    muslo.add(capsula(M.pantalon, 0.07, 0.13, -0.135));
    const rodilla = grupo(muslo, 0, -0.27, 0);
    rodilla.add(esfera(M.pantalon, 0.064, 0.064, 0.064));
    rodilla.add(capsula(M.pantalon, 0.06, 0.14, -0.12));
    rodilla.add(aroM(M.pantalonOsc, 0.054, 0.018, -0.225));
    const tobillo = grupo(rodilla, 0, -0.25, 0);
    tobillo.add(esfera(M.tenis, 0.066, 0.056, 0.115, 0, -0.03, 0.035));
    tobillo.add(esfera(M.suela, 0.071, 0.022, 0.125, 0, -0.065, 0.035));
    tobillo.add(esfera(M.detalle, 0.068, 0.012, 0.085, 0, -0.04, 0.01));
    tobillo.add(esfera(M.cordon, 0.03, 0.012, 0.045, 0, 0.012, 0.06));
    return { muslo, rodilla, tobillo };
  }
  J.pL = pierna(1); J.pR = pierna(-1);
  const ALTO_CADERA = 0.02 + 0.27 + 0.25 + 0.087; // del piso a la cadera, de pie
  const ALTO_SENTADO = 0.02 + 0.25 + 0.087;

  // Silla gamer (en los estados sentados)
  const silla = new THREE.Group();
  {
    const negro = mat('#16161b', 0.6), rojo = mat('#8f1d23', 0.5);
    const asiento = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.44), negro); asiento.position.set(0, 0.225, -0.02); silla.add(asiento);
    const respaldo = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.7, 0.08), negro); respaldo.position.set(0, 0.58, -0.24); respaldo.rotation.x = -0.1; silla.add(respaldo);
    const franja = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.66, 0.085), rojo); franja.position.copy(respaldo.position); franja.position.z += 0.003; franja.rotation.x = -0.1; silla.add(franja);
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.17, 12), negro); poste.position.set(0, 0.11, -0.02); silla.add(poste);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.035, 5), negro); base.position.set(0, 0.03, -0.02); silla.add(base);
  }
  silla.visible = sillaSiempre; raiz.add(silla);

  let look = leerLook();
  function setLook(nuevo) {
    look = { ...look, ...nuevo };
    M.piel.color.set(look.piel); M.pielOsc.color.copy(osc(look.piel, 0.88));
    M.pelo.color.set(look.pelo);
    M.sudadera.color.set(look.sudadera); M.sudaderaOsc.color.copy(osc(look.sudadera, look.sudadera === '#17171b' ? 0.7 : 0.82));
    M.pantalon.color.set(look.pantalon); M.pantalonOsc.color.copy(osc(look.pantalon, 0.8));
    M.tenis.color.set(look.tenis); M.suela.color.set(look.tenis === '#ededf0' ? '#f7f7f7' : '#ededf0');
    M.detalle.color.set(look.tenis === '#a3232b' ? '#ededf0' : '#b3262d');
    M.gorra.color.set(look.sudadera === '#8f1d23' ? '#17171b' : '#b3262d');
    for (const k in pelo) pelo[k].visible = k === look.cabeza;
    pintarLogo(new THREE.Color(look.sudadera).getHSL({}).l > 0.6);
  }
  setLook({});

  // ---------- Animación (poses calculadas, sin archivos) ----------
  const POSE_KEYS = ['y', 'cx', 'cz', 'tx', 'ty', 'tz', 'hx', 'hy', 'hz', 'lsx', 'lsz', 'rsx', 'rsz', 'lc', 'rc', 'llx', 'llz', 'rlx', 'rlz', 'lk', 'rk', 'la', 'ra'];
  const cero = () => Object.fromEntries(POSE_KEYS.map(k => [k, 0]));
  const mirar = (t, f = 1) => ({ hy: (Math.sin(t * 0.37) * 0.28 + Math.sin(t * 0.91) * 0.08) * f, hx: Math.sin(t * 0.53) * 0.05 - 0.03, hz: Math.sin(t * 0.6) * 0.04 });
  const CICLO_PUFF = 7;
  const pulso = (t, periodo, dur) => { const f = (t % periodo) / dur; return f < 1 ? Math.sin(f * Math.PI) : 0; };
  const POSES = {
    reposo(t) {
      const p = cero(), b = Math.sin(t * 1.8), sw = Math.sin(t * 0.6) * 0.025;
      Object.assign(p, mirar(t));
      p.y = ALTO_CADERA; p.cz = sw; p.tx = 0.03 + b * 0.012; p.tz = -sw * 0.8;
      p.lsx = Math.sin(t * 0.9) * 0.05; p.rsx = -p.lsx; p.lsz = 0.14 + b * 0.015; p.rsz = -p.lsz; p.lc = p.rc = -0.2;
      p.llz = 0.03 - sw; p.rlz = -0.03 - sw;
      return p;
    },
    sentado(t) {
      const p = cero(), b = Math.sin(t * 1.6);
      Object.assign(p, mirar(t * 0.8));
      p.y = ALTO_SENTADO; p.tx = -0.08 + b * 0.012;
      p.lsx = p.rsx = -0.45; p.lsz = 0.12; p.rsz = -0.12; p.lc = p.rc = -0.95;
      p.llx = p.rlx = -Math.PI / 2; p.llz = 0.06; p.rlz = -0.06; p.lk = p.rk = Math.PI / 2;
      return p;
    },
    descanso(t) { // sentado, echado para atrás y con calma
      const p = POSES.sentado(t * 0.6);
      p.tx = -0.2 + Math.sin(t * 1.1) * 0.012; p.hx = -0.12; p.lsz = 0.3; p.rsz = -0.3; p.lsx = p.rsx = -0.2; p.lc = p.rc = -0.5;
      p.llz = 0.12; p.rlz = -0.12;
      return p;
    },
    dormir(t) { // dormido en la silla
      const p = POSES.sentado(0);
      p.tx = -0.22 + Math.sin(t * 0.9) * 0.02; p.hx = 0.32; p.hy = 0.1; p.hz = 0.22; p.lsx = p.rsx = -0.3; p.lc = p.rc = -0.8;
      return p;
    },
    comiendo(t) { // de pie; cada rato se lleva la mano a la boca
      const p = POSES.reposo(t), m = pulso(t, 3.2, 1.2);
      p.rsx = -0.5 * m - 0.05; p.rsz = -0.25 * m - 0.14; p.rc = -0.2 - 1.9 * m; p.hx = 0.06 * m;
      return p;
    },
    fumando(t) { // sentado y relajado; cada 7 s se lleva el puff a la boca
      const p = POSES.descanso(t), m = pulso(t, CICLO_PUFF, 2.4);
      p.rsx = -0.2 - 1.05 * m; p.rsz = -0.3 + 1.15 * m; p.rc = -0.5 - 1.6 * m; p.hx = -0.12 + 0.1 * m; p.hy = p.hy * (1 - m);
      return p;
    },
    ejercicio(t) { // trote en su lugar
      const p = cero(), w = t * 9, a = Math.sin(w), up = Math.max(0, a), dn = Math.max(0, -a);
      p.y = ALTO_CADERA + Math.abs(a) * 0.025; p.tx = 0.08; p.hx = -0.04;
      p.llx = -0.7 * up; p.lk = 1.1 * up; p.rlx = -0.7 * dn; p.rk = 1.1 * dn;
      p.lsx = 0.55 * a; p.rsx = -0.55 * a; p.lsz = 0.12; p.rsz = -0.12; p.lc = p.rc = -1.4;
      return p;
    },
    saludo(t) {
      const p = POSES.reposo(t);
      p.rsz = -2.75; p.rsx = -0.15; p.rc = -0.35 + Math.sin(t * 9) * 0.35; p.hz = -0.12; p.hy = 0.1; p.tz = 0.04;
      return p;
    },
    festejo(t) {
      const p = cero(), f = (t * 1.5) % 1, j = Math.max(0, Math.sin(f * Math.PI * 2)), agacha = Math.max(0, -Math.sin(f * Math.PI * 2));
      p.y = ALTO_CADERA + j * 0.12 - agacha * 0.06;
      p.llx = p.rlx = -0.35 * agacha; p.lk = p.rk = 0.7 * agacha; p.la = p.ra = -0.35 * agacha + j * 0.25;
      p.lsz = 2.6 + Math.sin(t * 12) * 0.15; p.rsz = -2.6 - Math.sin(t * 12 + 1) * 0.15; p.lsx = p.rsx = -0.15; p.lc = p.rc = -0.35;
      p.tx = -0.1 + agacha * 0.25; p.hx = -0.18; p.llz = 0.05; p.rlz = -0.05;
      return p;
    }
  };
  const SENTADOS = ['sentado', 'descanso', 'dormir', 'fumando'];
  const MOMENTOS = ['saludo', 'festejo'];
  const pose = POSES.reposo(0);
  let estado = 'reposo', base = 'reposo', t = 0, tEstado = 0, finMomento = 0;

  function aplicarPose(p) {
    J.cadera.position.y = p.y; J.cadera.rotation.set(p.cx, 0, p.cz);
    J.torso.rotation.set(p.tx, p.ty, p.tz);
    J.cabeza.rotation.set(p.hx, p.hy, p.hz);
    J.bL.hombro.rotation.set(p.lsx, 0, p.lsz); J.bR.hombro.rotation.set(p.rsx, 0, p.rsz);
    J.bL.codo.rotation.x = p.lc; J.bR.codo.rotation.x = p.rc;
    J.pL.muslo.rotation.set(p.llx, 0, p.llz); J.pR.muslo.rotation.set(p.rlx, 0, p.rlz);
    J.pL.rodilla.rotation.x = p.lk; J.pR.rodilla.rotation.x = p.rk;
    J.pL.tobillo.rotation.x = p.la; J.pR.tobillo.rotation.x = p.ra;
  }
  function entrar(n) { estado = n; tEstado = 0; silla.visible = sillaSiempre || SENTADOS.includes(n); puff.visible = n === 'fumando'; }
  // Estado de fondo (reposo, sentado, descanso, dormir, comiendo, ejercicio).
  function poner(n) {
    if (!POSES[n] || MOMENTOS.includes(n)) return;
    base = n;
    if (!finMomento) entrar(n);
  }
  // Movimiento corto (saludo o festejo) y luego regresa al estado de fondo.
  function momento(n, segundos) {
    if (!POSES[n]) return;
    entrar(n); finMomento = segundos;
  }

  let proxParpadeo = 2, parpadeo = 0, aguaHumo = 0;
  function expresion(dt) {
    proxParpadeo -= dt;
    if (proxParpadeo <= 0) { parpadeo = 0.14; proxParpadeo = 2.5 + Math.random() * 3; }
    parpadeo = Math.max(0, parpadeo - dt);
    // Fase del puff: jala con la mano en la boca (ojos entrecerrados) y luego suelta el humo (boca en «o»).
    const fase = estado === 'fumando' ? t % CICLO_PUFF : -1;
    const jalando = fase > 0.7 && fase < 1.8, exhalando = fase > 2.3 && fase < 3.6;
    const cerrados = estado === 'dormir' || parpadeo > 0;
    ojos.forEach(o => o.scale.y = cerrados ? 0.12 : jalando ? 0.55 : 1);
    const feliz = estado === 'festejo' || estado === 'saludo';
    sonrisa.visible = estado !== 'festejo' && !exhalando; bocaAbierta.visible = estado === 'festejo' || exhalando;
    bocaAbierta.scale.setScalar(exhalando ? 0.5 : 1);
    if (exhalando) { aguaHumo -= dt; if (aguaHumo <= 0) { soltarHumo(); aguaHumo = 0.13; } }
    cejas.forEach(c => c.m.position.y = c.y + (feliz ? 0.012 : 0) + (estado === 'festejo' ? Math.sin(t * 12) * 0.003 : 0));
  }

  // Avanza la animación; regresa cuánto se despegó del piso (para la sombra).
  function actualizar(dt) {
    t += dt; tEstado += dt;
    if (finMomento) { finMomento -= dt; if (finMomento <= 0) { finMomento = 0; entrar(base); } }
    const meta = POSES[estado](MOMENTOS.includes(estado) ? tEstado : t);
    const k = 1 - Math.exp(-dt * (estado === 'festejo' || estado === 'ejercicio' ? 16 : 9));
    for (const n of POSE_KEYS) pose[n] += (meta[n] - pose[n]) * k;
    aplicarPose(pose);
    expresion(dt);
    moverHumo(dt);
    return Math.max(0, pose.y - ALTO_CADERA);
  }

  return { raiz, silla, setLook, get look() { return { ...look }; }, poner, momento, actualizar, get estado() { return estado; } };
}

// Sombra suave dibujada (sin sombras en tiempo real, para ahorrar batería).
export function crearSombra() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.006;
  return m;
}
