(function () {
  'use strict';

  var CFG = window.CARTE_CONFIG;
  var CLE = 'carte-tennis-v1';
  var CLASSEMENTS = ['NC', '40', '30/5', '30/4', '30/3', '30/2', '30/1', '30', '15/5', '15/4', '15/3', '15/2', '15/1', '15', '5/6', '4/6', '3/6', '2/6', '1/6', '0', '-2/6', '-4/6', '-15', '-30'];
  var NIVEAUX = [['coupDroit', 'Coup droit'], ['revers', 'Revers'], ['volee', 'Volée'], ['service', 'Service'], ['deplacement', 'Déplacement'], ['mental', 'Mental']];
  var ACCENTS = ['#D7F34A', '#FF8A3D', '#5FD3F3', '#F58BC4'];
  // couleur du badge : [fond, texte, libellé]
  var COULEURS_BADGE = {
    terre: ['#C2552A', '#FFFFFF', 'Orange terre battue'],
    dur: ['#2F6FDB', '#FFFFFF', 'Bleu court dur'],
    gazon: ['#23744A', '#FFFFFF', 'Vert gazon'],
    blanc: ['#FFFFFF', '#161D45', 'Blanc'],
    accent: ['var(--accent)', '#161D45', 'Couleur de la carte']
  };
  var NB_BADGES = 3;
  // drapeaux : [nom, sens des bandes (v = verticales, h = horizontales), couleurs, proportions]
  var DRAPEAUX = {
    FR: ['France', 'v', ['#0055A4', '#FFFFFF', '#EF4135']],
    BE: ['Belgique', 'v', ['#000000', '#FDDA24', '#EF3340']],
    IT: ['Italie', 'v', ['#009246', '#FFFFFF', '#CE2B37']],
    IE: ['Irlande', 'v', ['#169B62', '#FFFFFF', '#FF883E']],
    DE: ['Allemagne', 'h', ['#000000', '#DD0000', '#FFCE00']],
    ES: ['Espagne', 'h', ['#AA151B', '#F1BF00', '#AA151B'], [1, 2, 1]],
    NL: ['Pays-Bas', 'h', ['#AE1C28', '#FFFFFF', '#21468B']]
  };
  function dessinerDrapeau(zone, code) {
    zone.textContent = '';
    var d = DRAPEAUX[code];
    zone.hidden = !d;
    if (!d) return;
    zone.style.flexDirection = d[1] === 'v' ? 'row' : 'column';
    zone.setAttribute('aria-label', 'Drapeau : ' + d[0]);
    d[2].forEach(function (c, i) {
      var b = el('i', '', zone);
      b.style.background = c;
      b.style.flex = String((d[3] || [1, 1, 1])[i]);
    });
  }
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------- Données ---------- */
  function charger() {
    var d = JSON.parse(JSON.stringify(CFG.depart));
    try {
      var s = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (s) {
        var niv = Object.assign({}, d.niveaux, s.niveaux || {});
        // Ancienne version : « surface » et « style » deviennent les deux premiers badges.
        if (!s.badges && (s.surface || s.style)) {
          s.badges = [
            { texte: s.surface || '', couleur: 'terre' },
            { texte: s.style || '', couleur: 'blanc' },
            { texte: '', couleur: 'accent' }
          ];
        }
        delete s.surface;
        delete s.style;
        Object.assign(d, s);
        d.niveaux = niv;
      }
    } catch (e) { /* données illisibles : on repart des valeurs de départ */ }
    if (!CFG.joueurs[d.joueur]) d.joueur = Object.keys(CFG.joueurs)[0];
    d.badges = (d.badges || []).slice(0, NB_BADGES);
    while (d.badges.length < NB_BADGES) d.badges.push({ texte: '', couleur: 'accent' });
    return d;
  }
  var etat = charger();
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage plein ou bloqué */ } }
  function joueur() { return CFG.joueurs[etat.joueur]; }
  function nombre(v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : n; }
  function lignesInfos() {
    var t = [];
    var cm = nombre(etat.taille);
    if (cm > 0) t.push((cm / 100).toFixed(2).replace('.', ',') + ' m');
    if (etat.main) t.push(etat.main);
    if (etat.revers === 'une') t.push('Revers à 1 main');
    if (etat.revers === 'deux') t.push('Revers à 2 mains');
    if (nombre(etat.depuis) > 0) t.push('Joue depuis ' + nombre(etat.depuis));
    return t.join(' · ');
  }
  var RANGS = { bronze: 'Bronze', argent: 'Argent', or: 'Or', diamant: 'Diamant' };
  function rang(xp) {
    var p = CFG.paliers || { argent: 66, or: 81, diamant: 92 };
    if (xp >= p.diamant) return 'diamant';
    if (xp >= p.or) return 'or';
    if (xp >= p.argent) return 'argent';
    return 'bronze';
  }
  function prochainRang(xp) {
    var p = CFG.paliers || { argent: 66, or: 81, diamant: 92 };
    if (xp < p.argent) return ['Argent', p.argent];
    if (xp < p.or) return ['Or', p.or];
    if (xp < p.diamant) return ['Diamant', p.diamant];
    return null;
  }
  function appliquerRang() {
    document.documentElement.setAttribute('data-rang', rang(niveauGlobal()));
  }
  function niveauGlobal() {
    var t = 0;
    NIVEAUX.forEach(function (n) { t += nombre(etat.niveaux[n[0]]); });
    return Math.round((t / NIVEAUX.length) * 10);
  }
  function puissance() {
    var n = etat.niveaux;
    return (nombre(n.coupDroit) + nombre(n.volee) + nombre(n.service)) * 4;
  }

  /* ---------- Photos enregistrées sur le téléphone (IndexedDB) ---------- */
  var db = null;
  function ouvrirBase() {
    return new Promise(function (ok) {
      if (!window.indexedDB) return ok(null);
      try {
        var r = indexedDB.open('carte-tennis', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('images'); };
        r.onsuccess = function () { db = r.result; ok(db); };
        r.onerror = function () { ok(null); };
      } catch (e) { ok(null); }
    });
  }
  function lireImage(cle) {
    return new Promise(function (ok) {
      if (!db) return ok(null);
      try {
        var req = db.transaction('images').objectStore('images').get(cle);
        req.onsuccess = function () { ok(req.result || null); };
        req.onerror = function () { ok(null); };
      } catch (e) { ok(null); }
    });
  }
  function ecrireImage(cle, valeur) {
    return new Promise(function (ok) {
      if (!db) return ok(false);
      try {
        var tx = db.transaction('images', 'readwrite');
        var st = tx.objectStore('images');
        if (valeur == null) st.delete(cle); else st.put(valeur, cle);
        tx.oncomplete = function () { ok(true); };
        tx.onerror = function () { ok(false); };
      } catch (e) { ok(false); }
    });
  }

  var images = { enfant: CFG.photos.enfant, silhouette: CFG.photos.silhouette, joueur: [], perso: {} };
  var urlsTemporaires = [];
  function urlDe(blob) { var u = URL.createObjectURL(blob); urlsTemporaires.push(u); return u; }

  function chargerImages() {
    urlsTemporaires.forEach(function (u) { URL.revokeObjectURL(u); });
    urlsTemporaires = [];
    return Promise.all([lireImage('enfant'), lireImage('silhouette'), lireImage('joueur-' + etat.joueur)]).then(function (r) {
      var enfant = r[0], silhouette = r[1], photosJoueur = r[2];
      images.perso = { enfant: !!enfant, silhouette: !!silhouette, joueur: !!(photosJoueur && photosJoueur.length) };
      images.enfant = enfant ? urlDe(enfant) : CFG.photos.enfant;
      // Une photo changée sans nouvelle silhouette : l'ancienne ne correspondrait plus.
      images.silhouette = silhouette ? urlDe(silhouette) : (enfant ? null : CFG.photos.silhouette);
      images.joueur = images.perso.joueur
        ? photosJoueur.map(function (b) { return { src: urlDe(b), position: '50% 25%' }; })
        : joueur().photos.slice();
    });
  }

  /* ---------- Affichage de la carte ---------- */
  function appliquerCouleurs() {
    var j = joueur();
    var r = document.documentElement.style;
    r.setProperty('--accent', etat.accent);
    r.setProperty('--c1', j.couleurs[0]);
    r.setProperty('--c2', j.couleurs[1]);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#0E1330');
  }

  function afficherCarte() {
    var j = joueur();
    var s = window.TenupParser.saison(new Date());
    appliquerCouleurs();
    $('saison-label').textContent = 'Saison ' + s.nom;
    $('c-prenom').textContent = etat.prenom;
    var xp = niveauGlobal();
    var r = rang(xp);
    appliquerRang();
    var sous = $('c-sous');
    sous.textContent = etat.age + ' ans · ';
    el('b', 'xp', sous).textContent = 'XP ' + xp;
    el('span', 'rang-pastille', sous).textContent = RANGS[r];
    $('c-classement').textContent = etat.classement;
    $('c-photo').style.visibility = '';
    $('c-photo').onerror = function () { this.style.visibility = 'hidden'; };
    $('c-photo').src = images.enfant;
    $('c-photo').alt = 'Photo de ' + etat.prenom + ' sur le court';
    var puces = $('c-puces');
    puces.textContent = '';
    etat.badges.forEach(function (b) {
      var texte = String(b.texte || '').trim();
      if (!texte) return;
      var c = COULEURS_BADGE[b.couleur] || COULEURS_BADGE.accent;
      var p = el('span', 'puce', puces);
      p.textContent = texte;
      p.style.background = c[0];
      p.style.color = c[1];
    });
    dessinerDrapeau($('c-drapeau'), etat.drapeau);
    var infos = lignesInfos();
    $('c-infos').textContent = infos;
    $('c-infos').hidden = !infos;
    $('c-matchs').textContent = etat.matchs;
    $('c-victoires').textContent = etat.victoires;
    $('c-tournois').textContent = etat.tournois;
    $('c-coup').textContent = j.coup;
    $('c-coup-desc').textContent = j.description;
    $('c-puissance').textContent = puissance();
    $('c-numero').textContent = 'N° 001 · Saison ' + s.nom;
    $('c-joueur').textContent = 'Joueur préféré : ' + j.court;

    var box = $('c-niveaux');
    box.textContent = '';
    NIVEAUX.forEach(function (n) {
      var v = nombre(etat.niveaux[n[0]]);
      var d = el('div', 'niv', box);
      var h = el('div', 'niv-h', d);
      el('span', '', h).textContent = n[1];
      el('span', 'niv-v', h).textContent = v;
      var b = el('div', 'barre', d);
      el('div', 'barre-plein', b).style.width = (v * 10) + '%';
    });
  }

  /* ---------- Inclinaison, et appui long sur la photo ---------- */
  var scene = $('scene');
  var secousse = $('secousse');
  var carte = $('carte');
  var zonePhoto = carte.querySelector('.c-photo');
  var overlay = null;
  var DUREE_TREMBLEMENT = 3000;   // ms de tremblement avant l'animation
  var ATTENTE_IMMOBILE = 200;     // ms de doigt immobile avant de commencer à trembler
  var TOLERANCE = 14;             // px de mouvement tolérés pendant l'appui

  // appui = { x, y, surPhoto, minuteur, debutCharge, raf }
  var appui = null;
  var Son = window.TennistarSon;
  var sonCharge = null;
  var sonAnimation = null;
  function sonActif() { return Son && etat.son !== false; }

  function incliner(e) {
    var r = carte.getBoundingClientRect();
    var x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    var y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    var dx = x - 0.5, dy = y - 0.5;
    carte.style.setProperty('--rx', (-dy * 40).toFixed(1) + 'deg');   // jusqu'à ±20°
    carte.style.setProperty('--ry', (dx * 50).toFixed(1) + 'deg');    // jusqu'à ±25°
    carte.style.setProperty('--px', Math.round(x * 100) + '%');
    carte.style.setProperty('--py', Math.round(y * 100) + '%');
    carte.style.setProperty('--force', Math.min(1, Math.hypot(dx, dy) * 2.2).toFixed(2));
  }
  function remettre() {
    carte.classList.remove('appuye');
    carte.style.setProperty('--rx', '0deg');
    carte.style.setProperty('--ry', '0deg');
    carte.style.setProperty('--px', '35%');
    carte.style.setProperty('--py', '25%');
    carte.style.setProperty('--force', '0');
  }

  function arreterCharge() {
    if (!appui) return;
    clearTimeout(appui.minuteur);
    if (appui.raf) cancelAnimationFrame(appui.raf);
    appui.minuteur = null;
    appui.raf = null;
    appui.debutCharge = null;
    secousse.style.transform = '';
    carte.style.setProperty('--charge', '0');
    if (sonCharge) { sonCharge.arreter(); sonCharge = null; }
  }

  function trembler(temps) {
    if (!appui || appui.debutCharge == null) return;
    var t = Math.min(1, (temps - appui.debutCharge) / DUREE_TREMBLEMENT);
    var a = 0.6 + 3.4 * Math.pow(t, 1.4);            // amplitude qui monte
    var s = temps / 1000;
    var x = a * Math.sin(s * 63);
    var y = a * 0.6 * Math.cos(s * 51);
    var r = a * 0.45 * Math.sin(s * 47);
    secousse.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) rotate(' + r.toFixed(2) + 'deg)';
    carte.style.setProperty('--charge', t.toFixed(3));
    if (t >= 1) {
      arreterCharge();
      lancerAnimation();
      return;
    }
    appui.raf = requestAnimationFrame(trembler);
  }

  function commencerCharge() {
    if (!appui) return;
    appui.debutCharge = performance.now();
    appui.raf = requestAnimationFrame(trembler);
    if (sonActif()) sonCharge = Son.charge(DUREE_TREMBLEMENT / 1000);
  }

  function lancerAnimation() {
    carte.classList.add('envol');
    setTimeout(function () { if (appui) ouvrirAnimation(); }, 220);
  }

  function relacher() {
    arreterCharge();
    appui = null;
    fermerAnimation();
    remettre();
  }

  // Sur iPhone, le son ne peut démarrer qu'après un geste : on le débloque à chaque occasion.
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (t) {
    document.addEventListener(t, function () { if (Son) Son.debloquer(); }, true);
  });

  scene.addEventListener('pointerdown', function (e) {
    if (Son && e.pointerType === 'mouse') Son.debloquer();
    try { scene.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
    if (overlay) fermerAnimation(true);
    appui = { x: e.clientX, y: e.clientY, surPhoto: zonePhoto.contains(e.target), minuteur: null, debutCharge: null, raf: null };
    carte.classList.add('appuye');
    incliner(e);
    if (appui.surPhoto) appui.minuteur = setTimeout(commencerCharge, ATTENTE_IMMOBILE);
  });
  scene.addEventListener('pointermove', function (e) {
    if (overlay) return;
    if (appui && appui.surPhoto && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) > TOLERANCE) {
      // Le doigt bouge : on incline la carte, pas d'animation.
      arreterCharge();
      appui.surPhoto = false;
    }
    if (!appui || appui.debutCharge == null) incliner(e);
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { scene.addEventListener(t, relacher); });
  scene.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && e.buttons === 0 && !appui) remettre(); });
  scene.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) relacher(); });

  /* ---------- Animation plein écran ---------- */
  // Découpe un mot en lettres animées une par une (--i = position de la lettre).
  function lettres(parent, texte, classe) {
    Array.prototype.forEach.call(texte, function (c, i) {
      var l = el('span', classe, parent);
      l.textContent = c === ' ' ? '\u00a0' : c;
      l.style.setProperty('--i', i);
    });
  }

  function ouvrirAnimation() {
    if (overlay) return;
    var j = joueur();
    var photos = images.joueur.length ? images.joueur : j.photos;
    var o = el('div', 'imm');
    o.setAttribute('aria-hidden', 'true');

    // Mur de photos qui défile en fond
    var mur = el('div', 'imm-mur', o);
    var n = photos.length;
    var boucle = n * 250;
    var copies = Math.ceil(3000 / boucle) + 1;
    var durees = [6, 7, 5.5, 6.5, 6.2];
    for (var c = 0; c < 5; c++) {
      var col = el('div', 'imm-col ' + (c % 2 ? 'descend' : 'monte'), mur);
      col.style.setProperty('--boucle', boucle + 'px');
      col.style.animationDuration = durees[c] + 's';
      for (var k = 0; k < copies * n; k++) {
        var p = photos[(k + c * 2) % n];
        var tuile = el('div', 'imm-tuile', col);
        var im = el('img', '', tuile);
        im.src = p.src;
        im.alt = '';
        im.style.objectPosition = p.position || '50% 25%';
      }
    }
    el('div', 'imm-teinte', o);
    el('div', 'imm-ombre', o);
    el('div', 'imm-spot', o);

    // Particules
    var teintes = [j.couleurs[0], j.couleurs[1], '#FFFFFF'];
    for (var i = 0; i < 12; i++) {
      var pt = el('div', 'imm-part', o);
      var taille = 4 + (i % 4) * 2;
      pt.style.left = (4 + ((i * 67) % 360) / 390 * 92).toFixed(1) + '%';
      pt.style.width = pt.style.height = taille + 'px';
      pt.style.background = teintes[i % 3];
      pt.style.animationDuration = (3 + (i % 5) * 0.6).toFixed(1) + 's';
      pt.style.animationDelay = (-(i * 0.45)).toFixed(2) + 's';
    }

    // Enchaînement rapide des photos en plein écran
    var coupes = photos.slice(0, 4);
    coupes.forEach(function (ph, idx) {
      var cut = el('div', 'imm-cut' + (ph.detouree ? ' detouree' : ''), o);
      cut.style.animationDelay = (idx * 0.68).toFixed(2) + 's';
      if (idx === coupes.length - 1) cut.style.animationDuration = '1.1s';
      var ci = el('img', '', cut);
      ci.src = ph.src;
      ci.alt = '';
      ci.style.objectPosition = ph.position || '50% 30%';
    });

    // Nom du joueur préféré, par-dessus l'enchaînement de photos
    var mots = j.nom.trim().split(/\s+/);
    var nomFin = mots.pop().toUpperCase();
    var titre = el('div', 'imm-titre', o);
    if (mots.length) el('span', 'imm-titre-haut', titre).textContent = mots.join(' ').toUpperCase();
    var titreBas = el('span', 'imm-titre-bas', titre);
    lettres(titreBas, nomFin, 'lettre');
    titreBas.style.fontSize = Math.min(72, Math.floor(330 / (nomFin.length * 0.62))) + 'px';

    // Trace du coup droit
    var svg = svgEl('svg', { 'class': 'imm-trace', viewBox: '0 0 390 844', preserveAspectRatio: 'none' }, o);
    var defs = svgEl('defs', {}, svg);
    var grad = svgEl('linearGradient', { id: 'grad-trace', x1: '0', y1: '1', x2: '1', y2: '0' }, defs);
    svgEl('stop', { offset: '0', 'stop-color': j.couleurs[0], 'stop-opacity': '0' }, grad);
    svgEl('stop', { offset: '0.6', 'stop-color': j.couleurs[1] }, grad);
    svgEl('stop', { offset: '1', 'stop-color': '#FFFFFF' }, grad);
    var chemin = 'M-10 560 C 90 470, 300 360, 395 90';
    svgEl('path', { d: chemin, fill: 'none', stroke: 'url(#grad-trace)', 'stroke-width': '16', 'stroke-linecap': 'round', 'stroke-dasharray': '900' }, svg);
    svgEl('path', { d: chemin, fill: 'none', stroke: '#FFFFFF', 'stroke-width': '3', 'stroke-linecap': 'round', 'stroke-dasharray': '900' }, svg);

    // Vraie photo de l'enfant
    var cadre = el('div', 'imm-photo', o);
    var cadreIn = el('div', 'imm-photo-in', cadre);
    var ph = el('img', '', cadreIn);
    ph.src = images.enfant;
    ph.alt = '';
    el('div', 'imm-brille', cadreIn);
    el('div', 'imm-eclat', o);

    // Silhouette lumineuse, qui vient se poser sur l'enfant dans la photo
    var sil = el('div', 'imm-sil' + (images.silhouette ? '' : ' sans-detourage'), o);
    var silIn = el('div', 'imm-sil-in', sil);
    var source = images.silhouette || images.enfant;
    var flou = el('img', 'sil-flou', silIn); flou.src = source; flou.alt = '';
    var net = el('img', 'sil-net', silIn); net.src = source; net.alt = '';
    if (images.silhouette) {
      var brille = el('div', 'sil-brille', silIn);
      var masque = 'url("' + images.silhouette + '")';
      brille.style.webkitMaskImage = masque;
      brille.style.maskImage = masque;
    }

    // Textes
    var ta = el('div', 'imm-texte imm-texte-a', o);
    el('span', 'imm-sur', ta).textContent = 'SON JOUEUR PRÉFÉRÉ';
    lettres(el('span', 'imm-nom', ta), j.nom, 'lettre-vague');

    var tb = el('div', 'imm-texte imm-texte-b', o);
    var tb1 = el('div', '', tb);
    el('span', 'imm-sur', tb1).textContent = 'INSPIRÉ PAR ' + j.nom.toUpperCase();
    el('span', 'imm-nom', tb1).textContent = etat.prenom;
    var boite = el('div', 'imm-coup', tb);
    var boite1 = el('div', '', boite);
    el('span', 'imm-coup-sur', boite1).textContent = 'COUP SPÉCIAL DÉBLOQUÉ';
    el('span', 'imm-coup-nom', boite1).textContent = j.coup;
    el('span', 'imm-coup-pts', boite).textContent = puissance();

    var barre = el('div', 'imm-barre', o);
    el('div', 'imm-barre-plein', barre);
    el('div', 'imm-flash', o);

    document.body.appendChild(o);
    overlay = o;
    if (sonActif()) sonAnimation = Son.animation(nomFin.length);
  }
  function fermerAnimation(immediat) {
    carte.classList.remove('envol');
    if (sonAnimation) { sonAnimation.arreter(); sonAnimation = null; }
    if (!overlay) return;
    var o = overlay;
    overlay = null;
    if (immediat) { o.remove(); return; }
    o.classList.add('sortie');
    setTimeout(function () { o.remove(); }, 380);
  }

  /* ---------- Navigation ---------- */
  function montrerAdmin() {
    remplirAdmin();
    $('ecran-carte').hidden = true;
    $('ecran-admin').hidden = false;
    window.scrollTo(0, 0);
  }
  function montrerCarte() {
    afficherCarte();
    $('ecran-admin').hidden = true;
    $('ecran-carte').hidden = false;
    window.scrollTo(0, 0);
  }

  $('btn-admin').addEventListener('click', function () {
    if (!etat.pin) return montrerAdmin();
    var dlg = $('dlg-pin');
    $('pin-saisie').value = '';
    $('pin-erreur').hidden = true;
    if (dlg.showModal) dlg.showModal();
    else if (window.prompt('Code parent') === etat.pin) montrerAdmin();
  });
  $('form-pin').addEventListener('submit', function (e) {
    var bouton = e.submitter ? e.submitter.value : 'ok';
    if (bouton === 'annuler') return;
    if ($('pin-saisie').value === etat.pin) {
      $('dlg-pin').close();
      montrerAdmin();
    } else {
      e.preventDefault();
      $('pin-erreur').hidden = false;
    }
  });
  $('btn-fini').addEventListener('click', montrerCarte);

  function majBoutonSon() {
    $('btn-son').setAttribute('aria-pressed', etat.son === false ? 'false' : 'true');
    $('btn-son').setAttribute('aria-label', etat.son === false ? "Activer le son de l'animation" : "Couper le son de l'animation");
  }
  $('btn-son').addEventListener('click', function () {
    etat.son = etat.son === false;
    sauver();
    majBoutonSon();
    if (Son) Son.debloquer();
  });
  majBoutonSon();

  /* ---------- Mode admin ---------- */
  function options(select, valeurs, libelles) {
    select.textContent = '';
    valeurs.forEach(function (v, i) {
      var o = el('option', '', select);
      o.value = v;
      o.textContent = libelles ? libelles[i] : v;
    });
  }

  function construireAdmin() {
    options($('f-classement'), CLASSEMENTS);
    var ids = Object.keys(CFG.joueurs);
    options($('f-joueur'), ids, ids.map(function (id) { return CFG.joueurs[id].nom; }));

    var zoneBadges = $('f-badges');
    var cles = Object.keys(COULEURS_BADGE);
    for (var b = 0; b < NB_BADGES; b++) {
      (function (i) {
        var ligne = el('div', 'badge-ligne', zoneBadges);
        var lt = el('label', 'champ', ligne);
        lt.appendChild(document.createTextNode('Badge ' + (i + 1)));
        var inp = el('input', '', lt);
        inp.type = 'text';
        inp.id = 'f-badge-' + i;
        inp.maxLength = 18;
        inp.autocomplete = 'off';
        inp.setAttribute('list', 'idees-badges');
        inp.placeholder = 'Texte du badge';
        inp.addEventListener('input', function () { etat.badges[i].texte = inp.value; sauver(); });
        var lc = el('label', 'champ', ligne);
        lc.appendChild(document.createTextNode('Couleur'));
        var sel = el('select', '', lc);
        sel.id = 'f-badge-couleur-' + i;
        options(sel, cles, cles.map(function (k) { return COULEURS_BADGE[k][2]; }));
        sel.addEventListener('change', function () { etat.badges[i].couleur = sel.value; sauver(); });
      })(b);
    }

    var past = $('f-accent');
    ACCENTS.forEach(function (c, i) {
      var b = el('button', 'pastille', past);
      b.type = 'button';
      b.style.background = c;
      b.setAttribute('aria-label', 'Couleur ' + (i + 1));
      b.addEventListener('click', function () { etat.accent = c; sauver(); appliquerCouleurs(); majPastilles(); });
    });

    var niv = $('f-niveaux');
    NIVEAUX.forEach(function (n) {
      var lab = el('label', 'curseur', niv);
      var h = el('span', 'curseur-h', lab);
      el('span', '', h).textContent = n[1];
      var val = el('b', '', h);
      val.id = 'v-' + n[0];
      var inp = el('input', '', lab);
      inp.type = 'range'; inp.min = '1'; inp.max = '10'; inp.step = '1';
      inp.id = 'f-' + n[0];
      inp.addEventListener('input', function () {
        etat.niveaux[n[0]] = nombre(inp.value);
        val.textContent = inp.value;
        majXp();
        sauver();
      });
    });

    function lier(id, cle, num) {
      $(id).addEventListener(num ? 'input' : 'change', function () {
        etat[cle] = num ? nombre($(id).value) : $(id).value;
        sauver();
      });
    }
    lier('f-classement', 'classement');
    lier('f-matchs', 'matchs', true);
    lier('f-victoires', 'victoires', true);
    lier('f-tournois', 'tournois', true);
    lier('f-age', 'age', true);
    lier('f-taille', 'taille', true);
    lier('f-main', 'main');
    lier('f-revers', 'revers');
    lier('f-depuis', 'depuis', true);
    options($('f-drapeau'), [''].concat(Object.keys(DRAPEAUX)), ['Aucun drapeau'].concat(Object.keys(DRAPEAUX).map(function (k) { return DRAPEAUX[k][0]; })));
    lier('f-drapeau', 'drapeau');
    $('f-prenom').addEventListener('input', function () { etat.prenom = $('f-prenom').value.trim() || CFG.depart.prenom; sauver(); });
    $('f-url').addEventListener('change', function () { etat.urlTenup = $('f-url').value.trim(); sauver(); });
    $('f-joueur').addEventListener('change', function () {
      etat.joueur = $('f-joueur').value;
      sauver();
      chargerImages().then(majStatutsPhotos);
      appliquerCouleurs();
    });

    $('btn-ouvrir').addEventListener('click', ouvrirProfil);
    $('btn-importer').addEventListener('click', importerPressePapiers);
    // Zone de collage : l'analyse se lance dès que du texte est collé.
    var attenteCollage = null;
    $('f-texte').addEventListener('input', function () {
      clearTimeout(attenteCollage);
      attenteCollage = setTimeout(function () {
        var v = $('f-texte').value;
        if (v.trim().length >= 20) traiterTexte(v);
      }, 400);
    });
    $('ap-annuler').addEventListener('click', function () { $('apercu').hidden = true; });
    $('ap-valider').addEventListener('click', validerImport);

    $('f-photo-enfant').addEventListener('change', function (e) {
      var f = e.target.files[0];
      if (!f) return;
      ecrireImage('enfant', f).then(function () { return ecrireImage('silhouette', null); })
        .then(chargerImages).then(majStatutsPhotos);
      e.target.value = '';
    });
    $('f-photo-silhouette').addEventListener('change', function (e) {
      var f = e.target.files[0];
      if (!f) return;
      ecrireImage('silhouette', f).then(chargerImages).then(majStatutsPhotos);
      e.target.value = '';
    });
    $('f-photo-joueur').addEventListener('change', function (e) {
      var fichiers = Array.prototype.slice.call(e.target.files, 0, 8);
      if (!fichiers.length) return;
      ecrireImage('joueur-' + etat.joueur, fichiers).then(chargerImages).then(majStatutsPhotos);
      e.target.value = '';
    });
    $('btn-photos-reset').addEventListener('click', function () {
      Promise.all([ecrireImage('enfant', null), ecrireImage('silhouette', null), ecrireImage('joueur-' + etat.joueur, null)])
        .then(chargerImages).then(majStatutsPhotos);
    });

    $('btn-pin').addEventListener('click', function () {
      var v = $('f-pin').value.trim();
      etat.pin = v || null;
      sauver();
      $('f-pin').value = '';
      majPin(v ? 'Code enregistré.' : 'Code supprimé.');
    });
  }

  function majXp() {
    var xp = niveauGlobal();
    var suivant = prochainRang(xp);
    $('xp-admin').textContent = 'XP ' + xp + ' · ' + RANGS[rang(xp)];
    $('xp-prochain').textContent = suivant
      ? 'Encore ' + (suivant[1] - xp) + ' XP pour passer ' + suivant[0] + ' (' + suivant[1] + ' XP).'
      : 'Rang maximum atteint : Diamant !';
    appliquerRang();
  }
  function majPastilles() {
    Array.prototype.forEach.call($('f-accent').children, function (b, i) {
      b.setAttribute('aria-pressed', ACCENTS[i].toLowerCase() === String(etat.accent).toLowerCase() ? 'true' : 'false');
    });
  }
  function majPin(message) {
    $('st-pin').textContent = message || (etat.pin
      ? 'Un code est demandé pour ouvrir ce mode. Laisse vide et enregistre pour le supprimer.'
      : 'Choisis un code pour que ce mode ne soit pas ouvert par erreur.');
  }
  function majStatutsPhotos() {
    var j = joueur();
    $('st-enfant').textContent = images.perso.enfant ? 'Ajoutée sur ce téléphone' : "Celle d'origine";
    $('st-silhouette').textContent = images.silhouette
      ? (images.perso.silhouette ? 'Ajoutée sur ce téléphone' : "Celle d'origine")
      : 'Aucune : la photo sera utilisée à la place';
    $('lb-joueur').textContent = 'Photos de ' + j.court;
    $('st-joueur').textContent = images.perso.joueur
      ? images.joueur.length + ' photo(s) ajoutée(s) sur ce téléphone'
      : j.photos.length + " photo(s) d'origine";
  }
  function dateCourte(iso) {
    try {
      return new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return iso; }
  }
  function majStatutImport(message, classe) {
    var p = $('statut-import');
    p.className = 'petit' + (classe ? ' ' + classe : '');
    p.textContent = message || (etat.majLe
      ? 'Dernière mise à jour : ' + dateCourte(etat.majLe) + '.'
      : 'Copie tout le texte de sa page palmarès Ten’Up, puis appuie sur Importer.');
  }
  function afficherAlerte(message) {
    var a = $('alerte-import');
    a.textContent = message;
    a.hidden = false;
    a.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function masquerAlerte() { $('alerte-import').hidden = true; }

  function remplirAdmin() {
    var s = window.TenupParser.saison(new Date());
    $('saison-admin').textContent = 'saison ' + s.nom + ' uniquement';
    $('f-url').value = etat.urlTenup || '';
    $('f-classement').value = etat.classement;
    $('f-matchs').value = etat.matchs;
    $('f-victoires').value = etat.victoires;
    $('f-tournois').value = etat.tournois;
    $('f-prenom').value = etat.prenom === CFG.depart.prenom ? '' : etat.prenom;
    $('f-prenom').placeholder = CFG.depart.prenom;
    $('f-age').value = etat.age;
    $('f-joueur').value = etat.joueur;
    etat.badges.forEach(function (b, i) {
      $('f-badge-' + i).value = b.texte || '';
      $('f-badge-couleur-' + i).value = COULEURS_BADGE[b.couleur] ? b.couleur : 'accent';
    });
    $('f-taille').value = nombre(etat.taille) || '';
    $('f-main').value = etat.main || '';
    $('f-revers').value = etat.revers || '';
    $('f-depuis').value = nombre(etat.depuis) || '';
    $('f-drapeau').value = etat.drapeau || '';
    NIVEAUX.forEach(function (n) {
      $('f-' + n[0]).value = etat.niveaux[n[0]];
      $('v-' + n[0]).textContent = etat.niveaux[n[0]];
    });
    majXp();
    majPastilles();
    majPin();
    majStatutsPhotos();
    majStatutImport();
  }

  /* ---------- Import Ten'Up ---------- */
  var dernierResultat = null;

  function ouvrirProfil() {
    var u = ($('f-url').value || '').trim();
    if (!/^https:\/\/tenup\.fft\.fr\//i.test(u)) {
      majStatutImport("Colle d'abord le lien de son profil Ten'Up (il commence par https://tenup.fft.fr/).", 'erreur');
      return;
    }
    etat.urlTenup = u;
    sauver();
    window.open(u, '_blank', 'noopener');
  }

  var AIDE_RACCOURCI = " Sur sa page palmarès Ten\u2019Up, sélectionne tout le texte (ou le code source) et copie-le, puis reviens ici et appuie sur Importer. Tu peux aussi le coller dans la zone ci-dessous.";

  function extrait(texte) {
    var t = String(texte || '').replace(/\s+/g, ' ').trim();
    return t.length > 70 ? t.slice(0, 70) + '…' : t;
  }

  function importerPressePapiers() {
    masquerAlerte();
    $('apercu').hidden = true;
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      afficherAlerte('Ce navigateur ne sait pas lire le presse-papiers tout seul.' + AIDE_RACCOURCI);
      return;
    }
    majStatutImport('Touche « Coller » dans la petite bulle qui apparaît…');
    navigator.clipboard.readText().then(function (texte) {
      if (!texte || !texte.trim()) {
        majStatutImport();
        afficherAlerte('Le presse-papiers est vide.' + AIDE_RACCOURCI);
        return;
      }
      traiterTexte(texte);
    }).catch(function (err) {
      majStatutImport();
      afficherAlerte('Le presse-papiers n’a pas pu être lu (' + ((err && err.name) || 'refus') + '). Si une bulle « Coller » est apparue, il faut toucher la bulle elle-même.' + AIDE_RACCOURCI);
    });
  }

  function traiterTexte(texte) {
    texte = String(texte || '');
    masquerAlerte();
    $('apercu').hidden = true;
    $('f-recu').value = texte.slice(0, 200000);
    var nb = texte.trim().length;
    if (nb < 200) {
      majStatutImport();
      afficherAlerte('J’ai reçu seulement ' + nb + ' caractère(s) : « ' + extrait(texte) + ' ». Ce n’est pas le texte d’une page palmarès.' + AIDE_RACCOURCI);
      return;
    }
    var r = window.TenupParser.analyser(texte, new Date());
    if (r.matchs === 0 && !r.classement) {
      majStatutImport();
      afficherAlerte('J’ai bien reçu un texte de ' + nb + ' caractères, mais je n’y trouve ni classement ni match daté de la saison ' + r.saison + '. Il commence par : « ' + extrait(texte) + ' ». Vérifie que tu étais connecté et que tu as bien copié la page palmarès en entier. Sinon, ouvre « Voir le dernier texte reçu », copie-le et envoie-le pour adapter la lecture.');
      return;
    }
    dernierResultat = r;
    var debut = r.debutSaison.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    $('ap-titre').textContent = 'Trouvé pour la saison ' + r.saison + ' (depuis le ' + debut + ')';
    $('ap-classement').textContent = r.classement || '—';
    $('ap-matchs').textContent = r.matchs;
    $('ap-victoires').textContent = r.victoires;
    $('ap-tournois').textContent = r.tournois == null ? '—' : r.tournois;
    var notes = [];
    if (r.matchs === 0) notes.push('Aucun match daté de cette saison trouvé (' + r.datesTrouvees + ' date(s) repérée(s) dans le texte). Vérifie que tu as bien copié la page palmarès en entier.');
    if (r.inconnus > 0) notes.push(r.inconnus + ' match(s) sans résultat reconnu : ils sont comptés dans les matchs mais pas dans les victoires.');
    if (!r.classement) notes.push('Classement non trouvé : celui de la carte sera gardé.');
    if (r.tournois == null) notes.push('Nombre de tournois non trouvé : celui de la carte sera gardé.');
    notes.push('Les chiffres restent modifiables à la main après validation.');
    $('ap-note').textContent = notes.join(' ');
    $('apercu').hidden = false;
    $('apercu').scrollIntoView({ behavior: 'smooth', block: 'center' });
    majStatutImport('Texte reçu (' + nb + ' caractères). Vérifie les chiffres puis valide.', 'ok');
  }

  function validerImport() {
    var r = dernierResultat;
    if (!r) return;
    if (r.classement && CLASSEMENTS.indexOf(r.classement) !== -1) etat.classement = r.classement;
    etat.matchs = r.matchs;
    etat.victoires = r.victoires;
    if (r.tournois != null) etat.tournois = r.tournois;
    etat.majLe = new Date().toISOString();
    sauver();
    $('apercu').hidden = true;
    $('f-texte').value = '';
    remplirAdmin();
    majStatutImport('Carte mise à jour !', 'ok');
  }

  /* ---------- Démarrage ---------- */
  construireAdmin();
  afficherCarte();
  remettre();
  ouvrirBase().then(chargerImages).catch(function () { /* on garde les photos d'origine */ }).then(function () {
    afficherCarte();
    if (!$('ecran-admin').hidden) majStatutsPhotos();
  });
})();
