/* DRIVE · les logos des réseaux en 3D, dans leurs couleurs d'origine, en temps réel.
   Chaque logo est construit comme une icône d'application : un socle laqué à bords arrondis
   et le pictogramme blanc posé en relief dessus.
   Un seul moteur 3D dessine les 4 logos, chacun dans sa case.
   Survol : le logo suit la souris. Glisser : il tourne sur lui-même, puis revient de face.
   Si la 3D ne démarre pas, les images PNG restent affichées. */
import * as THREE from 'three';
import {SVGLoader} from './assets/vendor/SVGLoader.js';
import {toCreasedNormals} from './assets/vendor/BufferGeometryUtils.js';

const params = new URLSearchParams(location.search);
const fige = params.has('fige') || matchMedia('(prefers-reduced-motion: reduce)').matches;

// Couleurs officielles des marques
const COULEURS = {
  youtube: '#FF0000', linkedin: '#0A66C2', tiktok: '#010101',
  tiktokCyan: '#25F4EE', tiktokRose: '#FE2C55', blanc: '#FFFFFF'
};
const carreArrondi = r => `M${r} 0H${24-r}A${r} ${r} 0 0 1 24 ${r}V${24-r}A${r} ${r} 0 0 1 ${24-r} 24H${r}A${r} ${r} 0 0 1 0 ${24-r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;

/* Contours sans points en double : un segment de longueur nulle fait des pointes dans les arrondis */
function epurer(points){
  const r = [];
  for (const p of points) if (!r.length || p.distanceTo(r[r.length - 1]) > 1e-3) r.push(p);
  while (r.length > 2 && r[0].distanceTo(r[r.length - 1]) < 1e-3) r.pop();
  return r;
}
function nettoyer(forme){
  const f = new THREE.Shape(epurer(forme.getPoints(28)));
  f.holes = forme.holes.map(h => new THREE.Path(epurer(h.getPoints(28))));
  return f;
}

/* Une forme SVG (repère 24 × 24, y vers le bas) extrudée proprement :
   bords arrondis lissés, faces dans le bon sens, centrée sur (12, 12). */
function extruder(d, {epaisseur, arrondi, regle = 'nonzero'}){
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill-rule="${regle}" d="${d}"/></svg>`;
  const formes = new SVGLoader().parse(svg).paths.flatMap(p => SVGLoader.createShapes(p)).map(nettoyer);
  let geo = new THREE.ExtrudeGeometry(formes, {depth:epaisseur, bevelEnabled:arrondi > 0, bevelThickness:arrondi, bevelSize:arrondi * .85, bevelOffset:-arrondi * .85, bevelSegments:10, curveSegments:1});
  // demi-tour autour de x : le haut du SVG passe en haut, sans retourner les faces
  geo.translate(-12, -12, 0); geo.rotateX(Math.PI);
  geo = toCreasedNormals(geo, Math.PI / 5);   // arrondis lisses
  // faces avant et arrière parfaitement planes (sinon les reflets ondulent sur les grands triangles)
  const cap = geo.groups[0], n = geo.attributes.normal, p = geo.attributes.position;
  if (cap) for (let i = cap.start; i < cap.start + cap.count; i += 3){
    const z = Math.sign((p.getX(i+1) - p.getX(i)) * (p.getY(i+2) - p.getY(i)) - (p.getY(i+1) - p.getY(i)) * (p.getX(i+2) - p.getX(i))) || 1;
    for (let j = 0; j < 3; j++) n.setXYZ(i + j, 0, 0, z);
  }
  return geo;
}

/* Les matières : laque brillante pour les socles, blanc satiné pour les pictogrammes */
const laque = couleur => new THREE.MeshPhysicalMaterial({color:couleur, roughness:.34, metalness:0, clearcoat:1, clearcoatRoughness:.05});
const blancMat = () => new THREE.MeshPhysicalMaterial({color:COULEURS.blanc, emissive:'#ffffff', emissiveIntensity:.16, roughness:.4, metalness:0, clearcoat:.6, clearcoatRoughness:.12});

// Dégradé d'Instagram, dessiné dans le repère du SVG (24 × 24)
function degradeInstagram(){
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'), W = 512;
  const r = g.createRadialGradient(.3*W, 1.07*W, 0, .3*W, 1.07*W, 1.28*W);
  r.addColorStop(0, '#fdf497'); r.addColorStop(.05, '#fdf497'); r.addColorStop(.45, '#fd5949'); r.addColorStop(.6, '#d6249f'); r.addColorStop(.9, '#285AEB');
  g.fillStyle = r; g.fillRect(0, 0, W, W);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.repeat.set(1/24, 1/24); t.anisotropy = 4;
  return t;
}

/* Fabrique un logo : renvoie un groupe centré, de 2 unités dans sa plus grande dimension */
export function fabriquerLogo(nom, formes){
  const g = new THREE.Group();
  const SOCLE = {epaisseur:2.2, arrondi:.8}, PICTO = {epaisseur:.45, arrondi:.24};
  const ajouter = (geo, mat, z = 0, x = 0, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const posee = geo => { geo.computeBoundingBox(); geo.translate(0, 0, -geo.boundingBox.min.z); return geo; }; // dos à z = 0
  let devant = 0;  // face avant du socle
  const socle = (d, mat) => { const geo = posee(extruder(d, SOCLE)); devant = geo.boundingBox.max.z - geo.boundingBox.min.z; return ajouter(geo, mat); };
  // un pictogramme posé sur la face avant du socle (légèrement enfoncé pour ne pas flotter)
  const picto = (d, mat, echelle = 1, regle, dx = 0, dy = 0, dz = 0) => {
    const geo = posee(extruder(d, {...PICTO, regle}));
    geo.scale(echelle, echelle, 1);
    return ajouter(geo, mat, devant - .12 + dz, dx, dy);
  };
  const ajuster = (geo, taille) => { // recentre un pictogramme sur sa boîte, et le met à la taille voulue
    geo.computeBoundingBox(); const b = geo.boundingBox;
    geo.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0);
    const k = taille / Math.max(b.max.x - b.min.x, b.max.y - b.min.y); geo.scale(k, k, 1);
  };

  if (nom === 'youtube'){
    const [corps, triangle] = formes.youtube.split(/(?=M9\.545)/);
    socle(corps, laque(COULEURS.youtube));
    picto(triangle, blancMat());
  } else if (nom === 'linkedin'){
    const i = formes.linkedin.indexOf('Z') + 1;
    socle(carreArrondi(3.6), laque(COULEURS.linkedin));
    picto(formes.linkedin.slice(i), blancMat());
  } else if (nom === 'instagram'){
    const tex = degradeInstagram();
    const mats = [new THREE.MeshPhysicalMaterial({map:tex, roughness:.34, clearcoat:1, clearcoatRoughness:.05}), laque('#C13584')];
    socle(carreArrondi(5.6), mats);
    const m = picto(formes.instagram, blancMat(), 1);
    ajuster(m.geometry, 15.2);
  } else if (nom === 'tiktok'){
    socle(carreArrondi(5.6), laque(COULEURS.tiktok));
    const note = (couleur, dx, dy, dz) => { const m = picto(formes.tiktok, couleur === COULEURS.blanc ? blancMat() : laque(couleur), 1, 'nonzero', dx, dy, dz); ajuster(m.geometry, 13.6); return m; };
    note(COULEURS.tiktokCyan, -.62, .62, -.12);
    note(COULEURS.tiktokRose, .62, -.62, -.06);
    note(COULEURS.blanc, 0, 0, 0);
  }
  // mise à l'échelle : 2 unités dans la plus grande dimension, centré
  const boite = new THREE.Box3().setFromObject(g), c = boite.getCenter(new THREE.Vector3()), t = boite.getSize(new THREE.Vector3());
  const k = 2 / Math.max(t.x, t.y);
  g.children.forEach(m => m.position.sub(c));
  const pivot = new THREE.Group(); pivot.add(g); pivot.scale.setScalar(k);
  return pivot;
}

/* Le studio : fond bleu nuit et boîtes à lumière blanches, comme le DRIVE du haut de page */
export function studio(renderer){
  const env = new THREE.Scene(); env.background = new THREE.Color('#0F2554');
  const panneau = (w, h, k, pos, couleur = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:new THREE.Color(couleur).multiplyScalar(k), side:THREE.DoubleSide}));
    m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
  };
  panneau(9, 3, 2.4, [0, 6, 1]); panneau(14, 2.2, 1.3, [0, 2.6, 6]); panneau(.6, 7, 3, [-5, 1, 2]); panneau(.6, 7, 2.4, [5, 1, 2]);
  panneau(10, .3, 3, [0, 1.3, 6]); panneau(4, 4, 1, [-3, 2, -5]);
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(env, .03).texture; pm.dispose();
  return tex;
}
export function eclairer(scene, envTex){
  scene.environment = envTex;
  const cle = new THREE.DirectionalLight(0xffffff, .95); cle.position.set(1.2, 2.2, 6); scene.add(cle);
  const balayage = new THREE.PointLight(0xffffff, 6, 8, 2); balayage.position.set(-3, 1, 2.5); scene.add(balayage);
  return balayage;
}
export function moteur(canvas, alpha = true){
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha, preserveDrawingBuffer:params.has('capture')});
  renderer.toneMapping = THREE.NoToneMapping; // couleurs de marque fidèles
  renderer.setClearColor(0xffffff, 0);
  return renderer;
}
export const POSE = {y:-.22, x:.08};

async function demarrer(){
  const grille = document.querySelector('.reseaux');
  const cartes = [...document.querySelectorAll('.reseau[data-reseau]')];
  if (!grille || !cartes.length) return;
  const formes = await (await fetch('assets/logos/reseaux-formes.json')).json();

  const canvas = document.createElement('canvas');
  canvas.className = 'reseaux-3d'; canvas.setAttribute('aria-hidden', 'true');
  const renderer = moteur(canvas);
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, matchMedia('(pointer: fine)').matches ? 1.5 : 1), 2));
  renderer.setScissorTest(true);
  grille.appendChild(canvas);

  const envTex = studio(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100); camera.position.set(0, 0, 5.2);

  const logos = cartes.map((carte, i) => {
    const nom = carte.dataset.reseau;
    const scene = new THREE.Scene();
    const balayage = eclairer(scene, envTex);
    const mesh = fabriquerLogo(nom, formes); scene.add(mesh);
    mesh.rotation.set(POSE.x, POSE.y, 0);
    const l = {carte, scene, mesh, balayage, i, survol:false, px:0, py:0, tour:0, vitesse:0, glisse:null, bouge:false};

    // Interactions
    carte.addEventListener('pointerenter', () => { l.survol = true; });
    carte.addEventListener('pointerleave', () => { l.survol = false; });
    carte.addEventListener('pointermove', e => {
      const r = carte.getBoundingClientRect();
      l.px = (e.clientX - r.left) / r.width - .5; l.py = (e.clientY - r.top) / r.height - .5;
      if (l.glisse){
        const dx = e.clientX - l.glisse.x; l.glisse.x = e.clientX;
        if (Math.abs(e.clientX - l.glisse.x0) > 6) l.bouge = true;
        l.tour += dx * .012; l.vitesse = dx * .012;
      }
    });
    carte.addEventListener('pointerdown', e => { l.glisse = {x:e.clientX, x0:e.clientX}; l.bouge = false; l.vitesse = 0; });
    addEventListener('pointerup', () => { l.glisse = null; });
    carte.addEventListener('pointercancel', () => { l.glisse = null; });
    // Un glissement ne doit pas ouvrir le lien
    carte.addEventListener('click', e => { if (l.bouge){ e.preventDefault(); l.bouge = false; } });
    carte.addEventListener('dragstart', e => e.preventDefault());
    return l;
  });

  const taille = () => {
    const r = grille.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
  };
  new ResizeObserver(taille).observe(grille); taille();

  let visible = false;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }, {rootMargin:'100px'}).observe(grille);
  const horloge = new THREE.Clock();
  let premier = true, verif = 0;
  renderer.setAnimationLoop(() => {
    if (++verif % 20 === 0){ const r = grille.getBoundingClientRect(); visible = r.bottom > -100 && r.top < innerHeight + 100; }
    if (!visible && !premier) return;
    const t = horloge.getElapsedTime();
    const G = grille.getBoundingClientRect(), H = G.height;
    renderer.setScissor(0, 0, G.width, H); renderer.setViewport(0, 0, G.width, H); renderer.clear();
    for (const l of logos){
      const img = l.carte.querySelector('img').getBoundingClientRect();
      const cote = Math.max(img.width, img.height) * 1.25;
      const x = img.left + img.width/2 - G.left - cote/2, y = img.top + img.height/2 - G.top - cote/2;
      // Rotation : rebond libre après un glissement, retour progressif de face
      if (!l.glisse){
        l.tour += l.vitesse; l.vitesse *= .94;
        while (l.tour > Math.PI){ l.tour -= 2*Math.PI; l.mesh.rotation.y -= 2*Math.PI; }
        while (l.tour < -Math.PI){ l.tour += 2*Math.PI; l.mesh.rotation.y += 2*Math.PI; }
        if (Math.abs(l.vitesse) < .004) l.tour *= .95;
      }
      const auto = fige ? 0 : Math.sin(t*.5 + l.i*1.3) * .16;
      const cibleY = (l.survol ? l.px * 1.1 : auto) + POSE.y + l.tour;
      const cibleX = l.survol ? l.py * .7 : POSE.x + (fige ? 0 : Math.sin(t*.4 + l.i) * .05);
      l.mesh.rotation.y += (cibleY - l.mesh.rotation.y) * (l.glisse ? 1 : .12);
      l.mesh.rotation.x += (cibleX - l.mesh.rotation.x) * .12;
      if (!fige) l.balayage.position.x = Math.sin(t*.6 + l.i) * 3.5;
      renderer.setScissor(x, H - y - cote, cote, cote); renderer.setViewport(x, H - y - cote, cote, cote);
      camera.aspect = 1; camera.updateProjectionMatrix();
      renderer.render(l.scene, camera);
    }
    if (premier){ grille.classList.add('reseaux-pret'); premier = false; }
  });
  window.__reseauxPret = true;
}
demarrer().catch(e => { console.warn('Logos 3D indisponibles, images conservées.', e); window.__reseauxPret = true; });
