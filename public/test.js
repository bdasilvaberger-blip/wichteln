/* Testknöpfe für die Vorschau: rufen /api/test auf, zeigen den Stand */
const $ = id => document.getElementById(id);
const api = (path, body) => fetch('/wichteln26/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' } : { cache: 'no-store' }).then(r => r.json().then(d => { if (!r.ok) throw new Error(d.error || r.status); return d; }));
const fmt = ms => { const s = Math.round(ms / 1000), a = Math.abs(s); return (s < 0 ? 'vor ' : 'in ') + (a >= 3600 ? Math.round(a / 3600) + ' h' : a >= 60 ? Math.floor(a / 60) + ' min ' + (a % 60) + ' s' : a + ' s'); };
let last = null;
async function show(){
  try { last = await api('state'); } catch (e) { $('st').textContent = 'Keine Verbindung: ' + e.message; return; }
  const n = Object.keys(last.claims).length;
  $('st').innerHTML = '';
  const add = t => { const d = document.createElement('div'); d.textContent = t; $('st').appendChild(d); };
  add('Angemeldet: ' + n + (n ? ' (' + Object.values(last.claims).join(', ') + ')' : ''));
  add('Anmeldeschluss: ' + fmt(last.deadline - last.now) + (last.open ? ', Anmeldung offen' : ', geschlossen'));
  add('Ausgelost: ' + (last.drawn ? 'ja' : 'noch nicht'));
}
document.querySelectorAll('button[data-a]').forEach(b => b.addEventListener('click', async () => {
  const a = b.dataset.a;
  if (a === 'reset' && !confirm('Alle Testdaten löschen?')) return;
  $('msg').textContent = '…';
  try { const r = await api('test', { action: a, n: Number(b.dataset.n) || undefined, in: b.dataset.in !== undefined ? Number(b.dataset.in) : undefined });
    $('msg').textContent = a === 'seed' ? r.added + ' Testpersonen dazu.' : 'Erledigt.'; }
  catch (e) { $('msg').textContent = e.message === 'Not found.' ? 'Das geht nur in der Vorschau.' : e.message; }
  show();
}));
show(); setInterval(show, 2000);
