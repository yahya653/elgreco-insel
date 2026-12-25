/* Stammdaten von El Greco Leonberg. Zeiten, Nummer und Adresse nur hier ändern. */
window.EG = (() => {
  const TEL = '01525 4617382', TEL_LINK = 'tel:+4915254617382';
  const MAPS = 'https://www.google.com/maps/dir/?api=1&destination=El+Greco,+R%C3%B6merstra%C3%9Fe+7-9,+71229+Leonberg';
  const DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const HOURS = [null, [11, 18], [11, 18], [11, 18], [11, 18], [11, 18], [11, 16]]; // Index 0 = Sonntag
  const WEEK = [1, 2, 3, 4, 5, 6, 0];

  // Gesetzliche Feiertage in Baden-Württemberg
  function holiday(d) {
    const y = d.getFullYear(), a = y % 19, b = y / 100 | 0, c = y % 100;
    const h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0;
    const n = h + l - 7 * m + 114, easter = new Date(y, (n / 31 | 0) - 1, n % 31 + 1);
    const off = Math.round((new Date(y, d.getMonth(), d.getDate()) - easter) / 864e5);
    const move = { '-2': 'Karfreitag', 1: 'Ostermontag', 39: 'Christi Himmelfahrt', 50: 'Pfingstmontag', 60: 'Fronleichnam' };
    const fix = { '1.1': 'Neujahr', '6.1': 'Heilige Drei Könige', '1.5': 'Tag der Arbeit', '3.10': 'Tag der Deutschen Einheit', '1.11': 'Allerheiligen', '25.12': '1. Weihnachtstag', '26.12': '2. Weihnachtstag' };
    return move[off] || fix[d.getDate() + '.' + (d.getMonth() + 1)] || null;
  }
  // Uhrzeit immer in Leonberg, egal wo der Gast gerade ist
  const now = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' }));

  function next(from) {
    for (let i = 0; i < 9; i++) {
      const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i), h = HOURS[d.getDay()];
      if (!h || holiday(d) || (i === 0 && from.getHours() >= h[0])) continue;
      return { i, day: DAYS[d.getDay()], at: h[0] };
    }
  }
  function status(d = now()) {
    const h = HOURS[d.getDay()], t = d.getHours() + d.getMinutes() / 60, f = holiday(d);
    if (f && h) return { state: 'holiday', open: false, text: `Heute ist ${f}. Ruf bitte kurz an, ob wir da sind.` };
    if (h && t >= h[0] && t < h[1]) {
      const left = Math.round((h[1] - t) * 60);
      return { state: 'open', open: true, text: left <= 45 ? `Noch ${left} Minuten geöffnet` : `Jetzt geöffnet bis ${h[1]}:00 Uhr` };
    }
    const n = next(d), when = n.i === 0 ? 'heute' : n.i === 1 ? 'morgen' : 'am ' + n.day;
    return { state: 'closed', open: false, text: `Gerade geschlossen, ${when} ab ${n.at}:00 Uhr wieder da` };
  }
  function bind() {
    const s = status();
    document.querySelectorAll('[data-status]').forEach(e => { e.textContent = s.text; e.dataset.status = s.state; });
    document.querySelectorAll('[data-tel]').forEach(e => { e.href = TEL_LINK; });
    document.querySelectorAll('[data-maps]').forEach(e => { e.href = MAPS; e.target = '_blank'; e.rel = 'noopener'; });
  }
  // Lädt Bilder und meldet echten Fortschritt (0 bis 1). Bricht nach 8 s nicht ab, sondern gibt frei.
  function preload(urls, onProgress) {
    let n = 0;
    const one = u => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { onProgress(++n / urls.length); r(); }; i.src = u; });
    return Promise.race([Promise.all([...urls.map(one), document.fonts ? document.fonts.ready : 0]), new Promise(r => setTimeout(r, 8000))]);
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { TEL, TEL_LINK, MAPS, DAYS, HOURS, WEEK, holiday, now, status, bind, preload, calm };
})();
