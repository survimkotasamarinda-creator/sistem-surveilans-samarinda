/* 4.6 — pilihan penyakit berupa dropdown, dan SKDR pelaporan mundur (minggu lalu) */
const ddl = (id, label, isi) => '<div class="fld" style="max-width:420px"><label for="' + id + '">' + label + '</label><select class="sel" id="' + id + '" style="width:100%">' + isi + '</select></div>';

/* Input Kasus & Formulir PE */
const _input46 = PAGES.input;
PAGES.input = function () {
  const r = _input46.apply(this, arguments), chips = $('#inChips');
  if (chips) {
    chips.hidden = true; chips.style.display = 'none';
    if (!$('#inDd')) chips.insertAdjacentHTML('beforebegin', ddl('inDd', 'Pilih penyakit', ''));
    $('#inDd').innerHTML = S.M.penyakit.filter(p => p.Aktif === '1').map(p => '<option value="' + esc(p.Kode) + '">' + esc(p.Nama) + '</option>').join('');
    $('#inDd').value = S.IN.p || '';
  }
  return r;
};
const _pick46 = pickDisease;
pickDisease = function (p) { const r = _pick46.apply(this, arguments); if ($('#inDd')) $('#inDd').value = p || ''; return r; };

/* Line List PD3I */
function ddPd3i() {
  const chips = document.querySelector('#pg-pd3i .chips'); if (!chips) return;
  chips.style.display = 'none';
  if (!$('#pdDd')) chips.insertAdjacentHTML('beforebegin', ddl('pdDd', 'Penyakit PD3I', ''));
  $('#pdDd').innerHTML = PD3I.map(p => '<option value="' + p[0] + '">' + p[1] + ' (' + S.kasus.filter(k => k.Penyakit === p[0]).length + ' kasus)</option>').join('');
  $('#pdDd').value = pd3iTab;
}
const _pd46 = PAGES.pd3i;
PAGES.pd3i = function () { const r = _pd46.apply(this, arguments); ddPd3i(); return r; };

/* Rekap SKDR: minggu yang direkap = minggu sebelum minggu berjalan */
const mingguLapor = () => wkShift(curWk(), -1);
function ketSkdr() {
  const label = $('#skWkL'); if (!label) return;
  if (!$('#skKet')) label.closest('.ph').insertAdjacentHTML('afterend', '<p class="hint" id="skKet" style="margin-bottom:12px"></p>');
  const kini = curWk(), lapor = mingguLapor();
  $('#skKet').textContent = 'Sekarang minggu ke-' + kini.w + '. Rekap minggu ke-' + lapor.w + ' tahun ' + lapor.y + ' dilaporkan pada Senin atau Selasa minggu ini.';
}
const _skdr46 = PAGES.skdr;
PAGES.skdr = function () { if (!S.SK.k) S.SK.k = mingguLapor().k; const r = _skdr46.apply(this, arguments); ketSkdr(); return r; };

document.addEventListener('change', e => {
  const id = e.target.id, v = e.target.value;
  if (id === 'inDd') pickDisease(v);
  if (id === 'pdDd') { pd3iTab = v; PF.cf = {}; PF.hal = 1; kepalaPd3i(); isiPd3i(); }
});
