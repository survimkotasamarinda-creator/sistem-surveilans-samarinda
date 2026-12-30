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
const jumlahMinggu = y => epi(y + '-12-28').w; // 52 atau 53
function ddSkdr() {
  const label = $('#skWkL'); if (!label || !S.SK.k) return;
  if (!$('#skDdW')) {
    label.closest('.ph').insertAdjacentHTML('afterend', '<div class="frow c2" style="margin-bottom:12px"><div class="fld"><label for="skDdY">Tahun epidemiologi</label><select class="sel" id="skDdY"></select></div><div class="fld"><label for="skDdW">Minggu yang direkap</label><select class="sel" id="skDdW"></select></div></div><p class="hint" id="skKet" style="margin-bottom:12px"></p>');
  }
  const kini = curWk(), lapor = mingguLapor(), th = Math.floor(S.SK.k / 100), mg = S.SK.k % 100;
  let tahun = ''; for (let y = 2025; y <= kini.y; y++) tahun += '<option value="' + y + '">' + y + ' (' + jumlahMinggu(y) + ' minggu)</option>';
  $('#skDdY').innerHTML = tahun; $('#skDdY').value = th;
  let w = epi(th + '-01-04'), isi = '';
  for (let i = 1; i <= jumlahMinggu(th) && w.k <= kini.k; i++, w = wkShift(w, 1)) isi += '<option value="' + w.k + '">' + wkLabel(w) + (w.k === lapor.k ? ' — dilaporkan minggu ini' : w.k === kini.k ? ' — berjalan, belum waktunya' : '') + '</option>';
  $('#skDdW').innerHTML = isi; $('#skDdW').value = th * 100 + mg;
  $('#skKet').textContent = 'Sekarang minggu ke-' + kini.w + '. Rekap minggu ke-' + lapor.w + ' tahun ' + lapor.y + ' dilaporkan pada Senin atau Selasa minggu ini.';
}
const _skdr46 = PAGES.skdr;
PAGES.skdr = function () { if (!S.SK.k) S.SK.k = mingguLapor().k; const r = _skdr46.apply(this, arguments); ddSkdr(); return r; };
const _skload46 = skLoad;
skLoad = function () { const r = _skload46.apply(this, arguments); ddSkdr(); return r; };

document.addEventListener('change', e => {
  const id = e.target.id, v = e.target.value;
  if (id === 'inDd') pickDisease(v);
  if (id === 'pdDd') { pd3iTab = v; PF.cf = {}; PF.hal = 1; kepalaPd3i(); isiPd3i(); }
  if (id === 'skDdW' || id === 'skDdY') {
    let k = +v;
    if (id === 'skDdY') { const akhir = +v === mingguLapor().y ? mingguLapor() : epi(v + '-12-28'); k = akhir.y === +v ? akhir.k : curWk().k; }
    skSnapDraft(); S.SK.k = k; skLoad();
  }
});
