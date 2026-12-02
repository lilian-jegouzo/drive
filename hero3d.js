/* DRIVE · le mot DRIVE en 3D, chrome bleu nuit sur fond blanc, posé sur un sol brillant (avec son reflet).
   Le chrome ne reflète que du bleu nuit, du blanc et un fil de lumière jaune or : aucun noir.
   Entrée : les lettres se dressent l'une après l'autre. Ensuite le mot se tourne vers la souris
   (la lumière la suit aussi), se laisse tourner au glisser avec de l'inertie, et bascule quand on fait défiler la page. */
import * as THREE from 'three';

const hero = document.querySelector('.hero');
const stage = document.getElementById('scene');
const D = window.DRIVE || {};
const vitesse = D.logo !== 'droit';
const matiere = D.matiere === 'bicolore' ? 'bicolore' : 'chrome';
const params = new URLSearchParams(location.search);
const fige = params.has('fige') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const fin = matchMedia('(pointer: fine)').matches;

async function demarrer(){
  const glyphes = await (await fetch('assets/glyphes-archivo.json')).json();
  const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:params.has('fige')});
  // calcul plus fin que l'écran sur ordinateur : arêtes du chrome nettes
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, fin ? 1.5 : 1), 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ffffff');
  // Studio de reflets : fond bleu nuit (les zones sombres du chrome sont bleues, jamais noires),
  // boîtes à lumière blanches et un fil lumineux jaune or, la couleur d'accent du site.
  const env = new THREE.Scene(); env.background = new THREE.Color('#0F2554');
  const OR = new THREE.Color('#F5B83D');
  const lm = (k, c) => new THREE.MeshBasicMaterial({color:(c || new THREE.Color(1,1,1)).clone().multiplyScalar(k), side:THREE.DoubleSide});
  const panneau = (w,h,k,pos,c) => {const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),lm(k,c));m.position.set(...pos);m.lookAt(0,0,0);env.add(m);};
  panneau(8,3,3.2,[0,6,0]);panneau(14,2.4,1.7,[0,2.7,6]);panneau(.6,7,5,[-5,1,1.5]);panneau(.6,7,5,[5,1,1.5]);
  panneau(10,.35,6,[0,1.4,6]);panneau(10,.2,4,[0,-.4,6]);panneau(4,4,1.4,[-3,2,-5]);panneau(12,2,.6,[0,-3,0],new THREE.Color('#183A7A'));
  panneau(10,.16,5,[0,.6,6],OR); // fil lumineux jaune or : une ligne nette qui court sur les faces
  panneau(.35,6,3,[-4,1,-3],OR); // et un reflet or sur les flancs
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, .015).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3,6,5); key.castShadow = true;
  key.shadow.mapSize.set(2048,2048); Object.assign(key.shadow.camera,{left:-5,right:5,top:4,bottom:-2}); key.shadow.radius = 6; scene.add(key);
  const balayage = new THREE.PointLight(0xffffff, 30, 12, 2); balayage.position.set(-4,1.2,2.2); scene.add(balayage);
  const contre = new THREE.DirectionalLight(0xffffff, 1.2); contre.position.set(-4,3,-4); scene.add(contre);

  // Sol : l'ombre douce des lettres
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40,40), new THREE.ShadowMaterial({color:'#0B1A33', opacity:.16}));
  sol.rotation.x = -Math.PI/2; sol.position.y = .002; sol.receiveShadow = true; scene.add(sol);

  const P = o => new THREE.MeshPhysicalMaterial(o);
  const mats = matiere === 'bicolore'
    ? [P({color:'#ffffff',metalness:1,roughness:.05}), P({color:'#0F2554',metalness:.4,roughness:.3,clearcoat:1,clearcoatRoughness:.02})]
    : [P({color:'#ffffff',metalness:1,roughness:.05}), P({color:'#ffffff',metalness:1,roughness:.1})];

  const formes = L => {
    const pick = ccw => {const sp=new THREE.ShapePath();for(const c of L.c){sp.moveTo(c[0][0],c[0][1]);for(let i=1;i<c.length;i++)sp.lineTo(c[i][0],c[i][1]);}return sp.toShapes(ccw);};
    const a=pick(false), b=pick(true), t=s=>s.reduce((n,x)=>n+x.holes.length,0);
    return t(a)>=t(b)?a:b;
  };
  // Chaque lettre dans son propre pivot (à sa base), pour l'animation d'entrée
  const mot = new THREE.Group(); let x = 0;
  const penche = new THREE.Matrix4().makeShear(0,0,.22,0,0,0); // même angle que le D vitesse
  const lettres = [];
  for (const L of glyphes){
    const geo = new THREE.ExtrudeGeometry(formes(L), {depth:.5,bevelEnabled:true,bevelThickness:.07,bevelSize:.035,bevelSegments:10,curveSegments:6});
    if (vitesse) geo.applyMatrix4(penche);
    geo.computeBoundingBox(); const cx = (geo.boundingBox.min.x + geo.boundingBox.max.x)/2;
    geo.translate(-cx, 0, -.25);
    const m = new THREE.Mesh(geo, mats); m.castShadow = m.receiveShadow = true;
    const pivot = new THREE.Group(); pivot.position.x = x + cx; pivot.add(m); mot.add(pivot); lettres.push(pivot);
    x += L.adv + .02;
  }
  // Reflet : le mot retourné sous le sol, mêlé au blanc du fond et qui s'efface en profondeur (sol laqué)
  const longueur = {value:1};
  const matsReflet = mats.map(m => { const c = m.clone();
    c.onBeforeCompile = sh => { sh.uniforms.uL = longueur;
      sh.vertexShader = 'varying float vH;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vH = (modelMatrix * vec4(transformed, 1.)).y;');
      sh.fragmentShader = 'uniform float uL;\nvarying float vH;\n' + sh.fragmentShader.replace('#include <dithering_fragment>',
        '#include <dithering_fragment>\n gl_FragColor.rgb = mix(vec3(1.), gl_FragColor.rgb, .3 * pow(1. - smoothstep(0., uL, -vH), 1.5));'); };
    c.customProgramCacheKey = () => 'reflet'; return c; });
  const reflet = new THREE.Group(); reflet.scale.y = -1; scene.add(reflet);
  const copie = new THREE.Group(); reflet.add(copie);
  const lettresReflet = lettres.map(l => { const p = new THREE.Group(), m = new THREE.Mesh(l.children[0].geometry, matsReflet); p.add(m); copie.add(p); return p; });

  const boite = new THREE.Box3().setFromObject(mot); const w = boite.max.x - boite.min.x, h = boite.max.y - boite.min.y;
  mot.children.forEach(p => p.position.x -= boite.min.x + w/2);
  lettresReflet.forEach((p, i) => p.position.copy(lettres[i].position));
  scene.add(mot);

  // Cadrage : le mot occupe environ 74 % de la largeur visible, son reflet dessous
  const cible = new THREE.Vector3();
  let s = 1, distance = 7;
  const ajuste = () => {
    const visH = 2*7*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)), visW = visH*camera.aspect;
    s = Math.min(.74*visW/w, .5*visH/h);
    mot.scale.setScalar(s); cible.set(0, .3*h*s, 0);
    longueur.value = h*s*.75;
  };
  const taille = () => {
    const W = stage.clientWidth, H = stage.clientHeight;
    renderer.setSize(W, H, false); camera.aspect = W/H; camera.fov = W < 700 ? 40 : 30; camera.updateProjectionMatrix(); ajuste();
  };
  addEventListener('resize', taille); taille();

  // Souris et glisser : le mot se tourne vers la souris, où qu'elle soit dans le haut de page
  let px = 0, py = 0, sx = 0, sy = 0, tour = 0, elan = 0, glisse = null, dessus = 0, dessusL = 0;
  if (fin){
    addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect(); if (r.bottom < 0) return;
      px = Math.max(-.7, Math.min(.7, (e.clientX - r.left)/r.width - .5));
      py = Math.max(-.7, Math.min(.7, (e.clientY - r.top)/r.height - .5));
      dessus = e.clientY < r.bottom + 260 ? 1 : 0;
    }, {passive:true});
    document.documentElement.addEventListener('pointerleave', () => { px = py = 0; dessus = 0; });
  }
  renderer.domElement.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse'){ glisse = e.clientX; elan = 0; } });
  addEventListener('pointermove', e => { if (glisse !== null){ const dx = e.clientX - glisse; glisse = e.clientX; tour += dx*.01; elan = dx*.01; } });
  addEventListener('pointerup', () => { glisse = null; });

  // On ne dessine que lorsque le haut de page est visible
  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);
  const horloge = new THREE.Clock();
  const sortie = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const ressort = t => { t = Math.min(1, Math.max(0, t)); return 1 + 2.2*Math.pow(t - 1, 3) + 1.2*Math.pow(t - 1, 2); }; // léger dépassement
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const t = fige ? 99 : horloge.getElapsedTime();
    // Entrée : chaque lettre se dresse depuis le sol, avec un léger rebond
    lettres.forEach((l, i) => {
      const k = ressort((t - .15 - i*.11) / 1.1);
      l.rotation.x = (1 - k) * -1.45; l.position.y = 0; l.scale.setScalar(.001 + .999*Math.min(1, k*1.6));
    });
    // Défilement : en quittant le haut de page, le mot bascule en arrière et s'éloigne
    const r = hero.getBoundingClientRect(), d = Math.min(1, Math.max(0, -r.top / Math.max(1, stage.clientHeight)));
    sx += (px - sx)*.06; sy += (py - sy)*.06;
    if (!glisse){ tour += elan; elan *= .93; if (Math.abs(elan) < .002) tour *= .96; }
    const balance = fige ? 0 : Math.sin(t*.35)*.1;
    mot.rotation.y = balance + sx*.75 + tour;
    mot.rotation.x = sy*.3 - d*.35;
    distance = 7 + d*1.6 + (1 - sortie((t - .1)/1.6))*2.5;
    camera.position.set(.8 + sx*.6, .32 + h*s*.05 - sy*.2, distance);
    camera.lookAt(cible);
    // la lumière suit la souris (les reflets glissent sur les lettres), sinon elle balaie toute seule
    dessusL += (dessus - dessusL)*.05;
    if (!fige) balayage.position.x = Math.sin(t*.6)*4.2*(1 - dessusL) + sx*9*dessusL;
    balayage.position.y = 1.2 - sy*2*dessusL;
    copie.position.copy(mot.position); copie.rotation.copy(mot.rotation); copie.scale.copy(mot.scale);
    lettresReflet.forEach((p, i) => { p.rotation.copy(lettres[i].rotation); p.scale.copy(lettres[i].scale); });
    renderer.render(scene, camera);
  });
  hero.classList.add('pret');
  window.__pret = true;
}
demarrer().catch(e => { console.warn('3D indisponible, affichage du titre simple.', e); window.__pret = true; });
