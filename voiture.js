/* DRIVE · la voiture en 3D (page d'accueil, section « Montez à bord »).
   Un SUV électrique bleu nuit sans marque (modèle 3D libre de droits, logos retirés), habitacle tout en noir (cuir, tissu, laqué).
   Section fixe, sans défilement : on voit la voiture de l'extérieur (elle suit la souris, on peut en faire le tour au glisser),
   on clique sur une place et la caméra entre par la vitre conducteur jusqu'à cette place. De là, on passe aux autres places
   ou on ressort. Places : conducteur (Lilian), arrière gauche (Raphaël, l'intervieweur), arrière droite (l'invité).
   Chargé à la demande par site.js, quand on approche de la section. */
import * as THREE from 'three';
import {GLTFLoader} from './assets/vendor/GLTFLoader.js';
import {MeshoptDecoder} from './assets/vendor/meshopt_decoder.module.js';
import {EXRLoader} from './assets/vendor/EXRLoader.js';
import {Reflector} from './assets/vendor/Reflector.js';

const conteneur = document.getElementById('voiture3d');
const section = document.querySelector('.trajet');
const chargement = document.querySelector('.chargement');
const fiches = [...document.querySelectorAll('.fiche')];
const params = new URLSearchParams(location.search);

/* ---------- Moteur ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:params.has('capture')}); }
catch (e) { document.body.classList.add('sans-3d'); throw e; }
// Netteté : sur ordinateur on calcule l'image en plus haute définition que l'écran (anticrénelage),
// puis on redescend tout seul si la machine peine à suivre.
const fin = matchMedia('(pointer: fine)').matches;
let densite = Math.min(Math.max(devicePixelRatio, fin ? 1.5 : 1), 2);
renderer.setPixelRatio(densite);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const anisotropie = renderer.capabilities.getMaxAnisotropy();
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
conteneur.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#ffffff');

// Studio photo pour les reflets : grand plafond lumineux, murs clairs, sol sombre, bandeaux fins.
// Sur une carrosserie noire, cela dessine la ligne d'horizon claire / sombre des photos de voitures.
const env = new THREE.Scene(); env.background = new THREE.Color('#101012');
const lm = k => new THREE.MeshBasicMaterial({color:new THREE.Color(1,1,1).multiplyScalar(k), side:THREE.DoubleSide});
const panneau = (w,h,k,pos) => {const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),lm(k));m.position.set(...pos);m.lookAt(0,pos[1] > 5 ? 0 : pos[1],0);env.add(m);};
panneau(14,10,2.2,[0,7,0]);
panneau(22,4,1.1,[0,3.2,9]); panneau(22,4,1.1,[0,3.2,-9]); panneau(22,4,.9,[-9,3.2,0]); panneau(22,4,.9,[9,3.2,0]);
panneau(22,.25,5,[0,1.25,8.9]); panneau(22,.25,5,[0,1.25,-8.9]); panneau(22,.18,4,[-8.9,1.6,0]); panneau(22,.18,4,[8.9,1.6,0]);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(env, .02).texture;
// Puis un vrai studio photo (HDRI Poly Haven, domaine public) dès qu'il est chargé
new EXRLoader().load(window.DRIVE_HDRI || 'assets/hdri/studio.exr', t => {
  t.mapping = THREE.EquirectangularReflectionMapping; scene.environment = pmrem.fromEquirectangular(t).texture; t.dispose();
  scene.environmentIntensity = 1;
});

// Studio automobile pour la carrosserie, les vitres et les chromes : plafond sombre, longues bandes lumineuses nettes,
// sol clair. C'est ce contraste qui fait briller un vernis : des reflets francs et bien dessinés le long des flancs.
function studioAuto(){
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(40, 64, 32), new THREE.ShaderMaterial({side:THREE.BackSide, depthWrite:false,
    vertexShader:'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader:`varying vec3 vD; void main(){ float y = vD.y;
      vec3 haut = vec3(.015, .017, .022), horizon = vec3(.2, .21, .23), sol = vec3(.62, .63, .65);
      vec3 c = y > 0. ? mix(horizon, haut, smoothstep(0., .45, y)) : mix(horizon, sol, smoothstep(0., .05, -y));
      gl_FragColor = vec4(c, 1.); }`})));
  const bande = (w, h, k, pos, vise) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({color:new THREE.Color(1, 1, 1).multiplyScalar(k), side:THREE.DoubleSide}));
    m.position.set(...pos); m.lookAt(...vise); s.add(m); };
  const bandeOr = (w, h, k, pos, vise) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({color:new THREE.Color('#F5B83D').multiplyScalar(k), side:THREE.DoubleSide}));
    m.position.set(...pos); m.lookAt(...vise); s.add(m); };
  bande(11, .7, 9, [0, 6, 1.3], [0, 0, 1.3]); bande(11, .7, 9, [0, 6, -1.3], [0, 0, -1.3]);  // deux rampes au plafond, dans l'axe
  bande(7, 2.6, 2.2, [0, 7.5, 0], [0, 0, 0]);                                                   // grande boîte à lumière
  bande(24, .28, 9, [0, 1.7, 9], [0, 1.7, 0]); bande(24, .28, 9, [0, 1.7, -9], [0, 1.7, 0]);    // fils lumineux le long des flancs
  bandeOr(24, .5, 5, [0, .95, 9], [0, .95, 0]); bandeOr(24, .5, 5, [0, .95, -9], [0, .95, 0]); // et un fil jaune or, plus bas, qui souligne la ligne de caisse
  bande(24, .7, 3.5, [0, 3.6, 9], [0, 1, 0]); bande(24, .7, 3.5, [0, 3.6, -9], [0, 1, 0]);
  for (const x of [-9, 9]) for (const z of [-4, 4]) bande(.7, 7, 6, [x, 2.5, z], [0, 2.5, 0]);  // verticales avant et arrière
  bande(14, .35, 5, [-9, 2.2, 0], [0, 2.2, 0]); bande(14, .35, 5, [9, 2.2, 0], [0, 2.2, 0]);
  const t = pmrem.fromScene(s, 0, .1, 100).texture;
  s.traverse(o => { if (o.isMesh){ o.geometry.dispose(); o.material.dispose(); } });
  return t;
}
const envAuto = studioAuto();

const camera = new THREE.PerspectiveCamera(36, 1, .03, 100);

// Lumières
const ciel = new THREE.HemisphereLight(0xffffff, 0xd8d8d8, .6); scene.add(ciel);
const soleil = new THREE.DirectionalLight(0xffffff, 2.4); soleil.position.set(-3, 8, 4);
soleil.castShadow = true; soleil.shadow.mapSize.set(4096, 4096); soleil.shadow.radius = 8; soleil.shadow.bias = -.0003; soleil.shadow.normalBias = .01;
Object.assign(soleil.shadow.camera, {left:-6, right:6, top:6, bottom:-6, near:1, far:24}); scene.add(soleil);
const habitacle = new THREE.PointLight(0xfff4e8, 2.2, 3.2, 2); habitacle.position.set(.3, 1.62, 0); scene.add(habitacle);
const projecteur = new THREE.SpotLight(0xffffff, 0, 3.5, .55, .6, 1.5); scene.add(projecteur); scene.add(projecteur.target);

// Sol de studio brillant : un miroir voilé de blanc, puis les ombres douces par-dessus
const reflet = fin ? 1536 : 1024;
const miroir = new Reflector(new THREE.CircleGeometry(18, 64), {textureWidth:reflet, textureHeight:reflet, color:0x9a9a9a, clipBias:.003});
miroir.rotation.x = -Math.PI/2; scene.add(miroir);
const voile = new THREE.Mesh(new THREE.CircleGeometry(19, 64), new THREE.ShaderMaterial({
  transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-8, // pas de scintillement avec le miroir au loin
  vertexShader:'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader:'varying vec2 v; void main(){ float d = length(v * vec2(.55, 1.)); gl_FragColor = vec4(1., 1., 1., mix(.86, 1., smoothstep(1.8, 5., d))); }'
}));
voile.rotation.x = -Math.PI/2; voile.position.y = .001; scene.add(voile);
const sol = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({opacity:.2, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-16}));
sol.rotation.x = -Math.PI/2; sol.position.y = .002; sol.receiveShadow = true; scene.add(sol);

/* ---------- La voiture : modèle 3D (sans logos, plaques DRIVE, intérieur noir) ---------- */
const P = o => new THREE.MeshPhysicalMaterial(o);
// Peinture : base bleu nuit métallisée (paillettes), sous un vernis épais et parfaitement lisse qui reflète le studio.
const peinture = P({color:'#0b1f4d', metalness:.85, roughness:.23, clearcoat:1, clearcoatRoughness:0, envMap:envAuto, envMapIntensity:.8, side:THREE.DoubleSide});
const vitre = P({color:'#0b0c0e', metalness:.1, roughness:0, clearcoat:1, clearcoatRoughness:0, envMap:envAuto, transparent:true, opacity:.86, side:THREE.DoubleSide, depthWrite:false});
// Matières « de près » : un seul correctif de shader qui ajoute
//  - les ombres de contact cuites dans les couleurs de sommets (elles assombrissent aussi les reflets,
//    sinon les joints de portes et les plis des sièges brilleraient comme des surfaces exposées) ;
//  - un relief fin calculé à la volée : grain du cuir dans l'habitacle, paillettes sous le vernis de la peinture.
//    Le relief s'efface de lui-même quand il devient plus petit qu'un pixel (pas de scintillement).
const GLSL_BRUIT = `
varying vec3 vPosM;
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float bruit(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec3 relief(vec3 n, float h, float k){ vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); float hx = dFdx(h), hy = dFdy(h);
  vec3 r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1); vec3 g = sign(det) * (hx * r1 + hy * r2) * k;
  return normalize(abs(det) * n - g); }
`;
function matiere(m, {ao = true, grain = 0, freq = 160, paillettes = 0} = {}){
  if (ao) m.vertexColors = true;
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vPosM;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vPosM = (modelMatrix * vec4(transformed, 1.)).xyz;');
    let f = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_BRUIT);
    f = f.replace('#include <roughnessmap_fragment>', `
      vec3 qD = vPosM * ${freq.toFixed(1)};
      float hD = .65 * bruit(qD) + .35 * bruit(qD * 2.37 + 7.1); hD = hD * hD;
      float pxD = length(fwidth(qD)); float kD = 1. - smoothstep(.25, .7, pxD);
      #include <roughnessmap_fragment>
      ${grain ? 'roughnessFactor = clamp(roughnessFactor * mix(1.12, .86, hD * kD), .04, 1.);' : ''}`);
    if (grain) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal = relief(normal, hD, ${grain.toFixed(4)} * kD * (1. - metalnessFactor));`);
    if (paillettes) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 c = floor(vPosM * 2600.); vec3 r = vec3(h3(c), h3(c + 31.7), h3(c + 77.3)) - .5;
        float kP = 1. - smoothstep(.2, .6, length(fwidth(vPosM * 2600.)));
        normal = normalize(normal + r * ${paillettes.toFixed(3)} * kP); }`);
    if (ao) f = f.replace('#include <aomap_fragment>', `#include <aomap_fragment>
      { float aoS = clamp(vColor.r, 0., 1.); reflectedLight.indirectDiffuse *= aoS; reflectedLight.indirectSpecular *= aoS * aoS;
      #if defined( USE_CLEARCOAT )
      clearcoatSpecularIndirect *= aoS * aoS;
      #endif
      }`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `detail-${ao}-${grain}-${freq}-${paillettes}`;
  return m;
}
matiere(peinture, {ao:false, paillettes:.2}); // paillettes métalliques sous le vernis

// Écrans de bord : l'écran central et le combiné d'instruments, dessinés aux couleurs de DRIVE.
// Les deux dalles sont plus larges que leur texture (2,7:1 pour 2:1) : on dessine dans un repère élargi.
// L'écran incurvé (« Incurve ») réunit les deux : combiné côté conducteur, écran central côté passager (4:1).
function ecranTexture(type){
  const large = type === 'Incurve', W = large ? 2048 : 1024, H = 512, LW = large ? 2400 : 1382, kx = W / LW;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = anisotropie; tex.flipY = false;
  const police = (p, t) => `${p} ${t}px Archivo, "Helvetica Neue", Arial, sans-serif`;
  const jauge = (cx, cy, R, v, txt, unite, accent) => {
    g.strokeStyle = '#23272e'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    for (let i = 0; i <= 40; i++){ const a = Math.PI * (.75 + 1.5 * i / 40), l = i % 5 ? 16 : 34;
      g.strokeStyle = i % 5 ? '#555c66' : '#e8eaee'; g.lineWidth = i % 5 ? 3 : 6; g.beginPath();
      g.moveTo(cx + Math.cos(a) * (R - 10), cy + Math.sin(a) * (R - 10)); g.lineTo(cx + Math.cos(a) * (R - 10 - l), cy + Math.sin(a) * (R - 10 - l)); g.stroke(); }
    g.strokeStyle = accent; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, R - 4, Math.PI * .75, Math.PI * (.75 + 1.5 * v)); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = police('800', 128); g.fillText(txt, cx, cy + 40);
    g.font = police('500', 34); g.fillStyle = '#9aa0a8'; g.fillText(unite, cx, cy + 96); g.textAlign = 'left';
  };
  const titre = (x, y, t) => { g.save(); g.fillStyle = '#fff'; g.font = police('900', t); try { g.fontStretch = 'expanded'; } catch (e) {}
    g.transform(1, 0, -.22, 1, y * .22, 0); g.fillText('DRIVE', x, y); g.restore(); };
  const dessiner = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.setTransform(kx, 0, 0, 1, 0, 0);
    if (large){ // combiné réduit à gauche, écran central décalé à droite
      g.save(); g.translate(0, 72); g.scale(.72, .72); compteurs(); g.restore();
      g.fillStyle = '#16191e'; g.fillRect(1010, 40, 3, H - 80);
      g.save(); g.translate(1040, 0); ecran(); g.restore();
    } else if (type === 'Ecran') ecran(); else compteurs();
    tex.needsUpdate = true;
  };
  function ecran(){
    {
      // carte : rues fines, itinéraire blanc
      const fond = g.createLinearGradient(0, 0, 0, H); fond.addColorStop(0, '#0d0f13'); fond.addColorStop(1, '#050608'); g.fillStyle = fond; g.fillRect(24, 24, 740, H - 48);
      g.save(); g.beginPath(); g.rect(24, 24, 740, H - 48); g.clip(); g.lineCap = 'round';
      let sd = 7; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
      g.strokeStyle = '#1d2129'; for (let i = 0; i < 30; i++){ g.lineWidth = 3 + r() * 8; g.beginPath(); const x = r() * 760, y = r() * H; g.moveTo(x - 360, y - 220 * (r() - .5)); g.lineTo(x + 360, y + 220 * (r() - .5)); g.stroke(); }
      g.strokeStyle = '#fff'; g.lineWidth = 11; g.beginPath(); g.moveTo(110, H - 30); g.bezierCurveTo(230, 380, 220, 290, 400, 250); g.bezierCurveTo(560, 215, 520, 110, 690, 50); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(400, 250, 19, 0, 7); g.fill(); g.restore();
      // panneau droit : enregistrement de l'épisode
      titre(812, 120, 84);
      g.font = police('500', 32); g.fillStyle = '#9aa0a8'; g.fillText('Le média en voiture', 814, 170);
      g.fillStyle = '#e5322d'; g.beginPath(); g.arc(830, 238, 13, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = police('700', 36); g.fillText('REC  00:42:17', 858, 251);
      g.fillStyle = '#1d2129'; g.fillRect(814, 284, 520, 3);
      [['Conducteur', 'Lilian'], ['Interview', 'Raphaël'], ['Invité', 'Votre place']].forEach(([a, b], i) => {
        g.font = police('500', 30); g.fillStyle = '#7d838c'; g.fillText(a, 814, 342 + i * 62);
        g.font = police('700', 34); g.fillStyle = '#fff'; g.fillText(b, 1010, 342 + i * 62);
      });
    }
  }
  function compteurs(){
    {
      // combiné : puissance à gauche, vitesse à droite, DRIVE au centre
      jauge(300, 262, 215, .18, '18', '% puissance', '#5fb3ff');
      jauge(1082, 262, 215, .32, '50', 'km/h', '#fff');
      titre(600, 230, 64);
      g.textAlign = 'center'; g.font = police('600', 30); g.fillStyle = '#9aa0a8'; g.fillText('REC 00:42:17', 691, 290); g.textAlign = 'left';
    }
  }
  dessiner(); document.fonts && document.fonts.load('900 64px Archivo').then(dessiner, () => {});
  return tex;
}

const voiture = new THREE.Group(); scene.add(voiture);
const places = {conducteur:{x:-.05, z:.39}, interview:{x:.9, z:.42}, invite:{x:.9, z:-.42}}; // centres des sièges (repère de la voiture)
const vitres = [];
const chargeur = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const echec = e => { console.error(e); document.body.classList.add('sans-3d'); };

// Écran : l'image remplit exactement la dalle (coordonnées de texture compressées, parfois hors de 0-1)
function ecranSur(o, mt, type){
  const t = ecranTexture(type), src = mt.map || mt.emissiveMap || mt.normalMap;
  const uv = o.geometry.attributes.uv, R = src ? src.repeat : new THREE.Vector2(1, 1), O = src ? src.offset : new THREE.Vector2();
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (let i = 0; i < uv.count; i++){ const u = uv.getX(i) * R.x + O.x, v = uv.getY(i) * R.y + O.y; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  t.repeat.set(R.x / (u1 - u0), R.y / (v1 - v0)); t.offset.set((O.x - u0) / (u1 - u0), (O.y - v0) / (v1 - v0));
  o.castShadow = false;
  return new THREE.MeshPhysicalMaterial({color:'#000', emissive:'#fff', emissiveIntensity:.95, emissiveMap:t, roughness:.08, clearcoat:1, clearcoatRoughness:.03, envMapIntensity:.5});
}

// Textures de détail haute définition (1024 px, raccordables) : grain du cuir pleine fleur et tissage fin
const chargeurTex = new THREE.TextureLoader();
const detail = f => { const t = chargeurTex.load((window.DRIVE_TEX || {})[f] || 'assets/textures/' + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = anisotropie; return t; };
const TX = {cuir:detail('cuir_n.jpg'), cuirR:detail('cuir_r.jpg'), tissu:detail('tissu_n.jpg')};
// la texture de détail suit le placage de la texture d'origine (même décalage), répétée k fois
function calque(t, ref, k){
  const c = t.clone(), R = ref ? ref.repeat : new THREE.Vector2(1, 1), O = ref ? ref.offset : new THREE.Vector2();
  c.repeat.set(R.x * k, R.y * k); c.offset.set(O.x * k, O.y * k); return c;
}
// Toutes les matières passent en « physiques » (vernis, reflets veloutés du cuir, métal brossé…)
function physique(mt, o = {}){
  const p = new THREE.MeshPhysicalMaterial({name:mt.name, map:mt.map, color:mt.color.clone(), roughness:mt.roughness, metalness:mt.metalness,
    alphaTest:mt.alphaTest, transparent:mt.transparent, side:THREE.DoubleSide});
  const {teinte, ...reste} = o;
  if (teinte !== undefined) p.color.multiplyScalar(Math.pow(teinte, 2.2)); // teinte donnée en valeur perçue (sRGB)
  Object.assign(p, reste);
  return p;
}
const cuir = (mt, teinte, k) => physique(mt, {teinte, roughness:1, metalness:0, roughnessMap:calque(TX.cuirR, mt.map, k),
  normalMap:calque(TX.cuir, mt.map, k), normalScale:new THREE.Vector2(.9, .9), sheen:.35, sheenRoughness:.45, sheenColor:new THREE.Color('#2a2a2c'), envMapIntensity:.7});
const tissu = (mt, teinte, k, r = .95) => physique(mt, {teinte, roughness:r, metalness:0, normalMap:calque(TX.tissu, mt.map, k), normalScale:new THREE.Vector2(.6, .6), sheen:.25, sheenRoughness:.8, sheenColor:new THREE.Color('#202022')});
// Pièces de l'habitacle (repérées par le nom de l'objet) : tout passe en noir
const INTERIEUR = /^(Sal|Seat|St|Torp|Pol|Top0|Bay|Trunk2|Fl2|Fr2|Rl2|Rr2|Rpbsw|Symb|Steersymb)/;
const cache = new Map();
function regle(o, mt){
  const nom = (o.name && !/^mesh_/.test(o.name) ? o.name : o.parent && o.parent.name) || '', n = (mt.name || '').replace(/Mtl$/, ''), dedans = INTERIEUR.test(nom);
  // matières propres à un objet
  if (n === 'Symb1') return ecranSur(o, mt, 'Incurve');
  if (n === 'Rpbsw0041' && nom === 'Rpbsw0041') return cuir(mt, .8, 30); // jante du volant
  const cle = n + (dedans ? '|i' : '|e');
  if (cache.has(cle)) return cache.get(cle);
  let r = mt;
  switch (n){
    case 'Kapot11': r = peinture; break;
    case 'Wind1': case 'Rl31': case 'Fr31': r = vitre; break;
    case 'Optglass0011': r = P({color:'#ffffff', metalness:0, roughness:0, clearcoat:1, envMap:envAuto, transparent:true, opacity:.14, depthWrite:false, side:THREE.DoubleSide}); break; // optiques
    case 'Fr20031': r = P({color:'#c9ccd2', metalness:1, roughness:.02, envMap:envAuto}); break; // rétroviseurs
    case 'Rpbsw0031': r = dedans ? P({color:'#d2a65a', metalness:1, roughness:.28, side:THREE.DoubleSide}) // inserts dorés satinés (rappel du jaune or du site)
                                 : P({color:'#e8eaee', metalness:1, roughness:.04, envMap:envAuto, side:THREE.DoubleSide}); break; // chrome
    case 'Fr20071': r = cuir(mt, .14, 40); break; // cuir pleine fleur noir (sièges, accoudoirs, planche de bord)
    case 'Seat0051': r = cuir(mt, .17, 14); break; // cuir perforé des assises
    case 'St1': r = P({color:'#060607', metalness:0, roughness:.05, clearcoat:1, clearcoatRoughness:.02, side:THREE.DoubleSide}); break; // noir laqué
    case 'Kapot20011': r = dedans ? physique(mt, {teinte:.42, roughness:.6, metalness:0}) : physique(mt, {roughness:.42, clearcoat:.3, clearcoatRoughness:.15}); break;
    case 'Kapot20021': r = dedans ? tissu(mt, .6, 30) : physique(mt, {roughness:.4}); break; // ciel de toit en tissu noir
    case 'Vnehka0041': r = dedans ? tissu(mt, .14, 20) : physique(mt, {roughness:.5}); break;
    case 'Fr20011': r = dedans ? tissu(mt, .75, 30, 1) : physique(mt, {roughness:.6}); break; // moquette, garnitures
    case 'Pol0031': r = tissu(mt, .8, 30, 1); break; // tapis de sol
    case 'Rpbsw0041': r = physique(mt, {teinte:dedans ? .7 : 1, roughness:.5, metalness:0, sheen:.15, sheenRoughness:.6}); break; // plastiques moussés
    case 'Fr20041': r = physique(mt, {metalness:.6, roughness:.4}); break; // grilles de haut-parleurs
    case 'Dno1': r = physique(mt, {roughness:.85, metalness:0}); break;
    case 'Sal1': r = physique(mt, {teinte:.6, roughness:.45, metalness:0}); break;
    case 'Wheel0011': r = physique(mt, {teinte:.72, metalness:.85, roughness:.24, clearcoat:.6, clearcoatRoughness:.06, envMap:envAuto}); break; // jantes alliage
    case 'Wheel1': r = physique(mt, {roughness:.85, metalness:0}); break; // pneus
    case 'Trunkwind0011': r = physique(mt, {emissive:new THREE.Color('#ff2020'), emissiveIntensity:.5, roughness:.1, clearcoat:1, envMap:envAuto}); break; // feux arrière
    case 'Vnehka0101': case 'Vnehka0091': case 'Vnehka0081': case 'Vnehka1':
      r = physique(mt, {roughness:.4, metalness:0}); r.userData.sansAO = true; break; // plaques DRIVE et supports (empilés : pas d'ombre cuite)
    default: r = physique(mt, {roughness:Math.max(.35, mt.roughness), metalness:Math.min(mt.metalness, .2)});
  }
  if (r !== peinture && r !== vitre && !r.userData.sansAO && o.geometry.attributes.color && !r.transparent) matiere(r);
  cache.set(cle, r); return r;
}

// La voiture : SUV électrique (modèle libre de droits, logos et monogrammes retirés), bleu foncé, habitacle noir
chargeur.load(window.DRIVE_GLB || 'assets/modeles/voiture.glb', gltf => {
  const m = gltf.scene;
  m.rotation.y = -Math.PI/2; // l'avant vers -x, le conducteur côté +z
  m.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    o.material = regle(o, o.material);
    for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) if (o.material[k]) o.material[k].anisotropy = anisotropie;
    if (o.material === vitre){ vitres.push(o); o.castShadow = false; o.renderOrder = 3; }
    if (params.has('xray') && o.material === peinture){ peinture.transparent = true; peinture.opacity = .25; peinture.depthWrite = false; }
  });
  voiture.add(m);
  // posée au sol, centrée
  m.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m, true);
  m.position.y -= bb.min.y; m.position.x -= (bb.min.x + bb.max.x)/2; m.position.z -= (bb.min.z + bb.max.z)/2;
  ombreContact();
  modele = true;
}, e => { if (chargement) chargement.style.setProperty('--p', Math.min(1, e.loaded / (e.total || 3.2e6)).toFixed(3)); }, echec);

// Ombre de contact : la voiture vue d'en dessous, floutée, posée au sol (calculée une fois, la voiture ne bouge pas).
// Elle ancre les roues et assombrit le dessous de caisse, comme sous une vraie voiture de studio.
function ombreContact(){
  const LX = 6.6, LZ = 3.4, H = .9, rx = 1024, rz = Math.round(1024 * LZ / LX);
  const cible = new THREE.WebGLRenderTarget(rx, rz), cible2 = new THREE.WebGLRenderTarget(rx, rz);
  const cam = new THREE.OrthographicCamera(-LX/2, LX/2, LZ/2, -LZ/2, 0, H); cam.rotation.x = Math.PI/2; // regarde vers le haut
  const prof = new THREE.MeshDepthMaterial(); prof.depthTest = prof.depthWrite = false; prof.side = THREE.DoubleSide;
  prof.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );',
    'gl_FragColor = vec4( vec3( 0.0 ), pow( 1.0 - fragCoordZ, 1.6 ) * 1.4 );'); };
  const flou = new THREE.ShaderMaterial({uniforms:{t:{value:null}, d:{value:new THREE.Vector2()}}, depthTest:false,
    vertexShader:'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }',
    fragmentShader:`uniform sampler2D t; uniform vec2 d; varying vec2 vU; void main(){ vec4 s = vec4(0.);
      float w[5]; w[0] = .227; w[1] = .1945; w[2] = .1216; w[3] = .054; w[4] = .0162;
      s += texture2D(t, vU) * w[0];
      for (int i = 1; i < 5; i++){ s += texture2D(t, vU + d * float(i)) * w[i]; s += texture2D(t, vU - d * float(i)) * w[i]; }
      gl_FragColor = s; }`});
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flou), sceneQuad = new THREE.Scene(); sceneQuad.add(quad);
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const sc = new THREE.Scene(); sc.overrideMaterial = prof; sc.add(voiture);
  const alpha = renderer.getClearAlpha(), couleur = renderer.getClearColor(new THREE.Color());
  renderer.setClearColor(0x000000, 0);
  renderer.setRenderTarget(cible); renderer.clear(); renderer.render(sc, cam);
  for (const k of [2.2, 1.2, .6]){ // trois passes de flou, de plus en plus fines
    flou.uniforms.t.value = cible.texture; flou.uniforms.d.value.set(k / rx, 0); renderer.setRenderTarget(cible2); renderer.render(sceneQuad, ortho);
    flou.uniforms.t.value = cible2.texture; flou.uniforms.d.value.set(0, k / rz); renderer.setRenderTarget(cible); renderer.render(sceneQuad, ortho);
  }
  renderer.setRenderTarget(null); renderer.setClearColor(couleur, alpha);
  scene.add(voiture); cible2.dispose(); flou.dispose(); quad.geometry.dispose();
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(LX, LZ).rotateX(Math.PI/2),
    new THREE.MeshBasicMaterial({map:cible.texture, transparent:true, opacity:.92, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-6, polygonOffsetUnits:-24}));
  plan.scale.y = -1; plan.position.y = .003; plan.renderOrder = 2; scene.add(plan);
  window.__debug.contact = plan;
}

/* ---------- Les vues : l'extérieur et les trois places. On passe de l'une à l'autre au clic ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const VUES = {
  exterieur:  {pos:V(-4.75, 1.45, 4.05), vise:V(.1, .7, 0)},     // trois-quarts avant
  conducteur: {pos:V(-.6, 1.32, -.18),   vise:V(.2, 1.0, .43)},   // depuis le pare-brise, comme la caméra du tournage
  interview:  {pos:V(.52, 1.33, -.36),   vise:V(1.15, 1.04, .42)}, // en diagonale, vers Raphaël (arrière gauche)
  invite:     {pos:V(.52, 1.33, .36),    vise:V(1.15, 1.04, -.42)} // en diagonale, vers la place de l'invité (arrière droite)
};
const FENETRE = {pos:V(-.1, 1.3, 2.2), vise:V(-.05, 1.0, .2)};   // devant la vitre conducteur : on entre par là
const MILIEU = {pos:V(.12, 1.44, 0), vise:V(1.0, 1.0, 0)};       // entre les sièges avant, tourné vers l'arrière
const ARRIERE = {pos:V(.36, 1.4, 0), vise:V(1.2, 1.02, 0)};      // entre les deux places arrière
const ancres = {conducteur:V(.15, 1.45, .36), interview:V(.95, 1.4, .43), invite:V(.95, 1.4, -.45)}; // têtes des sièges

// Ce que proposent les boutons du bas, selon l'endroit où l'on est (la voiture se conduit à gauche : +z est le côté gauche)
const NOMS = {
  conducteur:{court:'Lilian', long:', au volant'},
  interview:{court:'Raphaël', long:', arrière gauche'},
  invite:{court:'Votre place', long:', arrière droite'}
};
const MENU = {
  exterieur:  [['conducteur'], ['interview'], ['invite']],
  conducteur: [['exterieur'], ['interview'], ['invite']],
  interview:  [['exterieur'], ['conducteur'], ['invite', 'droite']],
  invite:     [['exterieur'], ['conducteur'], ['interview', 'gauche']]
};

/* ---------- État ---------- */
const ecran = document.querySelector('.ecran');
const points = [...document.querySelectorAll('.point')];
const boutonsPlaces = [...document.querySelectorAll('.place')];
// Place survolée dehors : par un bouton, ou en passant la souris sur le siège ; le siège s'éclaire et un repère s'affiche
let survolBouton = null, survolSiege = null, survol = null, eclat = 0;
const majSurvol = () => {
  const s = vue === 'exterieur' && !anim ? (survolBouton || survolSiege) : null;
  if (s === survol) return;
  survol = s;
  boutonsPlaces.forEach(b => b.classList.toggle('actif', b.dataset.aller === s));
  ecran.classList.toggle('sur-siege', !!survolSiege && s === survolSiege);
};
boutonsPlaces.forEach(b => {
  const on = () => { survolBouton = b.dataset.aller; majSurvol(); }, off = () => { if (survolBouton === b.dataset.aller) survolBouton = null; majSurvol(); };
  b.addEventListener('pointerenter', on); b.addEventListener('focus', on);
  b.addEventListener('pointerleave', off); b.addEventListener('blur', off);
});
const navigation = document.querySelector('.voiture-nav');
let vue = 'exterieur', anim = null, dedans = 0, arrivee = 1;
const horloge = new THREE.Clock(), fige = params.has('capture') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const axeY = new THREE.Vector3(0, 1, 0);
const lisse = t => t*t*(3 - 2*t);
const entre = (a, b, t) => lisse(Math.min(1, Math.max(0, (t - a) / (b - a))));
const doux = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;

// Souris : dehors, la caméra tourne autour de la voiture ; dedans, on regarde un peu autour de soi
let sx = 0, sy = 0, mx = 0, my = 0, tour = 0, elan = 0, glisse = null, aGlisse = false;
if (fin) addEventListener('pointermove', e => {
  const r = ecran.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  mx = Math.max(-.6, Math.min(.6, (e.clientX - r.left) / r.width - .5)); my = Math.max(-.6, Math.min(.6, (e.clientY - r.top) / r.height - .5));
}, {passive:true});
// Glisser pour faire le tour de la voiture (souris ou doigt, à l'extérieur)
renderer.domElement.addEventListener('pointerdown', e => { if (vue !== 'exterieur' || anim) return; glisse = e.clientX; elan = 0; aGlisse = false; });
addEventListener('pointermove', e => { if (glisse === null) return; const dx = e.clientX - glisse; glisse = e.clientX; if (Math.abs(dx) > 1) aGlisse = true; tour -= dx * .006; elan = -dx * .006; }, {passive:true});
addEventListener('pointerup', () => { glisse = null; });
// Sur ordinateur, la souris sur un siège (à travers la vitre) le désigne ; un clic y entre
if (fin) renderer.domElement.addEventListener('pointermove', e => {
  let choix = null;
  if (vue === 'exterieur' && !anim && glisse === null && modele){
    const r = renderer.domElement.getBoundingClientRect(), W = r.width, H = r.height, ex = e.clientX - r.left, ey = e.clientY - r.top;
    let mieux = 42;
    for (const s in ancres){
      tmp.copy(ancres[s]).applyMatrix4(voiture.matrixWorld).project(camera);
      const d = Math.hypot((tmp.x * .5 + .5) * W - ex, (-tmp.y * .5 + .5) * H - ey);
      if (d < mieux){ mieux = d; choix = s; }
    }
  }
  if (choix !== survolSiege){ survolSiege = choix; majSurvol(); }
}, {passive:true});
renderer.domElement.addEventListener('pointerleave', () => { if (survolSiege){ survolSiege = null; majSurvol(); } });
renderer.domElement.addEventListener('click', () => { if (vue === 'exterieur' && !anim && !aGlisse && survolSiege) allerA(survolSiege); });
addEventListener('pointercancel', () => { glisse = null; });

// Recul sur écran étroit pour garder la voiture entière, et décalage pour laisser la place au texte
function reculExt(){ const a = camera.aspect; return a >= 1.75 ? 1 : Math.max(1 + .45 * (1.75 - Math.max(a, 1.2)) + .48 * Math.max(0, 1.2 - a), .82 / a); }
const fovExt = () => camera.aspect < 1 ? 50 : 36;
const fovDedans = () => fovExt() + (camera.aspect < 1 ? 28 : 32);
const tmp = new THREE.Vector3(), decalage = new THREE.Vector3();
function poseExt(pos, vise, angle){
  const b = VUES.exterieur;
  pos.copy(b.pos).sub(b.vise).applyAxisAngle(axeY, angle).multiplyScalar(reculExt()).add(b.vise);
  pos.y += sy * .9; vise.copy(b.vise);
  // décalage : à droite sur ordinateur (texte à gauche), en bas sur téléphone (texte en haut)
  const dir = tmp.subVectors(vise, pos), dist = dir.length(); dir.normalize();
  const demiH = dist * Math.tan(THREE.MathUtils.degToRad(fovExt() / 2));
  const droite = decalage.crossVectors(dir, axeY).normalize();
  if (camera.aspect >= 1) droite.multiplyScalar(-.3 * demiH * camera.aspect);
  else { pos.addScaledVector(droite, -.13 * demiH * camera.aspect); vise.addScaledVector(droite, -.13 * demiH * camera.aspect); droite.crossVectors(droite, dir).normalize().multiplyScalar(.14 * demiH); }
  pos.add(droite); vise.add(droite);
}
const angleExt = () => (fige ? 0 : Math.sin(horloge.getElapsedTime() * .22) * .05) - sx * .7 + tour;

/* ---------- Se déplacer : une courbe douce pour la caméra et pour le point regardé ---------- */
function allerA(cible){
  if (!modele || anim || cible === vue) return;
  const depart = vue, pos0 = camera.position.clone(), vise0 = visee.clone();
  const P = [pos0], Q = [vise0];
  if (depart === 'exterieur'){
    // on revient d'abord face au côté conducteur en suivant le cercle, puis on entre par la vitre
    let a = angleExt(); a = Math.atan2(Math.sin(a), Math.cos(a));
    for (const k of [.66, .33]) if (Math.abs(a) > .45){ const p = V(0, 0, 0), q = V(0, 0, 0); poseExt(p, q, a * k); P.push(p); Q.push(q); }
    tour = 0; elan = 0;
    P.push(FENETRE.pos); Q.push(FENETRE.vise);
    if (cible !== 'conducteur'){ P.push(MILIEU.pos); Q.push(MILIEU.vise); }
  } else if (cible === 'exterieur'){
    if (depart !== 'conducteur'){ P.push(MILIEU.pos); Q.push(MILIEU.vise); }
    P.push(FENETRE.pos); Q.push(FENETRE.vise);
  } else if (depart !== 'conducteur' && cible !== 'conducteur'){ P.push(ARRIERE.pos); Q.push(ARRIERE.vise); }
  else { P.push(MILIEU.pos); Q.push(MILIEU.vise); }
  if (cible === 'exterieur'){ tour = 0; const p = V(0, 0, 0), q = V(0, 0, 0); poseExt(p, q, angleExt()); P.push(p); Q.push(q); }
  else { P.push(VUES[cible].pos.clone()); Q.push(VUES[cible].vise.clone()); }
  const sortir = cible === 'exterieur', entrer = depart === 'exterieur';
  anim = {P:new THREE.CatmullRomCurve3(P, false, 'centripetal'), Q:new THREE.CatmullRomCurve3(Q, false, 'centripetal'),
    t0:performance.now(), duree:fige ? 1 : entrer ? 2300 : sortir ? 2000 : 1400, entrer, sortir, cible};
  vue = cible; arrivee = 0; survolBouton = survolSiege = null;
  majInterface(); majSurvol();
}
// Pendant la sortie, la dernière position suit la souris (pas de saut à l'arrivée)
const visee = new THREE.Vector3(), pos = new THREE.Vector3(), vise = new THREE.Vector3();

/* ---------- Interface : boutons du bas, points sur les places, fiches ---------- */
function majInterface(){
  ecran.dataset.vue = vue;
  ecran.classList.toggle('en-route', !!anim);
  if (navigation){
    const garder = navigation.contains(document.activeElement); // au clavier, le focus reste dans les boutons
    navigation.innerHTML = MENU[vue].map(([v, sens]) => {
      if (v === 'exterieur') return '<button type="button" class="vnav vnav-sortir" data-aller="exterieur"><span aria-hidden="true">←</span> <span>Sortir<span class="vnav-detail"> de la voiture</span></span></button>';
      const n = NOMS[v], fl = sens === 'gauche' ? '<span aria-hidden="true">←</span> ' : '', fr = sens === 'droite' ? ' <span aria-hidden="true">→</span>' : '';
      return `<button type="button" class="vnav" data-aller="${v}">${fl}<span><b>${n.court}</b><span class="vnav-detail">${n.long}</span></span>${fr}</button>`;
    }).join('');
    if (garder) navigation.querySelector('.vnav').focus({preventScroll:true});
  }
  fiches.forEach(f => f.classList.toggle('vue', !anim && f.dataset.siege === vue));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-aller]'); if (!b || !ecran.contains(b)) return;
  allerA(b.dataset.aller);
  if (b.classList.contains('point') || b.classList.contains('place')) { const nav = navigation && navigation.querySelector('.vnav'); if (nav) nav.focus({preventScroll:true}); }
});
addEventListener('keydown', e => { if (e.key === 'Escape' && vue !== 'exterieur' && ecran.getBoundingClientRect().top < innerHeight / 2) allerA('exterieur'); });

function placerPoints(){
  const W = conteneur.clientWidth, H = conteneur.clientHeight;
  for (const b of points){
    const s = b.dataset.aller, montrer = !anim && vue === 'exterieur' && s === survol;
    if (montrer){
      tmp.copy(ancres[s]).applyMatrix4(voiture.matrixWorld).project(camera);
      const x = (tmp.x * .5 + .5) * W, y = (-tmp.y * .5 + .5) * H;
      const dansCadre = tmp.z < 1 && x > 24 && x < W - 24 && y > 70 && y < H - 90;
      b.classList.toggle('vu', dansCadre);
      if (dansCadre){ b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; b.classList.toggle('a-gauche', x > W - 240); }
    } else b.classList.remove('vu');
  }
}
function placerFiches(){
  const W = conteneur.clientWidth, H = conteneur.clientHeight, mobile = W <= 820;
  for (const f of fiches){
    if (!f.classList.contains('vue') || mobile) continue;
    tmp.copy(ancres[f.dataset.siege]).applyMatrix4(voiture.matrixWorld).project(camera);
    const x = (tmp.x * .5 + .5) * W, y = (-tmp.y * .5 + .5) * H;
    const fw = f.offsetWidth, fh = f.offsetHeight;
    const fx = Math.min(Math.max(16, x - 40), W - fw - 16);
    const fy = Math.min(Math.max(24, y - fh - 70), H - fh - 96);
    f.style.translate = `${fx.toFixed(1)}px ${fy.toFixed(1)}px`;
    f.style.setProperty('--px', Math.min(Math.max(12, x - fx), fw - 12) + 'px');
    f.style.setProperty('--trait-h', Math.max(0, y - (fy + fh)) + 'px');
  }
}

/* ---------- Boucle ---------- */
function taille(){
  const W = conteneur.clientWidth, H = conteneur.clientHeight;
  renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
}
addEventListener('resize', taille); taille();
// On ne dessine que lorsque la section est à l'écran
let visible = true, modele = false, images = 0;
new IntersectionObserver(e => { visible = e[0].isIntersecting; }, {rootMargin:'120px 0px'}).observe(section);
// Si la machine peine (moins de 40 images/s en moyenne), on baisse la définition par paliers
let chrono = performance.now(), nb = 0;
function surveille(){
  const t = performance.now(); nb++;
  if (t - chrono > 2000){ const ips = nb * 1000 / (t - chrono); nb = 0; chrono = t;
    if (ips < 40 && densite > 1){ densite = Math.max(1, densite - .25); renderer.setPixelRatio(densite); taille(); } }
}
let regardX = 0, regardY = 0, spot = 0;
const lumiere = new THREE.Vector3(), droite = new THREE.Vector3(), haut = new THREE.Vector3();
majInterface();
let verif = 0;
renderer.setAnimationLoop(() => {
  // l'observateur peut manquer un passage (onglet en arrière-plan, défilement brusque) : on revérifie de temps en temps
  if (++verif % 20 === 0){ const r = section.getBoundingClientRect(); visible = r.bottom > -120 && r.top < innerHeight + 120; }
  if (!visible) { chrono = performance.now(); nb = 0; return; }
  sx += (mx - sx) * .05; sy += (my - sy) * .05;
  if (glisse === null){ tour += elan; elan *= .94; }
  let fov;
  if (anim){
    const t = Math.min(1, (performance.now() - anim.t0) / anim.duree), e = doux(t);
    if (anim.sortir){ const n = anim.P.points.length - 1; poseExt(anim.P.points[n], anim.Q.points[n], angleExt()); anim.P.updateArcLengths(); anim.Q.updateArcLengths(); }
    anim.P.getPointAt(e, pos); anim.Q.getPointAt(e, vise);
    dedans = anim.entrer ? entre(.28, .72, e) : anim.sortir ? 1 - entre(.3, .78, e) : 1;
    if (t >= 1){ anim = null; arrivee = 0; majInterface(); majSurvol(); }
  } else if (vue === 'exterieur'){
    poseExt(pos, vise, angleExt()); dedans = 0;
  } else {
    pos.copy(VUES[vue].pos); vise.copy(VUES[vue].vise); dedans = 1;
  }
  arrivee = Math.min(1, arrivee + .02);
  // Dans l'habitacle : la souris fait tourner légèrement la tête
  regardX += ((vue !== 'exterieur' && !anim ? sx : 0) - regardX) * .08; regardY += ((vue !== 'exterieur' && !anim ? sy : 0) - regardY) * .08;
  if (Math.abs(regardX) + Math.abs(regardY) > 1e-4){
    droite.subVectors(vise, pos).normalize().cross(axeY).normalize(); haut.crossVectors(droite, tmp.subVectors(vise, pos).normalize());
    const d = pos.distanceTo(vise); vise.addScaledVector(droite, regardX * .55 * d).addScaledVector(haut, -regardY * .32 * d);
  }
  if (params.has('cam')){ const c = params.get('cam').split(',').map(Number); pos.set(c[0], c[1], c[2]); vise.set(c[3], c[4], c[5]); }
  fov = fovExt() + (fovDedans() - fovExt()) * dedans;
  if (Math.abs(camera.fov - fov) > .01){ camera.fov = fov; camera.updateProjectionMatrix(); }
  camera.position.copy(pos); camera.lookAt(vise); visee.copy(vise);
  // Les vitres s'effacent à l'approche pour laisser voir l'habitacle, la lumière passe de studio à habitacle
  eclat += ((survol ? 1 : 0) - eclat) * .1;
  vitre.opacity = .86 - .8 * entre(0, .55, dedans) - .36 * eclat * (1 - dedans);
  ciel.intensity = .9 - .55 * dedans;
  habitacle.intensity = 1.2 * dedans;
  miroir.visible = voile.visible = dedans < .97;
  if (window.__debug.contact) window.__debug.contact.visible = dedans < .97;
  // Le siège choisi s'éclaire une fois arrivé
  const cibleSpot = !anim && vue !== 'exterieur' ? 5 : survol ? 14 : 0; spot += (cibleSpot - spot) * (survol ? .14 : .06);
  const siegeEclaire = vue !== 'exterieur' ? vue : survol;
  if (siegeEclaire){ const pl = places[siegeEclaire]; projecteur.position.set(pl.x + .1, 1.75, pl.z); projecteur.target.position.set(pl.x + .15, .85, pl.z); }
  projecteur.intensity = spot;
  placerPoints(); placerFiches();
  renderer.render(scene, camera);
  if (modele && ++images === 3){ section.classList.add('prete'); window.__voiturePrete = true; if (params.get('vue')) allerA(params.get('vue')); } // la 3D remplace l'image d'attente
  if (!fige) surveille();
});
window.__debug = Object.assign(window.__debug || {}, {sol, voile, miroir, scene, voiture, peinture, ciel, soleil, renderer, envAuto, allerA, camera, ancres, etat:() => ({vue, anim:!!anim, modele, images, visible})});
