// LIFE THE GAME · habitación 3D de Inicio (original, armada por código; sin modelos descargados).
// Cuarto gamer de noche: ventanal con la ciudad, tira LED roja, escritorio con dos monitores,
// repisa de tenis y tapete. El avatar se para (o se sienta en su silla) al frente, a la izquierda.
import * as THREE from './vendor/three.module.min.js';

// Números pseudoaleatorios fijos: la ciudad sale igual cada vez.
function semilla(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

function texturaCiudad() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const g = c.getContext('2d');
  const cielo = g.createLinearGradient(0, 0, 0, 640);
  cielo.addColorStop(0, '#070a18'); cielo.addColorStop(.45, '#1c1430'); cielo.addColorStop(.78, '#5a2430'); cielo.addColorStop(1, '#c0602e');
  g.fillStyle = cielo; g.fillRect(0, 0, 512, 640);
  const rnd = semilla(7);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 40; i++) { g.globalAlpha = .3 + rnd() * .5; g.fillRect(rnd() * 512, rnd() * 260, 1.6, 1.6); }
  g.globalAlpha = 1;
  const cols = ['#ffd27a', '#ffb45c', '#9fd0ff', '#ff6a70', '#fff3d6'];
  for (const capa of [0, 1]) {
    let x = -10;
    while (x < 520) {
      const w = capa ? 26 + rnd() * 40 : 34 + rnd() * 54;
      const h = capa ? 90 + rnd() * 190 : 170 + rnd() * 270;
      const top = 640 - h;
      g.fillStyle = capa ? '#06070c' : '#0c0e18'; g.fillRect(x, top, w, h);
      for (let wy = top + 8; wy < 632; wy += 9) for (let wx = x + 4; wx < x + w - 4; wx += 7) {
        if (rnd() < (capa ? .22 : .3)) { g.globalAlpha = capa ? .8 : .55; g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(wx, wy, 3, 4); }
      }
      g.globalAlpha = 1;
      if (!capa && h > 360) { g.fillStyle = '#ff4a50'; g.beginPath(); g.arc(x + w / 2, top - 5, 3, 0, 7); g.fill(); }
      x += w + (capa ? 1 : 4 + rnd() * 8);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function texturaPantalla(tipo) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
  if (tipo === 'codigo') {
    const gr = g.createLinearGradient(0, 0, 256, 160); gr.addColorStop(0, '#1d3f7a'); gr.addColorStop(1, '#3f7fcf');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 160);
    const rnd = semilla(3);
    for (let y = 18; y < 150; y += 13) { g.fillStyle = rnd() < .2 ? '#ff8a8f' : '#e8f3ff'; g.globalAlpha = .6; g.fillRect(16 + (rnd() < .4 ? 16 : 0), y, 60 + rnd() * 140, 5); }
  } else {
    g.fillStyle = '#121729'; g.fillRect(0, 0, 256, 160);
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1;
    for (let y = 30; y < 160; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    g.strokeStyle = '#e0565d'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath();
    [[12, 130], [50, 96], [86, 112], [128, 70], [166, 88], [210, 44], [246, 30]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function crearHabitacion() {
  const cuarto = new THREE.Group();
  const mat = (color, roughness = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  const brillo = color => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const caja = (m, w, h, d, x, y, z, padre = cuarto) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); padre.add(o); return o; };
  const ESF = new THREE.SphereGeometry(1, 20, 12);
  const esfera = (m, sx, sy, sz, x, y, z, padre) => { const o = new THREE.Mesh(ESF, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); padre.add(o); return o; };

  const FONDO = -2;
  // Piso de duela oscura y pared
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), mat('#1a1519', 0.9)); piso.rotation.x = -Math.PI / 2; piso.position.z = 1; cuarto.add(piso);
  for (let i = -3; i <= 3; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 8), new THREE.MeshBasicMaterial({ color: '#0d0a0e' })); l.rotation.x = -Math.PI / 2; l.position.set(i * 0.55, 0.001, 1); cuarto.add(l); }
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), mat('#141118', 0.95)); pared.position.set(0, 2.5, FONDO); cuarto.add(pared);
  caja(mat('#0f0d12'), 8, 0.1, 0.04, 0, 0.05, FONDO + 0.02); // zoclo

  // Ventanal con la ciudad (a la izquierda)
  const VX = -0.85, VY = 1.75, VW = 1.9, VH = 1.85;
  const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(VW, VH), new THREE.MeshBasicMaterial({ map: texturaCiudad(), toneMapped: false }));
  vidrio.position.set(VX, VY, FONDO + 0.01); cuarto.add(vidrio);
  const marco = mat('#1e1b23', 0.6);
  caja(marco, VW + 0.12, 0.07, 0.08, VX, VY + VH / 2, FONDO + 0.04); caja(marco, VW + 0.12, 0.07, 0.08, VX, VY - VH / 2, FONDO + 0.04);
  caja(marco, 0.07, VH, 0.08, VX - VW / 2, VY, FONDO + 0.04); caja(marco, 0.07, VH, 0.08, VX + VW / 2, VY, FONDO + 0.04);
  caja(marco, 0.04, VH, 0.06, VX, VY, FONDO + 0.04); caja(marco, VW, 0.04, 0.06, VX, VY + 0.1, FONDO + 0.04);
  caja(mat('#241f28', 0.7), VW + 0.3, 0.06, 0.2, VX, VY - VH / 2 - 0.05, FONDO + 0.1); // repisa de la ventana

  // Tira LED roja arriba
  caja(brillo('#ff3b44'), 8, 0.035, 0.03, 0, 3.05, FONDO + 0.03);
  const ledGlow = new THREE.Mesh(new THREE.PlaneGeometry(8, 0.9), new THREE.MeshBasicMaterial({ color: '#c0313a', transparent: true, opacity: .18, depthWrite: false }));
  ledGlow.position.set(0, 2.85, FONDO + 0.02); cuarto.add(ledGlow);

  // Repisa de tenis (a la derecha, arriba del escritorio)
  const repisa = new THREE.Group(); repisa.position.set(1.15, 0, FONDO + 0.12); cuarto.add(repisa);
  const tablaM = mat('#2a2430', 0.7), ledRepisa = brillo('#e2434b');
  const colores = [['#ecebe8', '#ecebe8'], ['#8e1c22', '#ecebe8'], ['#2b2b33', '#ecebe8'], ['#ecebe8', '#8e1c22'], ['#ecebe8', '#2b2b33'], ['#8e1c22', '#1a1a1f']];
  [1.55, 2.0, 2.45].forEach((y, fila) => {
    caja(tablaM, 1.2, 0.035, 0.24, 0, y, 0, repisa);
    caja(ledRepisa, 1.2, 0.01, 0.01, 0, y - 0.02, 0.12, repisa);
    [-0.36, 0, 0.36].forEach((x, i) => {
      const [arriba, suela] = colores[(fila * 3 + i) % colores.length];
      if (fila === 2 && i === 2) { caja(mat('#3a2a2e', 0.6), 0.14, 0.2, 0.14, x, y + 0.12, 0, repisa); return; } // caja de tenis
      const ten = new THREE.Group(); ten.position.set(x, y + 0.02, 0); ten.rotation.y = 0.5; repisa.add(ten);
      esfera(mat(arriba, 0.6), 0.075, 0.05, 0.12, 0, 0.045, 0, ten);
      esfera(mat(suela, 0.7), 0.08, 0.02, 0.13, 0, 0.015, 0, ten);
    });
  });

  // Escritorio con dos monitores (atrás a la derecha)
  const escritorio = new THREE.Group(); escritorio.position.set(1.05, 0, -1.05); escritorio.rotation.y = -0.28; cuarto.add(escritorio);
  const negro = mat('#121014', 0.6), gris = mat('#1f1b22', 0.6);
  caja(gris, 1.45, 0.05, 0.62, 0, 0.75, 0, escritorio);
  caja(negro, 0.05, 0.72, 0.56, -0.68, 0.36, 0, escritorio);
  caja(negro, 0.4, 0.72, 0.56, 0.5, 0.36, 0, escritorio); // cajonera
  const anillo = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.065, 28), brillo('#e2434b')); anillo.position.set(0.5, 0.5, 0.29); escritorio.add(anillo);
  // Monitores
  const pantallas = [];
  [[-0.32, 'codigo', 0.62, 0.38, 0.15], [0.3, 'grafica', 0.68, 0.42, -0.12]].forEach(([x, tipo, w, h, giro]) => {
    const mon = new THREE.Group(); mon.position.set(x, 0.78, -0.12); mon.rotation.y = giro; escritorio.add(mon);
    caja(negro, w + 0.04, h + 0.04, 0.03, 0, 0.22 + h / 2, 0, mon);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texturaPantalla(tipo), toneMapped: false }));
    p.position.set(0, 0.22 + h / 2, 0.017); mon.add(p); pantallas.push(p);
    caja(negro, 0.04, 0.22, 0.04, 0, 0.11, -0.01, mon);
    caja(negro, 0.2, 0.015, 0.14, 0, 0.008, 0, mon);
  });
  // Teclado con luz roja y mouse
  caja(mat('#1c1c22', 0.5), 0.46, 0.02, 0.15, -0.05, 0.785, 0.16, escritorio);
  caja(brillo('#ff3b44'), 0.44, 0.004, 0.004, -0.05, 0.797, 0.235, escritorio);
  esfera(mat('#1c1c22', 0.4), 0.03, 0.015, 0.05, 0.3, 0.79, 0.17, escritorio);
  // Lamparita
  caja(negro, 0.03, 0.3, 0.03, 0.62, 0.92, -0.18, escritorio);
  esfera(brillo('#ffd9a0'), 0.05, 0.035, 0.05, 0.62, 1.08, -0.18, escritorio);

  // Tapete redondo bajo el avatar
  const tapete = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48), mat('#2a1418', 1)); tapete.rotation.x = -Math.PI / 2; tapete.position.set(-0.3, 0.003, 0.85); cuarto.add(tapete);
  const aro = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.7, 64), new THREE.MeshBasicMaterial({ color: '#b3262d', transparent: true, opacity: .55 })); aro.rotation.x = -Math.PI / 2; aro.position.set(-0.3, 0.005, 0.85); cuarto.add(aro);

  // Luces del cuarto (sin sombras en tiempo real, para cuidar la batería)
  const luces = new THREE.Group(); cuarto.add(luces);
  luces.add(new THREE.HemisphereLight('#9aa6d6', '#1a1014', 0.55));
  const frente = new THREE.DirectionalLight('#fff1e0', 1.5); frente.position.set(1.2, 3, 4); luces.add(frente);
  const ledLuz = new THREE.PointLight('#ff2a35', 9, 6, 1.6); ledLuz.position.set(-0.4, 2.8, -1.4); luces.add(ledLuz);
  const monLuz = new THREE.PointLight('#4f8de0', 5, 3.5, 1.6); monLuz.position.set(0.9, 1.25, -0.6); luces.add(monLuz);
  const ciudadLuz = new THREE.PointLight('#ff9a5a', 3, 4, 1.6); ciudadLuz.position.set(-0.85, 1.4, -1.4); luces.add(ciudadLuz);

  let t = 0;
  function actualizar(dt, oscuro) {
    t += dt;
    ledLuz.intensity = (oscuro ? 3 : 9) * (0.92 + 0.08 * Math.sin(t * 1.3));
    monLuz.intensity = oscuro ? 1.2 : 5;
    frente.intensity = oscuro ? 0.35 : 1.5;
    aro.material.opacity = 0.4 + 0.15 * Math.sin(t * 1.7);
  }
  return { grupo: cuarto, actualizar, posAvatar: new THREE.Vector3(-0.3, 0, 0.85) };
}
