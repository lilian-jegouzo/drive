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
  // Le formulaire est en bas de presque chaque page ; sinon, on renvoie vers celui de l'accueil
  var accueil = document.body.getAttribute('data-accueil') || '';
  var contact = document.getElementById('contact') ? '#contact' : accueil + '#contact';
  var survolFin = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // une photo en WebP (plusieurs tailles) avec une version JPEG de repli
  var photo = function(nom, tailles, sizes, alt, cls, attrs){
    if(!nom) return '';
    var src = tailles.map(function(w){return nom+'-'+w+'.webp '+w+'w';}).join(', ');
    return '<picture><source type="image/webp" srcset="'+src+'" sizes="'+sizes+'"><img'+(cls?' class="'+cls+'"':'')+(attrs||'')+' src="'+nom+'-'+tailles[1]+'.jpg" alt="'+esc(alt||'')+'" loading="lazy" decoding="async"></picture>';
  };
  // tailles disponibles selon la photo (paysage : 960/1600/2400, sinon 600/900/1300)
  var TAILLES = {'assets/photos/voiture-nuit':[960,1600,2400],'assets/photos/terre-nuit':[960,1600,2400],'assets/photos/arriere':[960,1600,2400],'assets/photos/cotations':[600,1000,1600]};
  var tailles = function(nom){ return TAILLES[nom] || (/\/bande-/.test(nom) ? [800,1400,2000] : /\/lex-/.test(nom) ? [600,1200,2000] : [600,900,1300]); };

  if(D.logo !== 'droit') document.body.classList.add('logo-vitesse');

  /* ---------- Accroche du haut de page ---------- */
  if(D.accroche && $('.accroche')) $('.accroche').innerHTML = String(D.accroche).split('|').map(esc).join('<br>');

  /* ---------- Thématiques ---------- */
  var themes = (D.themes || []).filter(function(t){ return t && t.id && t.nom; });
  var theme = function(id){ for(var i=0;i<themes.length;i++) if(themes[i].id===id) return themes[i]; return null; };
  var nomTheme = function(id){ var t = theme(id); return t ? t.nom : ''; };
  var idsThemes = themes.map(function(t){ return t.id; });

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
    if(u){ a.href = u; a.target = '_blank'; a.rel = 'noopener'; if(etat) etat.textContent = etat.getAttribute('data-verbe') || 'Nous suivre'; }
  });
  var noms = {youtube:'YouTube',tiktok:'TikTok',instagram:'Instagram',linkedin:'LinkedIn'};
  var pied = $('#pied-liens');
  if(pied) Object.keys(noms).forEach(function(k){
    var u = urlDe(k); if(!u) return;
    var a = document.createElement('a'); a.href = u; a.textContent = noms[k]; a.target = '_blank'; a.rel = 'noopener';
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

  /* ---------- Thématiques : volets photo en haut de page, puis une bande par thème, photo en fond ---------- */
  var lexiqueDe = function(id){ return ((D.lexique || {})[id] || []).length; };
  var nbEps = function(id){ return (D.episodes || []).filter(function(e){ return e.theme === id; }).length; };
  var CHIFFRES = ['Zéro','Un','Deux','Trois','Quatre','Cinq','Six','Sept','Huit','Neuf','Dix'];
  var volets = $('#volets');
  if(volets && themes.length){
    volets.innerHTML = themes.map(function(t, i){
      return '<a class="volet" href="#theme-'+esc(t.id)+'">'+(t.photo ? photo(t.photo, tailles(t.photo), '(max-width:900px) 30vw, 22vw', '', '', ' style="view-transition-name:vt-theme-'+i+'"') : '')+
        '<span class="volet-nom">'+esc(t.nom)+'</span></a>';
    }).join('');
  }
  var univers = $('#univers');
  if(univers && themes.length){
    var titreUnivers = $('#titre-thematiques');
    if(titreUnivers && CHIFFRES[themes.length]) titreUnivers.textContent = (themes.length > 1 ? CHIFFRES[themes.length] + ' univers' : 'Un univers');
    univers.innerHTML = themes.map(function(t, i){
      var fondBande = t.bande || t.photo, nl = lexiqueDe(t.id), ne = nbEps(t.id);
      var liens = (ne ? '<a class="bande-lien" href="episodes.html#episodes?theme='+esc(t.id)+'">'+ne+' épisode'+(ne > 1 ? 's' : '')+'</a>' : '')+
        (nl ? '<a class="bande-lien" href="ressources.html#lexique?theme='+esc(t.id)+'">Lexique · '+nl+' mot'+(nl > 1 ? 's' : '')+'</a>' : '');
      return '<article class="bande" id="theme-'+esc(t.id)+'" data-revele style="--i:'+(i%2)+'">'+
        (fondBande ? '<div class="bande-image" aria-hidden="true">'+photo(fondBande, t.bande ? [800,1400,2000] : tailles(fondBande), '(max-width:700px) 100vw, 72vw', '')+'</div>' : '')+
        '<div class="bande-texte"><h3 class="bande-nom">'+esc(t.nom)+'</h3>'+
        (t.phrase ? '<p class="bande-phrase">'+esc(t.phrase)+'</p>' : '')+
        (liens ? '<p class="bande-liens">'+liens+'</p>' : '')+'</div></article>';
    }).join('');
  }

  /* ---------- Filtres par thématique (épisodes, articles) ---------- */
  var filtres = {};
  var barreFiltres = function(nom, ids, rendu){
    var barre = $('[data-filtres="'+nom+'"]');
    if(!barre || ids.length < 2){ if(barre) barre.hidden = true; rendu('tout'); return; }
    barre.hidden = false;
    barre.innerHTML = ['tout'].concat(ids).map(function(id){
      return '<button type="button" class="filtre" data-id="'+esc(id)+'" aria-pressed="false">'+esc(id==='tout' ? 'Tout' : nomTheme(id))+'</button>';
    }).join('');
    var choisir = function(id, adresse){
      if(id !== 'tout' && ids.indexOf(id) < 0) id = 'tout';
      $$('[data-filtres="'+nom+'"] .filtre').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.id === id ? 'true' : 'false'); });
      rendu(id);
      if(adresse && history.replaceState) history.replaceState(null, '', '#' + nom + (id === 'tout' ? '' : '?theme=' + id));
    };
    barre.addEventListener('click', function(e){ var b = e.target.closest('.filtre'); if(b) choisir(b.dataset.id, true); });
    filtres[nom] = choisir;
    choisir('tout');
  };
  var themesDe = function(liste){
    return idsThemes.filter(function(id){ return liste.some(function(x){ return x.theme === id; }); });
  };

  /* ---------- Épisodes ---------- */
  var eps = D.episodes || [];
  var boite = $('#liste-episodes');
  var miniature = function(e){ return e.miniature || (e.youtube ? 'https://i.ytimg.com/vi/'+encodeURIComponent(e.youtube)+'/hqdefault.jpg' : ''); };
  var urlYoutube = function(e){ return e.youtube ? 'https://www.youtube.com/watch?v='+encodeURIComponent(e.youtube) : '#episodes'; };
  var carteEpisode = function(e, i){
    var img = miniature(e) ? '<img loading="lazy" decoding="async" src="'+esc(miniature(e))+'" alt="" onerror="this.remove()">' : '';
    var meta = ['Épisode '+esc(e.numero), esc(nomTheme(e.theme)), esc(e.duree), date(e.date)].filter(Boolean).join(' · ');
    return '<a class="ep" style="--i:'+(i%3)+'" href="'+urlYoutube(e)+'" data-ep="'+eps.indexOf(e)+'" target="_blank" rel="noopener">'+
      '<span class="ep-image">'+img+'<span class="ep-lecture" aria-hidden="true"></span></span>'+
      '<span class="ep-meta">'+meta+'</span>'+
      '<span class="ep-titre">'+esc(e.titre)+'</span>'+
      '<span class="ep-invite">'+esc(e.invite)+(e.role?', '+esc(e.role):'')+'</span>'+
      (e.resume ? '<span class="ep-resume">'+esc(e.resume)+'</span>' : '')+'</a>';
  };
  var etatEps = $('[data-etat-episodes]');
  if(etatEps && eps.length) etatEps.textContent = eps.length + (eps.length > 1 ? ' épisodes en ligne' : ' épisode en ligne');
  if(boite){
    if(!eps.length){
      var aVenir = themes.map(function(t){ return '<li>'+esc(t.nom)+'</li>'; }).join('');
      boite.innerHTML = '<div class="bientot" data-revele><div class="bientot-texte"><div class="bientot-titre">Premier épisode<br><span class="or">en route.</span></div>'+
        '<p>On prépare les premiers tournages. Abonnez-vous pour voir le premier épisode à sa sortie.</p>'+
        (aVenir ? '<div class="bientot-programme"><span>Au programme</span><ul>'+aVenir+'</ul></div>' : '')+
        (L.youtube ? '<a class="bouton bouton-or" href="'+esc(L.youtube)+'" target="_blank" rel="noopener">S’abonner sur YouTube</a>' : '<a class="bouton bouton-or" href="'+contact+'" data-objet="Proposer un invité">Proposer un invité</a>')+
        '</div><div class="bientot-image">'+photo('assets/photos/tournage',[600,900,1300],'(max-width:820px) 100vw, 45vw','Une caméra qui filme une interview')+'</div></div>';
    } else {
      var max = +boite.getAttribute('data-max') || 0;
      var renduEps = function(id){
        var liste = eps.filter(function(e){ return id === 'tout' || e.theme === id; });
        if(max) liste = liste.slice(0, max);
        boite.innerHTML = liste.length ? liste.map(carteEpisode).join('') :
          '<p class="vide">Pas encore d’épisode dans cet univers. Vous connaissez la bonne personne&nbsp;? <a href="'+contact+'" data-objet="Proposer un invité">Proposez-la</a>.</p>';
      };
      // tous les univers sont proposés, même encore vides : la porte est ouverte
      barreFiltres('episodes', idsThemes.length ? idsThemes : themesDe(eps), renduEps);

      // Les invités, tirés des épisodes
      var vus = {}, invites = eps.filter(function(e){ if(!e.invite || vus[e.invite]) return false; vus[e.invite] = 1; return true; });
      if(invites.length && $('#invites')){
        $('#liste-invites').innerHTML = invites.map(function(e){
          var portrait = e.portrait ? photo(e.portrait, tailles(e.portrait), '240px', '') : (miniature(e) ? '<img loading="lazy" decoding="async" src="'+esc(miniature(e))+'" alt="" onerror="this.remove()">' : '');
          return '<a class="invite" href="'+urlYoutube(e)+'" data-ep="'+eps.indexOf(e)+'" target="_blank" rel="noopener">'+
            '<span class="invite-portrait">'+portrait+'</span><span class="invite-nom">'+esc(e.invite)+'</span>'+
            (e.role ? '<span class="invite-role">'+esc(e.role)+'</span>' : '')+(e.theme ? '<span class="invite-theme">'+esc(nomTheme(e.theme))+'</span>' : '')+'</a>';
        }).join('');
        $('#invites').hidden = false;
      }
    }
  }

  /* ---------- Lecteur vidéo : rien de YouTube n'est chargé avant le clic ---------- */
  var lecteur = $('#lecteur');
  if(lecteur && typeof lecteur.showModal === 'function'){
    var video = lecteur.querySelector('.lecteur-video'), dernier = null;
    var fermer = function(){ if(lecteur.open) lecteur.close(); };
    lecteur.addEventListener('close', function(){ video.innerHTML = ''; document.body.classList.remove('lecteur-ouvert'); if(dernier) dernier.focus(); });
    lecteur.querySelector('.lecteur-fermer').addEventListener('click', fermer);
    lecteur.addEventListener('click', function(e){ if(e.target === lecteur) fermer(); });
    document.addEventListener('click', function(e){
      var a = e.target.closest('[data-ep]'); if(!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      var ep = eps[+a.dataset.ep]; if(!ep || !ep.youtube) return;
      e.preventDefault(); dernier = a;
      video.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(ep.youtube)+'?autoplay=1&rel=0" title="'+esc(ep.titre)+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
      lecteur.querySelector('.lecteur-titre').textContent = ep.titre || '';
      lecteur.querySelector('.lecteur-invite').textContent = [ep.invite, ep.role].filter(Boolean).join(', ');
      lecteur.querySelector('.lecteur-lien').href = urlYoutube(ep);
      document.body.classList.add('lecteur-ouvert');
      lecteur.showModal();
    });
  }

  /* ---------- Articles ---------- */
  var arts = D.articles || [];
  var listeArts = $('#liste-articles');
  if(listeArts) barreFiltres('articles', themesDe(arts), function(id){
    var liste = arts.filter(function(a){ return id === 'tout' || a.theme === id; });
    listeArts.innerHTML = liste.length ? liste.map(function(a){
      var meta = [esc(nomTheme(a.theme) || a.rubrique || ''), date(a.date)].filter(Boolean).join(' · ');
      return '<a class="art" href="'+esc(a.lien)+'">'+
        (a.image ? '<span class="art-image">'+photo(a.image,tailles(a.image),'(max-width:820px) 100vw, 240px','')+'</span>' : '<span></span>')+
        '<span><span class="art-date">'+meta+'</span><span class="art-titre">'+esc(a.titre)+'</span><span class="art-chapo">'+esc(a.chapo)+'</span></span>'+
        '<span class="art-fleche" aria-hidden="true">→</span></a>';
    }).join('') : '<p class="vide">Les premiers articles arrivent.</p>';
  });

  /* ---------- Lexique : une tuile photo par thème, la photo du thème en fond de section, un mot par carte ---------- */
  var lex = D.lexique || {}, dl = $('#liste-lexique'), tuiles = $('.lex-themes'), fondsLex = $('.lexique-fonds');
  var champLex = $('#recherche-lexique'), videLex = $('.lexique-vide'), hasard = $('.hasard');
  var idsLex = idsThemes.filter(function(id){ return lex[id] && lex[id].length; });
  Object.keys(lex).forEach(function(id){ if(idsLex.indexOf(id) < 0 && lex[id] && lex[id].length) idsLex.push(id); });
  var photoLex = function(id){ var t = theme(id); return t ? (t.lexique || t.bande || t.photo || '') : ''; };
  if(dl && idsLex.length){
    var ongletLex = idsLex[0];
    // sans accents ni majuscules : « economie » trouve « Économie »
    var simple = function(s){ return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    // surligne la recherche dans le texte, accents compris
    var surligne = function(texte, q){
      if(!q) return esc(texte);
      var s = simple(texte), i = s.indexOf(q);
      if(i < 0) return esc(texte);
      return esc(texte.slice(0, i)) + '<mark>' + esc(texte.slice(i, i + q.length)) + '</mark>' + esc(texte.slice(i + q.length));
    };
    var carte = function(l, id, k, q, avecTheme){
      return '<div class="mot" style="--i:'+Math.min(k, 12)+'" data-mot="'+esc(simple(l[0]))+'"><dt>'+surligne(l[0], q)+'</dt><dd>'+surligne(l[1], q)+
        (avecTheme ? '<span class="mot-theme">'+esc(nomTheme(id) || id)+'</span>' : '')+'</dd></div>';
    };
    var montrerFond = function(id){
      if(!fondsLex) return;
      $$('.lexique-fonds img').forEach(function(img){ img.classList.toggle('actif', img.getAttribute('data-id') === id); });
    };
    var marquer = function(id){ $$('.lex-theme').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.id === id ? 'true' : 'false'); }); };
    var renduLex = function(id){
      ongletLex = id;
      dl.innerHTML = (lex[id] || []).map(function(l, k){ return carte(l, id, k, '', false); }).join('');
      if(videLex) videLex.textContent = '';
      marquer(id); montrerFond(id);
    };
    var chercher = function(){
      var q = simple(champLex.value.trim());
      if(!q){ renduLex(ongletLex); return; }
      var trouves = [];
      idsLex.forEach(function(id){ lex[id].forEach(function(l){ if(simple(l[0]).indexOf(q) >= 0 || simple(l[1]).indexOf(q) >= 0) trouves.push([l, id]); }); });
      // les mots dont le nom commence par la recherche passent en premier
      trouves.sort(function(x, y){ return (simple(x[0][0]).indexOf(q) === 0 ? 0 : 1) - (simple(y[0][0]).indexOf(q) === 0 ? 0 : 1); });
      dl.innerHTML = trouves.map(function(x, k){ return carte(x[0], x[1], k, q, true); }).join('');
      marquer('');
      if(videLex) videLex.textContent = trouves.length ? (trouves.length + (trouves.length > 1 ? ' mots trouvés.' : ' mot trouvé.')) : 'Aucun mot ne correspond. Essayez avec un autre mot.';
    };
    if(fondsLex) fondsLex.innerHTML = idsLex.map(function(id){
      var p = photoLex(id); return p ? photo(p, [600,1200], '100vw', '', '', ' data-id="'+esc(id)+'"') : '';
    }).join('');
    if(tuiles && idsLex.length > 1){
      tuiles.hidden = false;
      tuiles.innerHTML = idsLex.map(function(id){
        var p = photoLex(id), n = lex[id].length;
        return '<button type="button" class="lex-theme" data-id="'+esc(id)+'" aria-pressed="false">'+(p ? photo(p, tailles(p), '(max-width:820px) 45vw, 20vw', '') : '')+
          '<span class="lex-theme-nom">'+esc(nomTheme(id) || id)+'</span><span class="lex-theme-nb">'+n+' mot'+(n > 1 ? 's' : '')+'</span></button>';
      }).join('');
      tuiles.addEventListener('click', function(e){
        var b = e.target.closest('.lex-theme'); if(!b) return;
        if(champLex) champLex.value = '';
        renduLex(b.dataset.id);
        if(history.replaceState) history.replaceState(null, '', '#lexique?theme=' + b.dataset.id);
      });
    }
    if(champLex) champLex.addEventListener('input', chercher);
    // Un mot au hasard : on ouvre son thème et on le met en avant
    if(hasard){
      hasard.hidden = false;
      hasard.addEventListener('click', function(){
        var tous = []; idsLex.forEach(function(id){ lex[id].forEach(function(l){ tous.push([l, id]); }); });
        var x = tous[Math.floor(Math.random() * tous.length)];
        if(champLex) champLex.value = '';
        renduLex(x[1]);
        var c = dl.querySelector('[data-mot="'+simple(x[0][0]).replace(/"/g, '')+'"]');
        if(c){
          c.classList.add('eclaire');
          var b = c.getBoundingClientRect();
          if(b.top < 80 || b.bottom > innerHeight) c.scrollIntoView({behavior: calme ? 'auto' : 'smooth', block:'center'});
          setTimeout(function(){ c.classList.remove('eclaire'); }, 2600);
        }
      });
    }
    filtres.lexique = function(id){ if(lex[id]){ if(champLex) champLex.value = ''; renduLex(id); } };
    renduLex(idsLex[0]);
  }
  // Les tuiles du haut de la page Ressources : combien d'articles, combien de mots
  var infoArts = $('[data-info="articles"]'), infoLex = $('[data-info="lexique"]');
  var nArts = (D.articles || []).length, nMots = idsLex.reduce(function(s, id){ return s + lex[id].length; }, 0);
  if(infoArts && nArts) infoArts.textContent = nArts + (nArts > 1 ? ' articles à lire' : ' article à lire');
  if(infoLex && nMots) infoLex.textContent = nMots + ' mots, ' + idsLex.length + (idsLex.length > 1 ? ' thématiques' : ' thématique');

  /* ---------- Réseaux : les derniers extraits (contenu.js > extraits), affichés dès qu'il y en a ---------- */
  var extraits = (D.extraits || []).filter(function(x){ return x && x.lien; });
  if(extraits.length && $('#liste-extraits')){
    $('#liste-extraits').innerHTML = extraits.map(function(x, i){
      var img = x.image ? (/^https?:/.test(x.image) ? '<img loading="lazy" decoding="async" src="'+esc(x.image)+'" alt="">' : photo(x.image, tailles(x.image), '(max-width:820px) 50vw, 25vw', '')) : '';
      return '<a class="extrait" href="'+esc(x.lien)+'" target="_blank" rel="noopener" data-revele style="--i:'+(i%4)+'">'+
        '<span class="extrait-image">'+img+'</span>'+
        '<span class="extrait-meta">'+esc(noms[x.reseau] || x.reseau || '')+(x.date ? ' · '+date(x.date) : '')+'</span>'+
        '<span class="extrait-titre">'+esc(x.titre)+'</span></a>';
    }).join('');
    $('#extraits').hidden = false;
  }

  /* ---------- Adresse avec filtre (#episodes?theme=tech) : on filtre, puis on descend à la section ---------- */
  var suivreAdresse = function(){
    var m = /^#(episodes|articles|lexique)\?theme=([\w-]+)$/.exec(location.hash);
    if(!m) return;
    if(filtres[m[1]]) filtres[m[1]](m[2], false);
    var sec = document.getElementById(m[1]);
    if(sec) sec.scrollIntoView({behavior: calme ? 'auto' : 'smooth'});
  };
  addEventListener('hashchange', suivreAdresse);
  if(/\?theme=/.test(location.hash)) addEventListener('load', suivreAdresse);

  /* ---------- L'équipe : section « Qui sommes-nous » et fiches de la voiture ---------- */
  $$('[data-equipe]').forEach(function(el){
    var m = (D.equipe || [])[+el.dataset.equipe], v = m && m[el.dataset.champ];
    if (!v) return;
    if (el.dataset.champ === 'linkedin'){ if(v.indexOf('https://www.linkedin.com/') === 0 || v.indexOf('https://linkedin.com/') === 0) el.href = v; }
    else el.textContent = v;
  });

  /* ---------- Données structurées : réseaux et épisodes, pour les moteurs de recherche ---------- */
  (function(){
    var memes = ['youtube','tiktok','instagram','linkedin'].map(function(k){ return L[k]; }).filter(Boolean);
    var graphe = [];
    if(memes.length) graphe.push({'@type':'Organization','@id':'https://drivelemedia.fr/#drive','name':'DRIVE','sameAs':memes});
    eps.forEach(function(e){
      if(!e.youtube) return;
      var v = {'@type':'VideoObject','name':e.titre || ('Épisode '+e.numero),'description':e.resume || e.titre || '','thumbnailUrl':miniature(e),
        'embedUrl':'https://www.youtube-nocookie.com/embed/'+e.youtube,'url':urlYoutube(e),'inLanguage':'fr','publisher':{'@id':'https://drivelemedia.fr/#drive'}};
      if(e.date) v.uploadDate = e.date;
      var mn = /(\d+)\s*min/.exec(e.duree || ''); if(mn) v.duration = 'PT' + mn[1] + 'M';
      graphe.push(v);
    });
    if(!graphe.length) return;
    var s = document.createElement('script'); s.type = 'application/ld+json';
    s.textContent = JSON.stringify({'@context':'https://schema.org','@graph':graphe});
    document.head.appendChild(s);
  })();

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
    addEventListener('resize', function(){ if(getComputedStyle(burger).display === 'none' && !menu.hidden) ouvrir(false); });
  }
  // Lien actif dans la navigation
  var liensNav = $$('.nav a').filter(function(a){ return /^#[\w-]+$/.test(a.getAttribute('href')); });
  if('IntersectionObserver' in window && liensNav.length){
    var cibles = liensNav.map(function(a){ return document.querySelector(a.getAttribute('href')); });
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

  /* ---------- Passage d'une carte de l'accueil à sa page : la photo de la carte devient celle du haut de la page ---------- */
  // (navigateurs récents seulement ; ailleurs, la page change simplement)
  var vtCartes = $$('[data-vt]');
  if(vtCartes.length){
    var vtEffacer = function(){ vtCartes.forEach(function(i){ i.style.viewTransitionName = ''; }); };
    $$('.suite-carte').forEach(function(c){
      c.addEventListener('click', function(){ vtEffacer(); Array.prototype.forEach.call(c.querySelectorAll('[data-vt]'), function(i){ i.style.viewTransitionName = i.getAttribute('data-vt'); }); });
    });
    addEventListener('pageshow', vtEffacer);
  }

  /* ---------- Cartes photo : inclinaison 3D qui suit la souris, reflet lumineux ---------- */
  if(survolFin && !calme){
    $$('.carte-3d').forEach(function(c){
      var fort = 1;
      c.addEventListener('pointermove', function(e){
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transition = 'transform .15s ease-out, box-shadow .6s';
        c.style.transform = 'rotateY(' + ((x - .5) * 12 * fort).toFixed(2) + 'deg) rotateX(' + ((.5 - y) * 10 * fort).toFixed(2) + 'deg) translateZ(10px)';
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

  if(!document.getElementById('form-contact')) document.addEventListener('click', function(e){
    var a = e.target.closest('a[data-objet]'); if(!a) return;
    try { sessionStorage.setItem('drive-objet', a.dataset.objet); } catch(err){}
  });

  /* ---------- Formulaire : envoi par FormSubmit vers l'adresse de contact (liens.email) ---------- */
  var form = document.getElementById('form-contact');
  if(form){
    // Domaines d'expertise : les thématiques, plus « Autre »
    var choixDomaine = form.querySelector('#champ-domaine');
    if(choixDomaine) choixDomaine.insertAdjacentHTML('beforeend', themes.map(function(t){ return '<option>'+esc(t.nom)+'</option>'; }).join('') + '<option>Autre</option>');
    // Les libellés s'adaptent quand on propose quelqu'un d'autre
    var libelles = {
      fonction: {defaut:['Entreprise et fonction','Ex. trader, fondatrice, chercheur'], invite:['Qui proposez-vous\u00a0?','Nom, fonction, entreprise']},
      domaine: {defaut:['Votre domaine'], invite:['Son domaine']}
    };
    var adapter = function(){
      var cas = form.objet.value === 'Proposer un invité' ? 'invite' : 'defaut';
      Object.keys(libelles).forEach(function(k){
        var l = libelles[k][cas], span = form.querySelector('[data-libelle="'+k+'"]');
        if(span) span.textContent = l[0];
        if(l[1] && form[k]) form[k].placeholder = l[1];
      });
    };
    form.addEventListener('change', function(e){ if(e.target.name === 'objet') adapter(); });
    // Les liens « Proposer un invité », « Prendre place »… choisissent l'objet du message
    var choisirObjet = function(v){ $$('#form-contact input[name="objet"]').forEach(function(r){ if(r.value === v){ r.checked = true; adapter(); } }); };
    document.addEventListener('click', function(e){ var a = e.target.closest('[data-objet]'); if(a) choisirObjet(a.dataset.objet); });
    try { var retenu = sessionStorage.getItem('drive-objet'); if(retenu){ sessionStorage.removeItem('drive-objet'); choisirObjet(retenu); } } catch(err){}

    var etat = form.querySelector('.form-etat');
    var dire = function(t, classe){ etat.textContent = t; etat.className = 'form-etat ' + (classe || ''); };
    var echec = function(dest){
      etat.className = 'form-etat erreur';
      etat.innerHTML = 'L’envoi n’a pas fonctionné. Écrivez-nous directement à <a href="mailto:'+esc(dest)+'">'+esc(dest)+'</a>.';
    };
    var merci = function(){
      var prenom = (form.nom.value || '').trim().split(/\s+/)[0];
      var panneau = document.createElement('div'); panneau.className = 'form-merci'; panneau.setAttribute('tabindex', '-1'); panneau.setAttribute('role', 'status');
      panneau.innerHTML = '<p class="form-merci-titre">Message reçu.</p><p>Merci'+(prenom ? ' '+esc(prenom) : '')+'. On revient vers vous très vite, à l’adresse indiquée.</p>'+
        '<button type="button" class="bouton bouton-blanc">Écrire un autre message</button>';
      form.hidden = true; form.parentNode.insertBefore(panneau, form.nextSibling); panneau.focus({preventScroll:true});
      panneau.querySelector('button').addEventListener('click', function(){ form.reset(); adapter(); dire(''); panneau.remove(); form.hidden = false; form.nom.focus(); });
    };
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
      var bouton = form.querySelector('button[type="submit"]'); bouton.disabled = true; dire('Envoi en cours…');
      fetch('https://formsubmit.co/ajax/' + encodeURIComponent(dest), {
        method:'POST', headers:{'Content-Type':'application/json', 'Accept':'application/json'}, body:JSON.stringify(corps)
      }).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function(j){ if (j && (j.success === false || j.success === 'false')) throw new Error(j.message || 'refus'); dire(''); merci(); })
        .catch(function(){ echec(dest); })
        .then(function(){ bouton.disabled = false; });
    });
  }
})();
