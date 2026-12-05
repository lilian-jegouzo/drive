/* DRIVE · l'objet 3D du haut des pages Épisodes, Ressources et Réseaux.
   Même studio et mêmes laques que les logos des réseaux : bleu nuit, or et blanc, rien de noir.
     lecture : un écran bleu nuit et, devant lui, le bouton de lecture doré des épisodes.
     fiches  : trois fiches du lexique, ouvertes en éventail.
     reseaux : les quatre logos des réseaux, qui flottent ensemble.
   L'objet se tourne vers la souris, se laisse tourner au glisser, et ne calcule rien hors de l'écran.
   Tant que la 3D n'est pas prête (ou si elle ne démarre pas), une image fixe de l'objet reste affichée. */
import * as THREE from 'three';
import {toCreasedNormals} from './assets/vendor/BufferGeometryUtils.js';
import {fabriquerLogo, studio, eclairer, moteur, POSE} from './reseaux3d.js';

const boite = document.querySelector('.page-3d[data-objet3d]');
const params = new URLSearchParams(location.search);
const fige = params.has('fige') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const fin = matchMedia('(pointer: fine)').matches;
const OR = '#F5B83D', MARINE = '#0F2554', BLANC = '#FFFFFF';

/* ---------- Formes et volumes ---------- */
// laque : un léger éclat propre à la couleur, pour que l'or reste or et le blanc reste blanc sous le studio bleu nuit
const ECLAT = {[OR]:.3, [BLANC]:.16, [MARINE]:.0};
const laque = (couleur, plus = {}) => new THREE.MeshPhysicalMaterial({color:couleur, emissive:couleur, emissiveIntensity:ECLAT[couleur] ?? .08, roughness:.3, metalness:0, clearcoat:1, clearcoatRoughness:.05, ...plus});

function rectangle(w, h, r){
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
function disque(r){ const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); return s; }
// Triangle de lecture (pointe vers la droite), coins arrondis, centré sur son centre de gravité
function triangle(t, r){
  const P = [new THREE.Vector2(-t * .4, t * .5), new THREE.Vector2(-t * .4, -t * .5), new THREE.Vector2(t * .5, 0)];
  const g = P.reduce((a, p) => a.add(p), new THREE.Vector2()).divideScalar(3);
  P.forEach(p => p.sub(g));
  const s = new THREE.Shape();
  P.forEach((p, i) => {
    const avant = P[(i + 2) % 3], apres = P[(i + 1) % 3];
    const a = p.clone().add(avant.clone().sub(p).setLength(r)), b = p.clone().add(apres.clone().sub(p).setLength(r));
    if (i === 0) s.moveTo(a.x, a.y); else s.lineTo(a.x, a.y);
    s.quadraticCurveTo(p.x, p.y, b.x, b.y);
  });
  s.closePath();
  return s;
}
// Contour sans points en double : un segment de longueur nulle fait des pointes dans les arrondis
function epurer(points){
  const r = [];
  for (const p of points) if (!r.length || p.distanceTo(r[r.length - 1]) > 1e-4) r.push(p);
  while (r.length > 2 && r[0].distanceTo(r[r.length - 1]) < 1e-4) r.pop();
  return r;
}
// Volume : bords arrondis lissés, faces avant et arrière parfaitement planes, centré en z
function relief(forme, epaisseur, arrondi){
  forme = new THREE.Shape(epurer(forme.getPoints(24)));
  let geo = new THREE.ExtrudeGeometry(forme, {depth:epaisseur, bevelEnabled:arrondi > 0, bevelThickness:arrondi, bevelSize:arrondi * .85, bevelOffset:-arrondi * .85, bevelSegments:8, curveSegments:40});
  geo.translate(0, 0, -epaisseur / 2);
  geo = toCreasedNormals(geo, Math.PI / 5);
  const cap = geo.groups[0], n = geo.attributes.normal, p = geo.attributes.position;
  if (cap) for (let i = cap.start; i < cap.start + cap.count; i += 3){
    const z = Math.sign((p.getX(i+1) - p.getX(i)) * (p.getY(i+2) - p.getY(i)) - (p.getY(i+1) - p.getY(i)) * (p.getX(i+2) - p.getX(i))) || 1;
    for (let j = 0; j < 3; j++) n.setXYZ(i + j, 0, 0, z);
  }
  return geo;
}
const avant = (epaisseur, arrondi) => epaisseur / 2 + arrondi; // position de la face avant

// Ombre douce posée au sol
function ombre(w, d, opacite){
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(11,26,51,1)'); g.addColorStop(.45, 'rgba(11,26,51,.45)'); g.addColorStop(1, 'rgba(11,26,51,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map:t, transparent:true, opacity:opacite, depthWrite:false}));
  m.rotation.x = -Math.PI / 2; m.renderOrder = -1;
  return m;
}

/* ---------- Les objets ---------- */
// Chaque objet renvoie {groupe, taille:[largeur, hauteur], sol, anime(t, entree, souris)}
function lecture(){
  const groupe = new THREE.Group(), W = 3.2, H = 1.8;
  const corps = new THREE.Group(); groupe.add(corps);
  corps.add(new THREE.Mesh(relief(rectangle(W, H, .2), .14, .045), laque(MARINE)));
  // la dalle de l'écran : bleu nuit plus profond, plus claire au centre, très lisse
  const c = document.createElement('canvas'); c.width = 512; c.height = 288;
  const x = c.getContext('2d'), g = x.createRadialGradient(300, 120, 10, 256, 144, 300);
  g.addColorStop(0, '#24478F'); g.addColorStop(.55, '#122B60'); g.addColorStop(1, '#0A1631');
  x.fillStyle = g; x.fillRect(0, 0, 512, 288);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const dalleGeo = new THREE.ShapeGeometry(rectangle(W - .22, H - .22, .12), 24);
  const pos = dalleGeo.attributes.position, uv = dalleGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (W - .22) + .5, pos.getY(i) / (H - .22) + .5);
  const dalle = new THREE.Mesh(dalleGeo, new THREE.MeshPhysicalMaterial({map:tex, roughness:.12, clearcoat:1, clearcoatRoughness:.02}));
  dalle.position.z = avant(.14, .045) + .002; corps.add(dalle);
  // la barre de lecture en bas de l'écran
  const piste = new THREE.Mesh(new THREE.ShapeGeometry(rectangle(2.5, .05, .025), 8), new THREE.MeshBasicMaterial({color:'#ffffff', transparent:true, opacity:.28}));
  piste.position.set(0, -.62, dalle.position.z + .003); corps.add(piste);
  const fait = 2.5 * .38;
  const avance = new THREE.Mesh(new THREE.ShapeGeometry(rectangle(fait, .05, .025), 8), new THREE.MeshBasicMaterial({color:OR}));
  avance.position.set(-1.25 + fait / 2, -.62, dalle.position.z + .005); corps.add(avance);
  const tete = new THREE.Mesh(relief(disque(.07), .02, .015), laque(OR));
  tete.position.set(-1.25 + fait, -.62, dalle.position.z + .03); corps.add(tete);
  // le bouton doré, qui flotte devant l'écran
  const bouton = new THREE.Group(); bouton.position.z = .62; groupe.add(bouton);
  bouton.add(new THREE.Mesh(relief(disque(.56), .2, .08), laque(OR)));
  const fleche = new THREE.Mesh(relief(triangle(.44, .07), .05, .025), laque(MARINE));
  fleche.position.set(.03, 0, avant(.2, .08) + .01); bouton.add(fleche);
  groupe.rotation.set(.1, -.38, 0);
  return {groupe, taille:[3.7, 3.0], sol:-1.38, ombreTaille:[3.6, 1],
    anime(t, e, s){
      corps.scale.setScalar(.82 + .18 * e(0)); corps.rotation.y = (1 - e(0)) * -1.1;
      bouton.scale.setScalar(Math.max(.001, e(.35)));
      bouton.position.z = .62 + (fige ? 0 : Math.sin(t * 1.3) * .05) + s.dessus * .12;
      bouton.rotation.y = s.x * .25; bouton.rotation.x = -s.y * .2;
    }};
}

function fiches(){
  const groupe = new THREE.Group(), W = 1.9, H = 2.5;
  const couleurs = [OR, MARINE, BLANC], ecarts = [1.05, .38, -.38], decal = [-.12, 0, .12];
  const pivots = couleurs.map((c, i) => {
    const pivot = new THREE.Group(); pivot.position.set(decal[i], -H / 2, i * .1); groupe.add(pivot);
    const carte = new THREE.Mesh(relief(rectangle(W, H, .16), .04, .03), laque(c, c === BLANC ? {roughness:.4} : {}));
    carte.position.y = H / 2; pivot.add(carte);
    return pivot;
  });
  // la fiche de devant : un titre doré et quelques lignes de texte en relief
  const devant = pivots[2].children[0], z = avant(.04, .03) + .012, gauche = -W / 2 + .2;
  const barre = (w, h, couleur, y) => { const m = new THREE.Mesh(relief(rectangle(w, h, h / 2), .02, .008), laque(couleur)); m.position.set(gauche + w / 2, y, z); devant.add(m); };
  barre(.9, .17, OR, H / 2 - .42);
  [1.46, 1.3, 1.46, 1.1, .7].forEach((w, i) => barre(w, .07, MARINE, H / 2 - .82 - i * .25));
  // sur la fiche bleu nuit, deux lignes blanches qui dépassent de l'éventail
  const milieu = pivots[1].children[0], zm = avant(.04, .03) + .01;
  [[.8, .15, H / 2 - .4], [1.2, .07, H / 2 - .78], [1.0, .07, H / 2 - 1.02]].forEach(([w, h, y], i) => {
    const m = new THREE.Mesh(relief(rectangle(w, h, h / 2), .02, .008), laque(i ? '#C9D3E4' : OR)); m.position.set(-W / 2 + .2 + w / 2, y, zm); milieu.add(m);
  });
  groupe.position.y = .1;
  groupe.rotation.set(.08, -.32, 0);
  return {groupe, taille:[3.6, 3.2], sol:-1.5, ombreTaille:[3.2, .95],
    anime(t, e, s){
      const ouvert = .27 + s.dessus * .1 + (fige ? 0 : Math.sin(t * .8) * .025);
      pivots.forEach((p, i) => {
        const k = e(.15 * i);
        p.rotation.z = ecarts[i] * ouvert * k;
        p.position.y = -H / 2 + (1 - k) * -.6;
        p.scale.setScalar(Math.max(.001, Math.min(1, k * 1.4)));
      });
    }};
}

async function reseaux(){
  const formes = await (await fetch('assets/logos/reseaux-formes.json')).json();
  const groupe = new THREE.Group();
  const places = [['youtube', -1.25, .9, .1, .92], ['instagram', 1.2, 1.22, -.35, .8], ['tiktok', -1.02, -1.18, -.2, .76], ['linkedin', 1.28, -.92, .25, .84]];
  const logos = places.map(([nom, x, y, z, k], i) => {
    const l = new THREE.Group(); l.add(fabriquerLogo(nom, formes)); l.position.set(x, y, z); l.userData = {x, y, k, i};
    l.rotation.set(POSE.x, POSE.y, 0); groupe.add(l); return l;
  });
  return {groupe, taille:[4.9, 4.7], sol:-2.4, ombreTaille:[4.2, 1.1],
    anime(t, e, s){
      logos.forEach(l => {
        const {y, k, i} = l.userData, a = e(.12 * i);
        l.scale.setScalar(Math.max(.001, k * a));
        l.position.y = y + (fige ? 0 : Math.sin(t * .9 + i * 1.7) * .07);
        const vise = (1 - a) * 2.4;
        l.rotation.y += ((s.x * .7 + POSE.y + (fige ? 0 : Math.sin(t * .5 + i * 1.3) * .14) + vise) - l.rotation.y) * (.06 + i * .012);
        l.rotation.x += ((-s.y * .45 + POSE.x) - l.rotation.x) * (.06 + i * .012);
      });
    }};
}

/* ---------- Le moteur ---------- */
async function demarrer(){
  if (!boite) return;
  const quoi = boite.dataset.objet3d;
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  const renderer = moteur(canvas);
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, fin ? 1.5 : 1), 2));
  const scene = new THREE.Scene();
  const balayage = eclairer(scene, studio(renderer));
  const objet = quoi === 'fiches' ? fiches() : quoi === 'reseaux' ? await reseaux() : lecture();
  const tourne = new THREE.Group(); tourne.add(objet.groupe); scene.add(tourne);
  const sol = ombre(objet.ombreTaille[0], objet.ombreTaille[1], .2); sol.position.y = objet.sol; scene.add(sol);
  boite.appendChild(canvas);

  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const cadrer = () => {
    const w = boite.clientWidth, h = boite.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const tg = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const d = Math.max(objet.taille[0] / (tg * camera.aspect), objet.taille[1] / tg) * 1.06;
    camera.position.set(0, d * .09, d); camera.lookAt(0, -.05, 0); camera.updateProjectionMatrix();
  };
  new ResizeObserver(cadrer).observe(boite); cadrer();

  // Souris : l'objet regarde la souris tant qu'elle est dans le haut de page
  const souris = {x:0, y:0, dessus:0}; let cx = 0, cy = 0, dessus = 0, tour = 0, elan = 0, glisse = null;
  if (fin){
    addEventListener('pointermove', e => {
      const r = boite.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      cx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * .75)));
      cy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * .75)));
      dessus = e.clientX > r.left - 40 && e.clientX < r.right + 40 && e.clientY > r.top - 40 && e.clientY < r.bottom + 40 ? 1 : 0;
    }, {passive:true});
    document.documentElement.addEventListener('pointerleave', () => { cx = cy = 0; dessus = 0; });
    canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse'){ glisse = e.clientX; elan = 0; canvas.classList.add('glisse'); } });
    addEventListener('pointermove', e => { if (glisse !== null){ const dx = e.clientX - glisse; glisse = e.clientX; tour += dx * .01; elan = dx * .01; } });
    addEventListener('pointerup', () => { glisse = null; canvas.classList.remove('glisse'); });
  }

  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(boite);
  const horloge = new THREE.Clock();
  const ressort = x => { x = Math.min(1, Math.max(0, x)); return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); }; // léger dépassement
  let premier = true;
  renderer.setAnimationLoop(() => {
    if (!visible && !premier) return;
    const t = fige ? 99 : horloge.getElapsedTime();
    const entree = retard => ressort((t - .1 - retard) / 1.15);
    souris.x += (cx - souris.x) * .06; souris.y += (cy - souris.y) * .06; souris.dessus += (dessus - souris.dessus) * .05;
    if (glisse === null){ tour += elan; elan *= .93; if (Math.abs(elan) < .002) tour *= .96; }
    tourne.rotation.y = souris.x * .42 + tour + (fige ? 0 : Math.sin(t * .35) * .08);
    tourne.rotation.x = souris.y * .22;
    tourne.position.y = fige ? 0 : Math.sin(t * .9) * .05;
    sol.material.opacity = .2 - tourne.position.y * .4;
    if (!fige) balayage.position.x = Math.sin(t * .6) * 3.2 * (1 - souris.dessus) + souris.x * 4 * souris.dessus;
    objet.anime(t, entree, souris);
    renderer.render(scene, camera);
    if (premier){ premier = false; boite.classList.add('pret'); window.__page3dPret = true; }
  });
}
demarrer().catch(e => { console.warn('Objet 3D indisponible, image fixe conservée.', e); window.__page3dPret = true; });
