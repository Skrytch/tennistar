/*
 * Bande-son de Tennistar, entièrement synthétisée (aucun fichier audio).
 *
 *  - charge()     : grondement qui monte pendant les 3 s de tremblement ;
 *  - animation(n) : thème de 9 s calé sur l'animation (n = nombre de lettres du nom).
 *
 * Sur iPhone, le son ne peut démarrer qu'après un premier geste dans la page
 * (toucher l'écran, relâcher la carte…) : debloquer() est appelé à chaque geste.
 */
(function () {
  'use strict';

  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  var entree = null;

  /* ---------- Petit moteur ---------- */
  function bruitBuffer(c) {
    if (c.__bruit) return c.__bruit;
    var n = Math.floor(c.sampleRate * 2);
    var b = c.createBuffer(1, n, c.sampleRate);
    var d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    c.__bruit = b;
    return b;
  }

  function Scene(c, dest) {
    this.c = c;
    this.sources = [];
    this.bus = c.createGain();
    this.bus.connect(dest);
    // Écho léger, pour les sons brillants
    this.echo = c.createDelay(1);
    this.echo.delayTime.value = 0.19;
    var retour = c.createGain(); retour.gain.value = 0.33;
    var filtre = c.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = 3500;
    var sortie = c.createGain(); sortie.gain.value = 0.55;
    this.echo.connect(filtre); filtre.connect(retour); retour.connect(this.echo);
    filtre.connect(sortie); sortie.connect(this.bus);
  }

  // Une note : f en Hz, dur en s. o : type, vol, attaque, relache, versF, glisse, filtre, echo
  Scene.prototype.note = function (t, f, dur, o) {
    if (this.min != null && t < this.min - 0.005) return;   // déjà passé : on saute
    o = o || {};
    var c = this.c;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.versF) osc.frequency.exponentialRampToValueAtTime(o.versF, t + (o.glisse || dur));
    var v = o.vol == null ? 0.2 : o.vol;
    var a = o.attaque || 0.005;
    var r = Math.min(o.relache || 0.2, dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.setValueAtTime(v, t + Math.max(a, dur - r));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    var sortie = g;
    if (o.filtre) {
      var fl = c.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = o.filtre;
      g.connect(fl);
      sortie = fl;
    }
    sortie.connect(this.bus);
    if (o.echo) sortie.connect(this.echo);
    osc.start(t);
    osc.stop(t + dur + 0.05);
    this.sources.push(osc);
  };

  // Un souffle filtré. o : type de filtre, f0 → f1, q, vol, attaque, echo
  Scene.prototype.bruit = function (t, dur, o) {
    if (this.min != null && t < this.min - 0.005) return;
    o = o || {};
    var c = this.c;
    var src = c.createBufferSource();
    src.buffer = bruitBuffer(c);
    var fl = c.createBiquadFilter();
    fl.type = o.type || 'bandpass';
    fl.Q.value = o.q || 1;
    fl.frequency.setValueAtTime(o.f0 || 1000, t);
    if (o.f1) fl.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    var g = c.createGain();
    var v = o.vol == null ? 0.2 : o.vol;
    var a = o.attaque || 0.003;
    g.gain.setValueAtTime(0.0001, t);
    if (o.monte) {
      // Monte du début à la fin (pour la charge)
      g.gain.linearRampToValueAtTime(v * 0.25, t + 0.3);
      g.gain.exponentialRampToValueAtTime(v, t + dur * 0.95);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
    } else {
      g.gain.exponentialRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }
    src.connect(fl); fl.connect(g); g.connect(this.bus);
    if (o.echo) g.connect(this.echo);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.05);
    this.sources.push(src);
  };

  Scene.prototype.grosseCaisse = function (t, vol) {
    this.note(t, 160, 0.38, { versF: 42, glisse: 0.14, vol: vol || 0.5, relache: 0.3 });
  };
  Scene.prototype.caisseClaire = function (t, vol) {
    this.bruit(t, 0.15, { type: 'highpass', f0: 1600, vol: vol || 0.16 });
    this.note(t, 190, 0.08, { vol: (vol || 0.16) * 0.6 });
  };
  // « Pock » d'une balle de tennis frappée
  Scene.prototype.pock = function (t, vol) {
    vol = vol || 0.3;
    this.note(t, 1150, 0.07, { versF: 680, glisse: 0.04, vol: vol, relache: 0.06 });
    this.note(t, 2350, 0.03, { vol: vol * 0.35 });
    this.bruit(t, 0.035, { type: 'bandpass', f0: 3200, q: 1.5, vol: vol * 0.7 });
  };

  /* ---------- Les deux morceaux ---------- */
  function planifierCharge(s, t0, duree) {
    var c = s.c;
    // Grondement qui monte, avec un tremolo calé sur le tremblement
    var osc = c.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(70, t0);
    osc.frequency.exponentialRampToValueAtTime(240, t0 + duree);
    var fl = c.createBiquadFilter(); fl.type = 'lowpass';
    fl.frequency.setValueAtTime(260, t0);
    fl.frequency.exponentialRampToValueAtTime(2200, t0 + duree);
    var trem = c.createGain(); trem.gain.value = 0.7;
    var lfo = c.createOscillator(); lfo.frequency.setValueAtTime(8, t0);
    lfo.frequency.linearRampToValueAtTime(16, t0 + duree);
    var prof = c.createGain(); prof.gain.value = 0.3;
    lfo.connect(prof); prof.connect(trem.gain);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.05, t0 + 0.35);
    g.gain.exponentialRampToValueAtTime(0.18, t0 + duree);
    osc.connect(fl); fl.connect(trem); trem.connect(g); g.connect(s.bus);
    osc.start(t0); lfo.start(t0);
    osc.stop(t0 + duree + 0.3); lfo.stop(t0 + duree + 0.3);
    s.sources.push(osc, lfo);
    // Souffle et sifflement qui montent
    s.bruit(t0, duree, { type: 'bandpass', f0: 350, f1: 3200, q: 2, vol: 0.09, monte: true });
    s.note(t0, 500, duree, { versF: 1700, vol: 0.025, attaque: duree * 0.6, relache: 0.05 });
  }

  // Do-ré-mi… (Hz)
  var NOTES = {
    A2: 110.0, F2: 87.31, C3: 130.81, G2: 98.0,
    F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, Cs5: 554.37, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
    A5: 880.0, C6: 1046.5, Cs6: 1108.73, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760.0, C7: 2093.0, E7: 2637.02
  };

  function planifierAnimation(s, t0, nbLettres) {
    var N = NOTES;
    var temps = 60 / 132;            // un temps à 132 battements par minute
    var mesure = temps * 4;
    var accords = [                  // basse, arpège (la m, fa, do, sol, puis la majeur triomphal)
      [N.A2, [N.A4, N.C5, N.E5, N.A5]],
      [N.F2, [N.F4, N.A4, N.C5, N.F5]],
      [N.C3, [N.C5, N.E5, N.G5, N.C6]],
      [N.G2, [N.G4, N.B4, N.D5, N.G5]],
      [N.A2, [N.A4, N.Cs5, N.E5, N.A5]]
    ];
    var motif = [0, 1, 2, 3, 2, 1, 2, 3];

    accords.forEach(function (acc, m) {
      var tm = t0 + m * mesure;
      var final = m === accords.length - 1;
      // Nappe
      [acc[1][0], acc[1][1], acc[1][2]].forEach(function (f) {
        s.note(tm, f / 2, final ? 2.6 : mesure, { type: 'sawtooth', vol: 0.022, attaque: 0.25, relache: 0.4, filtre: 1300 });
      });
      for (var b = 0; b < 4; b++) {
        var tb = tm + b * temps;
        if (final && b > 0) break;
        // Basse
        s.note(tb, acc[0], final ? 2.4 : temps * 0.9, { type: 'triangle', vol: 0.24, relache: final ? 1.5 : 0.12, filtre: 900 });
        // Batterie : de plus en plus présente
        if (b % 2 === 0 || m >= 2) s.grosseCaisse(tb, m === 0 ? 0.32 : 0.42);
        if (m >= 1 && m <= 3 && b % 2 === 1) s.caisseClaire(tb, 0.13);
      }
      // Arpège en croches
      var nbCroches = final ? 4 : 8;
      for (var k = 0; k < nbCroches; k++) {
        s.note(tm + k * temps / 2, acc[1][motif[k]], temps / 2 * 0.9, { type: 'square', vol: 0.04, relache: 0.08, filtre: 2600, echo: m >= 3 });
      }
    });

    // Impact d'ouverture
    s.grosseCaisse(t0, 0.45);
    s.bruit(t0, 0.9, { type: 'lowpass', f0: 6000, f1: 200, vol: 0.18 });

    // Un « pock » de balle à chaque photo
    [0, 0.68, 1.36, 2.04].forEach(function (d) {
      s.pock(t0 + d + 0.02, 0.28);
      s.bruit(t0 + d, 0.25, { type: 'highpass', f0: 3000, f1: 800, vol: 0.07 });
    });

    // Une note qui monte pour chaque lettre du nom
    var gamme = [N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
    for (var i = 0; i < Math.min(nbLettres || 7, 10); i++) {
      s.note(t0 + 0.15 + i * 0.07, gamme[i % gamme.length], 0.12, { type: 'triangle', vol: 0.07, echo: true });
    }

    // Apparition de la silhouette : envolée magique
    s.note(t0 + 2.7, 400, 0.7, { versF: 1600, vol: 0.06, attaque: 0.3, relache: 0.3, echo: true });
    [N.E6, N.A6, N.C7, N.E7, N.A6].forEach(function (f, j) {
      s.note(t0 + 2.95 + j * 0.11, f, 0.35, { vol: 0.045, echo: true });
    });

    // La silhouette rétrécit vers la photo : souffle qui descend
    s.bruit(t0 + 5.2, 1.15, { type: 'bandpass', f0: 3500, f1: 380, q: 1.2, vol: 0.13, attaque: 0.7 });

    // Elle se pose : « ding » cristallin
    [N.E6, N.A6, N.E7].forEach(function (f, j) {
      s.note(t0 + 6.3, f, 1.4, { vol: [0.09, 0.06, 0.035][j], relache: 1.2, echo: true });
    });
    s.grosseCaisse(t0 + 6.3, 0.3);

    // Puissance affichée : petit jingle de niveau gagné
    [N.A5, N.Cs6, N.E6, N.A6].forEach(function (f, j) {
      s.note(t0 + 7.4 + j * 0.07, f, j === 3 ? 0.5 : 0.09, { type: 'square', vol: 0.05, relache: j === 3 ? 0.35 : 0.05, filtre: 4200, echo: true });
    });
  }

  // Ouverture du booster (t0 = moment où le paquet se déchire)
  function planifierBooster(s, t0, rang) {
    var N = NOTES;
    s.bus.gain.setValueAtTime(1.9, t0);   // un peu plus fort que le reste
    // Déchirure : petits craquements puis « pop »
    for (var i = 0; i < 9; i++) {
      s.bruit(t0 + i * 0.035, 0.05, { type: 'bandpass', f0: 2200 + Math.random() * 3000, q: 3, vol: 0.12 + Math.random() * 0.06 });
    }
    s.bruit(t0 + 0.3, 0.25, { type: 'lowpass', f0: 5000, f1: 300, vol: 0.12 });
    s.grosseCaisse(t0 + 0.32, 0.3);
    // La carte sort du paquet
    s.bruit(t0 + 0.45, 0.9, { type: 'bandpass', f0: 400, f1: 2800, q: 1, vol: 0.09, attaque: 0.5 });
    s.note(t0 + 0.5, 300, 0.9, { versF: 900, vol: 0.04, attaque: 0.4, relache: 0.3, echo: true });
    // Suspense : la carte tremble face cachée
    s.note(t0 + 2.2, 110, 0.85, { type: 'sawtooth', versF: 220, vol: 0.05, attaque: 0.6, relache: 0.1, filtre: 900 });
    s.bruit(t0 + 2.2, 0.85, { type: 'bandpass', f0: 600, f1: 4000, q: 2, vol: 0.06, monte: true });
    // Retournement : souffle + fanfare selon le rang
    var tf = t0 + 3.0;
    s.bruit(tf - 0.05, 0.35, { type: 'bandpass', f0: 4000, f1: 700, q: 1, vol: 0.1 });
    s.grosseCaisse(tf, 0.42);
    var fanfares = {
      bronze: [N.A4, N.Cs5, N.E5],
      argent: [N.A4, N.Cs5, N.E5, N.A5],
      or: [N.A4, N.Cs5, N.E5, N.A5, N.Cs6, N.E6],
      diamant: [N.A4, N.Cs5, N.E5, N.A5, N.Cs6, N.E6, N.A6, N.E7]
    };
    var notes = fanfares[rang] || fanfares.bronze;
    notes.forEach(function (f, j) {
      s.note(tf + 0.05 + j * 0.075, f, 0.16, { type: 'square', vol: 0.045, relache: 0.1, filtre: 4000, echo: true });
    });
    var fin = tf + 0.1 + notes.length * 0.075;
    [N.A4, N.Cs5, N.E5, N.A5].forEach(function (f) {
      s.note(fin, f, 1.8, { type: 'triangle', vol: 0.07, relache: 1.4, echo: true });
    });
    s.note(fin, N.A2, 1.6, { type: 'triangle', vol: 0.2, relache: 1.2, filtre: 900 });
    if (rang === 'or' || rang === 'diamant') {
      [N.E6, N.A6, N.C7, N.E7, N.A6, N.E7].forEach(function (f, j) {
        s.note(fin + 0.15 + j * 0.09, f, 0.4, { vol: 0.035, echo: true });
      });
    }
    if (rang === 'diamant') {
      s.bruit(fin, 2.2, { type: 'highpass', f0: 6000, vol: 0.05, attaque: 0.05 });
      s.note(fin + 0.3, N.E7, 1.5, { vol: 0.03, relache: 1.2, echo: true });
    }
  }

  /* ---------- Lecture ---------- */
  function contexte() {
    if (!AC) return null;
    if (!ctx) {
      try {
        ctx = new AC();
        var comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.ratio.value = 4;
        entree = ctx.createGain();
        entree.gain.value = 0.62;
        entree.connect(comp);
        comp.connect(ctx.destination);
      } catch (e) { ctx = null; }
    }
    return ctx;
  }

  // Sons demandés alors que l'iPhone n'avait pas encore autorisé le son
  var enAttente = [];
  function reprendreEnAttente() {
    var liste = enAttente.splice(0);
    liste.forEach(function (f) { f(); });
  }

  // Le son suit le volume du téléphone, même en mode silencieux (Safari récent)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* rien */ }

  function debloquer() {
    var c = contexte();
    if (!c) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* rien */ }
    if (c.state !== 'running') {
      try {
        var p = c.resume();
        if (p && p.then) p.then(reprendreEnAttente, function () { /* rien */ });
      } catch (e) { /* rien */ }
    }
    try {
      var s = c.createBufferSource();
      s.buffer = c.createBuffer(1, 1, 22050);
      s.connect(c.destination);
      s.start(0);
    } catch (e) { /* rien */ }
  }

  function jouer(planifier, arg) {
    var c = contexte();
    if (!c) return null;
    var s = null;
    var stoppe = false;
    var demande = Date.now();
    // Si le son n'est autorisé qu'après coup (au prochain toucher), il rejoint
    // l'animation là où elle en est, au lieu de repartir du début.
    function lancer() {
      if (stoppe || s || c.state !== 'running') return;
      var retard = (Date.now() - demande) / 1000;
      if (retard > 9.5) return;
      s = new Scene(c, entree);
      s.min = c.currentTime;
      planifier(s, c.currentTime + 0.02 - retard, arg);
    }
    if (c.state === 'running') lancer();
    else {
      enAttente.push(lancer);
      try {
        var p = c.resume();
        if (p && p.then) p.then(reprendreEnAttente, function () { /* toujours bloqué */ });
      } catch (e) { /* rien */ }
    }
    return {
      arreter: function () {
        stoppe = true;
        if (!s) return;
        var now = c.currentTime;
        try {
          s.bus.gain.cancelScheduledValues(now);
          s.bus.gain.setValueAtTime(s.bus.gain.value, now);
          s.bus.gain.linearRampToValueAtTime(0, now + 0.18);
        } catch (e) { /* rien */ }
        s.sources.forEach(function (x) { try { x.stop(now + 0.25); } catch (e) { /* déjà arrêtée */ } });
        setTimeout(function () { try { s.bus.disconnect(); } catch (e) { /* rien */ } }, 500);
      }
    };
  }

  window.TennistarSon = {
    debloquer: debloquer,
    charge: function (duree) { return jouer(planifierCharge, duree || 3); },
    animation: function (nbLettres) { return jouer(planifierAnimation, nbLettres); },
    booster: function (rang) { return jouer(planifierBooster, rang); },
    // pour les tests (rendu hors ligne)
    _Scene: Scene,
    _planifierCharge: planifierCharge,
    _planifierAnimation: planifierAnimation,
    _planifierBooster: planifierBooster
  };
})();
