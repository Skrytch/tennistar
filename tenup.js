/*
 * Lecture du texte de la page « palmarès » de Ten'Up.
 *
 * Le raccourci iOS copie le texte de la page ; cette fonction en tire
 * le classement et le bilan de la saison en cours (du 1er septembre au 31 août).
 *
 * Première version : elle repose sur des repères généraux (dates jj/mm/aaaa,
 * mots « Victoire » / « Défaite » ou lettres V / D, mot « Classement »).
 * Si un chiffre est faux, le texte reçu est visible dans le mode admin
 * (« Voir le texte reçu ») pour ajuster ce fichier.
 */
(function () {
  var CLASSEMENT_RE = /(?:^|[\s:(«"])(-30|-15|-4\/6|-2\/6|[0-5]\/6|15\/[1-5]|30\/[1-5]|15|30|40|NC|N\.C\.)(?=$|[\s),.;»"])/i;
  var DATE_RE = /(\d{1,2})[\/.](\d{1,2})[\/.](\d{4}|\d{2})/g;
  var VICTOIRE_RE = /\b(victoire|gagn[ée]e?|vainqueur)\b|(?:^|\s)V(?=\s|$)/i;
  var DEFAITE_RE = /\b(d[ée]faite|perdu|perdante?)\b|(?:^|\s)D(?=\s|$)/i;
  var EPREUVE_RE = /(tournoi|\btmc\b|\bopen\b|championnat|\bcoupe\b|troph[ée]e|challenge|circuit|interclubs?|plateau|masters|\btour\b)/i;

  function saison(now) {
    var y = now.getFullYear();
    var debut = now.getMonth() >= 8 ? new Date(y, 8, 1) : new Date(y - 1, 8, 1);
    var fin = new Date(debut.getFullYear() + 1, 7, 31, 23, 59, 59);
    return { debut: debut, fin: fin, nom: debut.getFullYear() + 1 };
  }

  function trouverClassement(texte) {
    var lignes = texte.split('\n');
    var candidats = [];
    for (var i = 0; i < lignes.length && i < 400; i++) {
      var l = lignes[i];
      if (!/classement/i.test(l) || /adversaire/i.test(l)) continue;
      var zone = l + ' ' + (lignes[i + 1] || '');
      var m = zone.replace(/classement/ig, ' ').match(CLASSEMENT_RE);
      if (m) candidats.push({ valeur: m[1].toUpperCase().replace('N.C.', 'NC'), actuel: /actuel|en cours|mensuel/i.test(l) });
    }
    var actuel = candidats.filter(function (c) { return c.actuel; })[0];
    return (actuel || candidats[0] || {}).valeur || null;
  }

  // Accepte aussi le code source HTML de la page : on le ramène à du texte, ligne par ligne.
  function versTexte(brut) {
    brut = String(brut || '');
    var balises = (brut.match(/<\/?[a-z][^>]*>/gi) || []).length;
    if (balises < 20) return brut;
    var t = brut
      .replace(/<(script|style|noscript|svg|head)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|tr|h[1-6]|section|article|header|footer|table|ul|ol|dt|dd)>/gi, '\n')
      .replace(/<\/t[dh]>/gi, ' ')
      .replace(/<[^>]+>/g, ' ');
    if (typeof document !== 'undefined') {
      var zone = document.createElement('textarea');
      zone.innerHTML = t;
      t = zone.value;
    } else {
      t = t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    }
    return t;
  }

  function analyser(texte, now) {
    now = now || new Date();
    var s = saison(now);
    var propre = versTexte(texte)
      .replace(/\r/g, '')
      .replace(/[ \t ]+/g, ' ')
      .replace(/\n\s*\n+/g, '\n');

    var positions = [];
    var m;
    DATE_RE.lastIndex = 0;
    while ((m = DATE_RE.exec(propre))) {
      var an = Number(m[3]);
      if (an < 100) an += 2000;
      var d = new Date(an, Number(m[2]) - 1, Number(m[1]));
      if (isNaN(d) || d.getDate() !== Number(m[1])) continue;
      positions.push({ index: m.index, longueur: m[0].length, date: d });
    }

    var matchs = [];
    var vus = {};
    for (var i = 0; i < positions.length; i++) {
      var p = positions[i];
      if (p.date < s.debut || p.date > now) continue;
      var finBloc = i + 1 < positions.length ? positions[i + 1].index : propre.length;
      var bloc = propre.slice(p.index + p.longueur, Math.min(finBloc, p.index + 500));
      var cle = p.date.toISOString().slice(0, 10) + '|' + bloc.trim().slice(0, 80);
      if (vus[cle]) continue;
      vus[cle] = true;
      var v = VICTOIRE_RE.test(bloc);
      var dft = DEFAITE_RE.test(bloc);
      var resultat = v && !dft ? 'V' : dft && !v ? 'D' : '?';
      var epreuve = null;
      bloc.split('\n').some(function (ligne) {
        var t = ligne.match(EPREUVE_RE);
        if (t) { epreuve = ligne.slice(t.index).trim().toLowerCase().slice(0, 80); return true; }
        return false;
      });
      matchs.push({ date: p.date, resultat: resultat, epreuve: epreuve });
    }

    var victoires = matchs.filter(function (x) { return x.resultat === 'V'; }).length;
    var defaites = matchs.filter(function (x) { return x.resultat === 'D'; }).length;
    var epreuves = {};
    matchs.forEach(function (x) { if (x.epreuve) epreuves[x.epreuve] = true; });
    var nbEpreuves = Object.keys(epreuves).length;

    return {
      saison: s.nom,
      debutSaison: s.debut,
      classement: trouverClassement(propre),
      matchs: matchs.length,
      victoires: victoires,
      defaites: defaites,
      inconnus: matchs.length - victoires - defaites,
      tournois: nbEpreuves > 0 ? nbEpreuves : null,
      datesTrouvees: positions.length
    };
  }

  window.TenupParser = { analyser: analyser, saison: saison };
})();
