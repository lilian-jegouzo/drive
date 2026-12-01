/* DRIVE · affiche le contenu de contenu.js dans la page, et anime la page.
   Pas besoin de modifier ce fichier : tout le texte modifiable est dans contenu.js. */
(function(){
  var D = window.DRIVE || {};
  var L = D.liens || {};
  var $ = function(s){return document.querySelector(s);};
  var $$ = function(s){return Array.prototype.slice.call(document.querySelectorAll(s));};
  var esc = function(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var mois = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  var date = function(s){if(!s)return '';var p=s.split('-');return (+p[2])+' '+mois[+p[1]-1]+' '+p[0];};
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // une photo en WebP (plusieurs tailles) avec une version JPEG de repli
  var photo = function(nom, tailles, sizes, alt, cls){
    if(!nom) return '';
    var src = tailles.map(function(w){return nom+'-'+w+'.webp '+w+'w';}).join(', ');
    return '<picture><source type="image/webp" srcset="'+src+'" sizes="'+sizes+'"><img'+(cls?' class="'+cls+'"':'')+' src="'+nom+'-'+tailles[1]+'.jpg" alt="'+esc(alt||'')+'" loading="lazy" decoding="async"></picture>';
  };

  if(D.logo !== 'droit') document.body.classList.add('logo-vitesse');

  /* ---------- Liens : masqués tant qu'ils sont vides ---------- */
  var urlDe = function(k, sujet){
    var v = L[k]; if(!v) return '';
    if(k==='email') return 'mailto:'+v+(sujet?'?subject='+encodeURIComponent(sujet):'');
    return v;
  };
  $$('[data-lien]').forEach(function(a){
    var u = urlDe(a.dataset.lien, a.dataset.sujet);
    if(u){
      a.href = u;
      if(a.dataset.lien!=='email'){a.target='_blank';a.rel='noopener';}
      if(a.hasAttribute('data-texte')) a.textContent = L[a.dataset.lien];
    }
    else a.hidden = true;
  });
  if(!L.email) $$('.contact-mail').forEach(function(e){ e.hidden = true; });
  $$('[data-reseau]').forEach(function(a){
    var u = urlDe(a.dataset.reseau);
    var etat = a.querySelector('.reseau-etat');
    if(u){ a.href = u; a.target = '_blank'; a.rel = 'noopener'; if(etat) etat.textContent = 'Nous suivre'; }
  });
  var noms = {youtube:'YouTube',tiktok:'TikTok',instagram:'Instagram',linkedin:'LinkedIn',email:'Contact'};
  var pied = $('#pied-liens');
  if(pied) Object.keys(noms).forEach(function(k){
    var u = urlDe(k); if(!u) return;
    var a = document.createElement('a'); a.href = u; a.textContent = noms[k];
    if(k!=='email'){a.target='_blank';a.rel='noopener';}
    pied.appendChild(a);
  });
  if($('#annee')) $('#annee').textContent = new Date().getFullYear();

  // Copier l'adresse e-mail
  $$('[data-copier]').forEach(function(b){
    b.addEventListener('click', function(){
      var fini = function(){ b.textContent = 'Adresse copiée'; setTimeout(function(){ b.textContent = 'Copier l’adresse'; }, 2200); };
      if(navigator.clipboard && L.email) navigator.clipboard.writeText(L.email).then(fini, function(){});
    });
  });

  /* ---------- Épisodes ---------- */
  var eps = D.episodes || [];
  var boite = $('#liste-episodes');
  if(boite){
    if(!eps.length){
      boite.innerHTML = '<div class="bientot" data-revele><div class="bientot-texte"><div class="bientot-titre">Premier épisode<br>en route.</div>'+
        '<p>Le tournage de la saison 1 commence. Abonnez-vous pour voir le premier épisode dès sa sortie.</p>'+
        (L.youtube ? '<a class="bouton bouton-blanc" href="'+esc(L.youtube)+'" target="_blank" rel="noopener">S’abonner sur YouTube</a>' : '<a class="bouton bouton-blanc" href="#contact">Proposer un invité</a>')+
        '</div><div class="bientot-image">'+photo('assets/photos/route',[600,900,1300],'(max-width:820px) 100vw, 45vw','Une caméra fixée sur le pare-brise, sur la route au coucher du soleil')+'</div></div>';
    } else {
      boite.innerHTML = eps.map(function(e, i){
        var url = e.youtube ? 'https://www.youtube.com/watch?v='+encodeURIComponent(e.youtube) : '#';
        var img = e.youtube ? '<img loading="lazy" src="https://i.ytimg.com/vi/'+encodeURIComponent(e.youtube)+'/hqdefault.jpg" alt="">' : '';
        return '<a class="ep" data-revele style="--i:'+(i%3)+'" href="'+url+'" target="_blank" rel="noopener"><div class="ep-image">'+img+'</div>'+
          '<div class="ep-meta">Épisode '+esc(e.numero)+(e.date?' · '+date(e.date):'')+'</div>'+
          '<div class="ep-titre">'+esc(e.titre)+'</div>'+
          '<div class="ep-invite">'+esc(e.invite)+(e.role?', '+esc(e.role):'')+'</div></a>';
      }).join('');
    }
  }

  /* ---------- Articles ---------- */
  var arts = D.articles || [];
  if($('#liste-articles')) $('#liste-articles').innerHTML = arts.length ? arts.map(function(a){
    return '<a class="art" data-revele href="'+esc(a.lien)+'">'+
      (a.image ? '<span class="art-image">'+photo(a.image,[600,1000,1600],'(max-width:820px) 100vw, 240px','')+'</span>' : '<span></span>')+
      '<span><span class="art-date">'+date(a.date)+'</span><span class="art-titre">'+esc(a.titre)+'</span><span class="art-chapo">'+esc(a.chapo)+'</span></span>'+
      '<span class="art-fleche" aria-hidden="true">→</span></a>';
  }).join('') : '<p style="padding:28px 0;color:var(--gris)">Les premiers articles arrivent.</p>';

  /* ---------- L'équipe, sur les fiches de la voiture ---------- */
  $$('[data-equipe]').forEach(function(el){
    var m = (D.equipe || [])[+el.dataset.equipe];
    if (m && m[el.dataset.champ]) el.textContent = m[el.dataset.champ];
  });

  /* ---------- Barre du haut et menu ---------- */
  var barre = $('.barre'), burger = $('.burger'), menu = $('#menu');
  var surBarre = function(){ if(barre) barre.classList.toggle('defile', scrollY > 8); };
  addEventListener('scroll', surBarre, {passive:true}); surBarre();
  if(burger && menu){
    var ouvrir = function(o){
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu');
      document.body.classList.toggle('menu-ouvert', o);
      if(o){ menu.hidden = false; requestAnimationFrame(function(){ menu.classList.add('ouvert'); }); }
      else { menu.classList.remove('ouvert'); setTimeout(function(){ if(!menu.classList.contains('ouvert')) menu.hidden = true; }, 300); }
    };
    burger.addEventListener('click', function(){ ouvrir(burger.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function(e){ if(e.target.closest('a')) ouvrir(false); });
    addEventListener('keydown', function(e){ if(e.key === 'Escape' && !menu.hidden) ouvrir(false); });
    addEventListener('resize', function(){ if(innerWidth > 1000 && !menu.hidden) ouvrir(false); });
  }
  // Lien actif dans la navigation
  var liensNav = $$('.nav a');
  if('IntersectionObserver' in window && liensNav.length){
    var cibles = liensNav.map(function(a){ return document.querySelector(a.getAttribute('href') === '#equipe' ? '#voiture' : a.getAttribute('href')); });
    var io = new IntersectionObserver(function(){
      var mi = innerHeight * .4, actif = -1;
      cibles.forEach(function(c, i){ if(!c) return; var r = c.getBoundingClientRect(); if(r.top <= mi && r.bottom > mi) actif = i; });
      liensNav.forEach(function(a, i){ a.classList.toggle('actif', i === actif); });
    }, {threshold:[0, .25, .5, .75, 1]});
    cibles.forEach(function(c){ if(c) io.observe(c); });
  }

  /* ---------- Apparitions au défilement ---------- */
  var revele = $$('[data-revele]');
  if(!('IntersectionObserver' in window) || calme || /[?&]fige/.test(location.search)) revele.forEach(function(e){ e.classList.add('vu'); });
  else {
    var obs = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('vu'); obs.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -8% 0px', threshold:.12});
    revele.forEach(function(e){ obs.observe(e); });
  }

  /* ---------- Profondeur : les photos de fond défilent moins vite que la page ---------- */
  var fonds = $$('.parallaxe');
  if(fonds.length && !calme){
    var attente = false;
    var bouge = function(){
      attente = false;
      var H = innerHeight;
      fonds.forEach(function(f){
        var r = f.parentNode.getBoundingClientRect();
        if(r.bottom < -100 || r.top > H + 100) return;
        var k = (r.top + r.height / 2 - H / 2) / (H + r.height); // de -0,5 à 0,5
        f.style.transform = 'translate3d(0,' + (-k * r.height * .2).toFixed(1) + 'px,0)';
      });
    };
    addEventListener('scroll', function(){ if(!attente){ attente = true; requestAnimationFrame(bouge); } }, {passive:true});
    addEventListener('resize', bouge); bouge();
  }

  /* ---------- Cartes photo : inclinaison 3D qui suit la souris, reflet lumineux ---------- */
  if(matchMedia('(hover: hover) and (pointer: fine)').matches && !calme){
    $$('.carte-3d').forEach(function(c){
      c.addEventListener('pointermove', function(e){
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transition = 'transform .15s ease-out, box-shadow .6s';
        c.style.transform = 'rotateY(' + ((x - .5) * 12).toFixed(2) + 'deg) rotateX(' + ((.5 - y) * 10).toFixed(2) + 'deg) translateZ(10px)';
        c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        c.classList.add('survol');
      });
      c.addEventListener('pointerleave', function(){ c.style.transition = ''; c.style.transform = ''; c.classList.remove('survol'); });
    });
  }

  /* ---------- La voiture 3D : chargée quand on s'en approche (ou quand la page est au repos) ---------- */
  var trajet = $('.trajet');
  if(trajet){
    var lancee = false;
    var lancer = function(){
      if(lancee) return; lancee = true;
      trajet.classList.add('charge');
      import('./voiture.js').catch(function(e){ console.warn('Voiture 3D indisponible.', e); document.body.classList.add('sans-3d'); });
    };
    if('IntersectionObserver' in window){
      var proche = new IntersectionObserver(function(es){ if(es[0].isIntersecting){ lancer(); proche.disconnect(); } }, {rootMargin:'150% 0px'});
      proche.observe(trajet);
    } else lancer();
    // sur ordinateur, on profite du temps calme après le chargement de la page
    if(matchMedia('(pointer: fine)').matches) addEventListener('load', function(){
      (window.requestIdleCallback || function(f){ setTimeout(f, 1500); })(lancer, {timeout:2500});
    });
  }

  /* ---------- Formulaire : envoi par FormSubmit vers l'adresse de contact (liens.email) ---------- */
  var form = document.getElementById('form-contact');
  if(form){
    var etat = form.querySelector('.form-etat');
    var dire = function(t, classe){ etat.textContent = t; etat.className = 'form-etat ' + (classe || ''); };
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function(c){
        var bon = c.value.trim() !== '' && (c.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value.trim()));
        c.setAttribute('aria-invalid', bon ? 'false' : 'true'); if (!bon) ok = false;
      });
      if (!ok){ dire('Merci de remplir votre nom, une adresse e-mail valide et votre message.', 'erreur'); return; }
      if (form._honey.value) return;
      var dest = L.email;
      if (!dest){ dire('Le formulaire sera actif très bientôt. Merci de revenir dans quelques jours.', 'erreur'); return; }
      var corps = {};
      new FormData(form).forEach(function(v, k){ if (k !== '_honey') corps[k] = v; });
      corps._subject = 'DRIVE · ' + corps.objet + ' · ' + corps.nom;
      corps._template = 'table';
      var bouton = form.querySelector('button'); bouton.disabled = true; dire('Envoi en cours…');
      fetch('https://formsubmit.co/ajax/' + encodeURIComponent(dest), {
        method:'POST', headers:{'Content-Type':'application/json', 'Accept':'application/json'}, body:JSON.stringify(corps)
      }).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function(){ form.reset(); dire('Merci ! Votre message est bien parti. On vous répond rapidement.', 'ok'); })
        .catch(function(){ dire('L’envoi n’a pas fonctionné. Écrivez-nous directement à ' + dest + '.', 'erreur'); })
        .then(function(){ bouton.disabled = false; });
    });
  }
})();
