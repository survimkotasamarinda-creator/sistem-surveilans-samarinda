/* Line list PD3I, hapus kasus, favicon */
const PD3I = [['CMP', 'Campak-Rubella'], ['DIF', 'Observasi Difteri'], ['PRT', 'Pertusis'], ['AFP', 'AFP (Lumpuh Layuh)'], ['TN', 'Tetanus Neonatorum']];
const bisaHapus = () => S.me && (S.me.peran === 'Dinkes' || S.superadmin);
const tombolHapus = kode => '<button class="btn" data-hapus="' + esc(kode) + '" style="color:#c0392b">Hapus</button>';
// tepat di bawah Linelist Kasus
MENU.splice(MENU.findIndex(m => m[0] === 'll') + 1, 0, ['pd3i', 'Line List PD3I', 'activity', ['Dinkes', 'Puskesmas', 'RS', 'Lab']]);
/* Format line list mengikuti berkas rekap program. "Grup>Kolom=data" diisi otomatis, lainnya diisi petugas; "~a;b" = pilihan */
const id = 'No=no|Nomor Epidemiologi=kode|Nama=nama|Umur>Thn=umur|Umur>Bln|Jenis Kelamin (L/P)=jk|Alamat (Desa/Kel./RT/RW)=alamat|Kecamatan=kec|Kabupaten / Kota=kab|Provinsi=prov|';
const kontak = (g, t) => t.map(x => g + '>' + x).join('|');
const K4 = ['Kontak Rumah', 'Kontak Sekolah / Tempat Kerja', 'Kontak Tetangga', 'Kontak Bermain'];
const FORMAT = {
  CMP: 'No=no|Nomor EPID=kode|Status KLB|Nomor KLB|Laporan>Sumber Laporan=sumber|Laporan>Tanggal Terima=lapor|Laporan>Tanggal Investigasi|Laporan>Kabupaten=kab|Laporan>Provinsi=prov|Identitas>Nama Kasus=nama|Identitas>Jenis Kelamin=jk|Identitas>Tahun=umur|Identitas>Bulan|Identitas>Alamat=alamat|Identitas>Desa=kel|Identitas>Kecamatan=kec|Identitas>Nama Orangtua / Wali|Klinis>Tgl Mulai Demam=onset|Klinis>Tgl Mulai Rash|Klinis>Batuk|Klinis>Pilek|Klinis>Mata Merah|Klinis>Komplikasi|Klinis>Dirawat di RS|Imunisasi MR>MCV1 (9 bln)|Imunisasi MR>MCV2 (18 bln)|Imunisasi MR>BIAS kelas 1 SD|Imunisasi MR>MR saat kampanye|Imunisasi MR>Tgl Vaksin MR terakhir|Imunisasi MR>Jumlah dosis campak|Serum>Tgl Ambil|Serum>Tgl Kirim|Serum>Tgl Terima|Serum>Kondisi diterima|Serum>Tgl Terima Hasil|Serum>IgM Campak|Serum>IgM Rubella|Urin>Tgl Ambil|Urin>Tgl Kirim|Urin>Hasil|Urin>Genotype|Vit A|Bepergian 1 bulan terakhir|Kondisi Kasus=kondisi|Klasifikasi KLB|Klasifikasi Akhir',
  DIF: id + 'Tgl mulai sakit (Sakit Tenggorok)=onset|' + kontak('Gejala', ['Demam', 'Sakit Tenggorokan / Nyeri menelan', 'Bullneck / Stridor', 'Pseudomembran']) + '|' + kontak('Riwayat Imunisasi', ['DPT (Usia 2,3,4,18 bln)', 'DT (Kelas 1)', 'Td (Kelas 2 dan 5)', 'Jumlah Dosis', 'Tgl Vaksinasi Terakhir', 'Sumber Informasi']) + '|Sumber Laporan=sumber|Tgl Laporan Diterima=lapor|Tgl Pelacakan|' + kontak('Spesimen', ['Tgl Ambil Hidung', 'Tgl Ambil Tenggorok', 'Tgl Kirim Hidung', 'Tgl Kirim Tenggorok', 'Kultur Hidung', 'Kultur Tenggorok', 'Varian C. diphtheriae', 'Toksigenitas']) + '|Hubungan Epidemiologi|Klasifikasi Difteri|' + kontak('Tatalaksana', ['Antibiotik', 'Tgl Antibiotik', 'ADS', 'Tgl ADS', 'Dosis ADS']) + '|Keadaan Akhir=kondisi|' + kontak('Jumlah Kontak', K4) + '|' + kontak('Kontak Diberi Profilaksis', K4) + '|Keterangan Lain',
  PRT: id + 'Tgl mulai sakit (Batuk/Apnea)=onset|' + kontak('Gejala', ['Batuk Rejan', 'Whooping', 'Muntah setelah batuk', 'Apnea dengan/tanpa sianosis']) + '|' + kontak('Riwayat Imunisasi', ['DPT (Usia 2,3,4,18 bln)', 'DPT imunisasi tambahan', 'Jumlah Dosis', 'Tgl Vaksinasi Terakhir', 'Sumber Informasi']) + '|Sumber Laporan=sumber|Tgl Laporan Diterima=lapor|Tgl Pelacakan|' + kontak('Spesimen', ['Tgl Ambil Aspirat', 'Tgl Ambil Swab', 'Tgl Kirim Aspirat', 'Tgl Kirim Swab', 'Kultur Aspirat', 'Kultur Swab']) + '|Hubungan Epidemiologi|Klasifikasi Pertusis|Tatalaksana>Antibiotik|Tatalaksana>Tgl Antibiotik|Keadaan Akhir=kondisi|' + kontak('Jumlah Kontak', K4.concat('Nakes yang merawat')) + '|Keterangan Lain',
  AFP: 'No=no|Nomor EPID=kode|Nama=nama|Jenis Kelamin=jk|Umur>Tahun=umur|Umur>Bulan|Kabupaten/Kota=kab|Provinsi=prov|Tgl Laporan diterima=lapor|Tgl Pelacakan|Tgl Mulai Sakit=onset|Tgl Mulai Lumpuh|' + kontak('Lokasi Kelumpuhan', ['Tungkai Kanan', 'Tungkai Kiri', 'Lengan Kanan', 'Lengan Kiri']) + '|' + kontak('Status Imunisasi', ['OPV', 'IPV', 'PIN / ORI Polio', 'Jumlah Vaksin Polio', 'Tgl Imunisasi Polio Terakhir']) + '|' + kontak('Spesimen', ['Tgl Ambil I', 'Tgl Ambil II', 'Tgl Kirim I', 'Tgl Kirim II', 'Tgl Diterima Lab I', 'Tgl Diterima Lab II', 'Kondisi I', 'Kondisi II', '2 spesimen dalam 14 hari', 'Spesimen Adekuat']) + '|Hasil Lab>Tgl terima hasil|Hasil Lab>Spesimen I|Hasil Lab>Spesimen II|Diagnosis DSA/DSS|Kasus AFP|Klasifikasi Final|Kunjungan Ulang>Tanggal|Kunjungan Ulang>Kasus Ditemukan|Kunjungan Ulang>Paralisis Residual~Ya;Tidak|Diagnosis KU|Catatan KU|Klasifikasi Pokja Ahli',
  TN: id + 'Tgl mulai sakit=onset|Meninggal=kondisi|Pemeriksaan Kehamilan~Dokter;Bidan / Perawat;Dukun;Tidak Periksa;Tidak Jelas|Status Imunisasi Ibu~TT2+;TT1;Tidak Imunisasi;Tidak Jelas|Penolong Persalinan~Dokter;Bidan / Perawat;Dukun;Lain-lain;Tidak Jelas|Perawatan Tali Pusat~Alkohol / Betadine;Ramuan;Lain-lain;Tidak Jelas|Alat Potong Tali Pusat~Gunting;Bambu;Lain-lain;Tidak Jelas|Perawatan Penderita~Rumah Sakit;Tidak di Rumah Sakit;Tidak Jelas'
};
const KOLOM = p => FORMAT[p].split('|').map(s => { const [kiri, opsi] = s.split('~'), [judul, auto] = kiri.split('='); return { judul, auto, opsi: opsi && opsi.split(';') }; });
let pd3iTab = 'CMP', pd3iIsi = null;
function nilaiAuto(k, key, i) {
  const f = S.M.faskes.find(x => x.Kode === k.Faskes), luar = String(k.LuarKota || '') === '1';
  return { no: i + 1, kode: k.Kode, nama: k.Nama, umur: k.Umur, jk: k.JK, alamat: k.Alamat, kel: k.Kelurahan, kec: k.Kecamatan, kab: luar ? k.Daerah : 'Kota Samarinda', prov: luar ? k.Provinsi : 'Kalimantan Timur', onset: k.Onset, lapor: k.Lapor, sumber: f ? f.Nama : k.Faskes, kondisi: k.Kondisi === '-' ? '' : k.Kondisi }[key];
}
const PF = { q: '', kc: '', kl: '', fk: '', pe: '', from: '', to: '', cf: {}, hal: 1 };
function saringPd3i() {
  const q = PF.q.trim().toLowerCase();
  return S.kasus.filter(k => {
    const t = String(k.Onset || k.Lapor || '').slice(0, 10);
    return k.Penyakit === pd3iTab && (!q || (k.Kode + ' ' + k.Nama).toLowerCase().includes(q)) && (!PF.kc || k.Kecamatan === PF.kc) && (!PF.kl || k.Kelurahan === PF.kl) && (!PF.fk || k.Faskes === PF.fk) && (!PF.pe || String(k.PE || 'Belum').startsWith(PF.pe)) && (!PF.from || t >= PF.from) && (!PF.to || t <= PF.to);
  });
}
/* Nilai kolom sesuai format; elemen terakhir = kode kasus */
/* Jawaban Formulir PE: id isian = nama kolom */
function nilaiPe(kode, judul) {
  const pe = ((pd3iIsi || {})[kode] || {})._pe; if (!pe) return '';
  const v = pe[judul.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60)];
  return Array.isArray(v) ? v.join(', ') : v || '';
}
function barisPd3i() {
  const kol = KOLOM(pd3iTab);
  return saringPd3i().map((k, i) => kol.map(c => {
    const v = ((pd3iIsi || {})[k.Kode] || {})[c.judul] || nilaiPe(k.Kode, c.judul) || (c.auto ? nilaiAuto(k, c.auto, i) : '');
    return v == null ? '' : v;
  }).concat([k.Kode])).filter(r => Object.keys(PF.cf).every(j => String(r[j]).toLowerCase().includes(PF.cf[j])));
}
const judul2 = () => { const h = KOLOM(pd3iTab).map(c => c.judul.includes('>') ? c.judul.split('>') : ['', c.judul]); return [h.map(x => x[0]), h.map(x => x[1])]; };
function kepalaPd3i() {
  const [g, sub] = judul2(); let atas = '', i = 0;
  while (i < g.length) { let j = i + 1; while (g[i] && g[j] === g[i]) j++; atas += '<th colspan="' + (j - i) + '">' + esc(g[i]) + '</th>'; i = j; }
  $('#pdHead').innerHTML = '<tr><th>Aksi</th>' + atas + '</tr><tr><th></th>' + sub.map(x => '<th>' + esc(x) + '</th>').join('') + '</tr><tr class="flt"><th></th>' + sub.map((x, j) => '<th><input class="fi" data-cf="' + j + '" placeholder="Filter" aria-label="Filter ' + esc(x) + '"></th>').join('') + '</tr>';
}
function isiPd3i() {
  const rows = barisPd3i(), n = Math.max(1, Math.ceil(rows.length / 25)); PF.hal = Math.min(PF.hal, n);
  $('#pdBody').innerHTML = rows.slice((PF.hal - 1) * 25, PF.hal * 25).map(r => { const kode = r[r.length - 1]; return '<tr class="clk" data-act="open" data-k="' + esc(kode) + '"><td class="nw"><button class="btn sm" data-isi="' + esc(kode) + '">Lengkapi</button> ' + (bisaHapus() ? tombolHapus(kode) : '') + '</td>' + r.slice(0, -1).map(v => '<td class="nw">' + esc(v) + '</td>').join('') + '</tr>'; }).join('') || '<tr><td colspan="12">Tidak ada kasus pada filter ini.</td></tr>';
  $('#pdPager').innerHTML = '<div style="display:flex;gap:8px;align-items:center;padding:12px 16px"><small>' + rows.length + ' kasus · halaman ' + PF.hal + ' / ' + n + '</small><button class="btn sm" data-hal="-1">Sebelumnya</button><button class="btn sm" data-hal="1">Berikutnya</button></div>';
  $$('#pg-pd3i [data-pd]').forEach(b => { const p = b.dataset.pd; b.classList.toggle('on', p === pd3iTab); b.querySelector('b').textContent = S.kasus.filter(k => k.Penyakit === p).length; });
}
PAGES.pd3i = async () => {
  const pg = $('#pg-pd3i');
  if (!pg.dataset.b) {
    pg.dataset.b = 1;
    const sel = (k, label, isi) => '<select class="sel" data-pf="' + k + '" id="pd_' + k + '" aria-label="' + label + '">' + isi + '</select>';
    const tgl = (k, label) => '<input class="inp" type="date" data-pf="' + k + '" aria-label="' + label + '">';
    pg.innerHTML = pageHead('Line List PD3I', 'Line List PD3I', 'Cari, saring, lengkapi, dan laporkan kasus PD3I. Klik baris untuk melihat detail.', '<button class="btn" data-pdx="1">' + ic('download', 's') + 'Ekspor Excel</button>') +
      '<div class="chips">' + PD3I.map(p => '<button class="chip" data-pd="' + p[0] + '">' + p[1] + ' (<b>0</b>)</button>').join('') + '</div><div class="card flush"><div style="padding:16px"><div class="filters"><div class="search" style="display:block"><input class="inp" data-pf="q" placeholder="Cari nama atau kode kasus…" aria-label="Cari kasus" style="padding-left:44px;border-radius:9999px">' + ic('search') + '</div>' +
      sel('kc', 'Kecamatan', opts(kecList(), '', 'Semua kecamatan')) + sel('kl', 'Kelurahan', opts(kelList(''), '', 'Semua kelurahan')) + (isDK() ? sel('fk', 'Fasilitas', opts(S.M.faskes.filter(f => f.Jenis === 'Puskesmas' || f.Jenis === 'RS').map(f => [f.Kode, f.Nama]), '', 'Semua fasilitas')) : '') +
      sel('pe', 'Status PE', opts([['Selesai', 'PE Selesai'], ['Proses', 'PE Proses'], ['Belum', 'Belum Ada PE']], '', 'Semua status PE')) + tgl('from', 'Dari tanggal') + tgl('to', 'Sampai tanggal') + '<button class="btn gh sm" data-pdreset="1">Reset filter</button></div></div><div class="tw"><table class="t" data-noflt><thead id="pdHead"></thead><tbody id="pdBody"></tbody></table></div><div id="pdPager"></div></div>';
    pg.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.cf !== undefined) { const v = t.value.trim().toLowerCase(); if (v) PF.cf[t.dataset.cf] = v; else delete PF.cf[t.dataset.cf]; }
      else if (t.dataset.pf) { PF[t.dataset.pf] = t.value; if (t.dataset.pf === 'kc') { PF.kl = ''; $('#pd_kl').innerHTML = opts(kelList(t.value), '', 'Semua kelurahan'); } }
      else return;
      PF.hal = 1; isiPd3i();
    });
    kepalaPd3i();
  }
  isiPd3i();
  /* selalu ambil ulang agar isian PE terbaru tampil */ try { pd3iIsi = (await call('pd3i.get', {})).data; isiPd3i(); } catch (e) { toast(errMsg(e), 'er'); }
};
/* Ekspor .xlsx berformat laporan */
const excelSiap = () => window.ExcelJS ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'; s.onload = ok; s.onerror = () => no(new Error('Pustaka Excel gagal dimuat.')); document.head.appendChild(s); });
async function eksporPd3i() {
  if (!pd3iIsi) throw new Error('Isian line list belum termuat. Coba lagi sebentar.');
  const rows = barisPd3i().map(r => r.slice(0, -1)); if (!rows.length) throw new Error('Tidak ada kasus untuk diekspor.');
  await excelSiap();
  const [g, sub] = judul2(), nama = PD3I.find(p => p[0] === pd3iTab)[1], n = sub.length;
  const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('List Kasus', { views: [{ state: 'frozen', ySplit: 5 }], pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '4:5' } });
  ws.addRow(['LIST KASUS ' + nama.toUpperCase() + ' INDIVIDU']);
  ws.addRow(['Unit: ' + (isDK() ? 'Dinas Kesehatan Kota Samarinda' : S.me.faskesNama || '') + ' · Periode: ' + (PF.from || 'awal') + ' s.d. ' + (PF.to || todayS()) + ' · Dicetak: ' + todayS()]);
  ws.addRow([]);
  ws.addRow(sub.map((x, i) => g[i] || x)); ws.addRow(sub.map((x, i) => g[i] ? x : ''));
  let i = 0; while (i < n) { if (!g[i]) { ws.mergeCells(4, i + 1, 5, i + 1); i++; continue; } let j = i + 1; while (g[j] === g[i]) j++; if (j - i > 1) ws.mergeCells(4, i + 1, 4, j); i = j; }
  rows.forEach(r => ws.addRow(r.map(v => typeof v === 'number' ? v : String(v))));
  ws.getRow(1).font = { bold: true, size: 14 };
  const garis = { style: 'thin' };
  for (let b = 4; b <= ws.rowCount; b++) for (let c = 1; c <= n; c++) {
    const sel = ws.getCell(b, c); sel.border = { top: garis, left: garis, bottom: garis, right: garis }; sel.alignment = { vertical: 'middle', wrapText: true, horizontal: b < 6 ? 'center' : 'left' };
    if (b < 6) { sel.font = { bold: true }; sel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } }; }
  }
  ws.columns.forEach((k, c) => { k.width = c === 0 ? 5 : Math.min(32, Math.max(12, sub[c].length * .8, ...rows.map(r => String(r[c]).length + 2))); });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  a.download = 'LineList_' + nama.replace(/[^A-Za-z]+/g, '_') + '_' + todayS() + '.xlsx'; a.click();
}
function formPd3i(kode) {
  if (!pd3iIsi) return toast('Data masih dimuat.', 'wn');
  const k = S.kasus.find(x => x.Kode === kode), lama = pd3iIsi[kode] || {}, d = document.createElement('dialog');
  d.style.cssText = 'width:min(94vw,720px);max-height:88vh;overflow:auto;border-radius:12px;background:var(--card,Canvas);color:inherit';
  d.innerHTML = '<h3>' + esc(kode + ' · ' + k.Nama) + '</h3><div class="frow c2">' + KOLOM(pd3iTab).filter(c => c.auto !== 'no' && c.auto !== 'kode').map(c => {
    const v = lama[c.judul] || '', ph = nilaiPe(kode, c.judul) || (c.auto ? nilaiAuto(k, c.auto, 0) || '' : '');
    return '<div class="fld"><label>' + esc(c.judul.replace('>', ' – ')) + '</label>' + (c.opsi ? '<select class="sel" data-j="' + esc(c.judul) + '">' + [''].concat(c.opsi).map(o => '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>' : '<input class="inp" data-j="' + esc(c.judul) + '" value="' + esc(v) + '" placeholder="' + esc(ph) + '">') + '</div>';
  }).join('') + '</div><button class="btn p" data-ok="1">Simpan</button> <button class="btn" data-x="1">Batal</button>';
  document.body.appendChild(d); d.showModal(); d.onclose = () => d.remove();
  d.onclick = async e => {
    if (e.target.dataset.x) d.close();
    if (!e.target.dataset.ok) return;
    const data = {}, ubah = {}, pe = (pd3iIsi[kode] || {})._pe; d.querySelectorAll('[data-j]').forEach(x => { const v = x.value.trim(), j = x.dataset.j; if (v) data[j] = v; if (v !== String(lama[j] || '')) ubah[j] = v; });
    e.target.disabled = true;
    try { const r = await call('pd3i.simpan', { kode, data, ubah }); pd3iIsi[kode] = Object.assign({ _pe: pe }, r.data || data); d.close(); PAGES.pd3i(); toast('Data line list disimpan.'); }
    catch (x) { e.target.disabled = false; toast(errMsg(x), 'er'); }
  };
}
/* Fase tangkap: klik Hapus tidak ikut membuka detail kasus */
document.addEventListener('click', async e => {
  const isi = e.target.closest('[data-isi]'); if (isi) { e.stopPropagation(); e.preventDefault(); return formPd3i(isi.dataset.isi); }
  const tab = e.target.closest('[data-pd]'), eks = e.target.closest('[data-pdx]'), h = e.target.closest('[data-hapus]');
  if (tab) { pd3iTab = tab.dataset.pd; PF.cf = {}; PF.hal = 1; kepalaPd3i(); isiPd3i(); }
  if (eks) { eks.disabled = true; try { await eksporPd3i(); } catch (x) { toast(x.message, 'er'); } eks.disabled = false; }
  const hal = e.target.closest('[data-hal]'); if (hal) { PF.hal = Math.max(1, PF.hal + +hal.dataset.hal); isiPd3i(); }
  if (e.target.closest('[data-pdreset]')) {
    Object.assign(PF, { q: '', kc: '', kl: '', fk: '', pe: '', from: '', to: '', cf: {}, hal: 1 });
    $$('#pg-pd3i [data-pf], #pg-pd3i [data-cf]').forEach(x => { x.value = ''; }); $('#pd_kl').innerHTML = opts(kelList(''), '', 'Semua kelurahan'); isiPd3i();
  }
  if (!h) return;
  e.stopPropagation(); e.preventDefault();
  const kode = h.dataset.hapus;
  if (!confirm('Hapus permanen kasus ' + kode + ' beserta PE, hasil lab, dan baris SKDR-nya?')) return;
  h.disabled = true;
  try {
    await call('kasus.hapus', { kode });
    S.kasus = S.kasus.filter(k => k.Kode !== kode); h.closest('tr').remove(); toast('Kasus dihapus.');
    S.lastBoot = 0; loadBoot().catch(() => {});
  } catch (x) { h.disabled = false; toast(errMsg(x), 'er'); }
}, true);
/* Tombol hapus pada Linelist Kasus, tanpa mengubah perender lama */
new MutationObserver(() => {
  if (!bisaHapus()) return;
  document.querySelectorAll('#llBody tr[data-k]:not([data-h])').forEach(tr => { tr.dataset.h = 1; tr.insertAdjacentHTML('beforeend', '<td>' + tombolHapus(tr.dataset.k) + '</td>'); });
  const head = document.querySelector('#llBody'), r = head && head.closest('table').querySelector('thead tr');
  if (r && !r.querySelector('[data-hh]')) r.insertAdjacentHTML('beforeend', '<th data-hh="1">Aksi</th>');
}).observe(document.getElementById('pg-ll'), { childList: true, subtree: true });
/* Favicon */
let ikonKini = '';
setInterval(() => {
  const u = S.cfg && S.cfg.favicon; if (!u || u === ikonKini) return; ikonKini = u;
  let l = document.querySelector('link[rel=icon]'); if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l); }
  l.href = u;
}, 1000);
const _nt2 = ntCard;
ntCard = function () {
  return _nt2.apply(this, arguments) + '<div class="card"><div class="ch"><div><h3>Ikon Tab (Favicon)</h3><small>Unggah foto atau logo; otomatis diperkecil menjadi persegi.</small></div></div><input type="file" id="favFile" accept="image/png,image/jpeg,image/webp"></div>';
};
document.addEventListener('change', e => {
  if (e.target.id !== 'favFile' || !e.target.files[0]) return;
  const img = new Image(); img.src = URL.createObjectURL(e.target.files[0]);
  img.onload = async () => {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const s = Math.min(96 / img.width, 96 / img.height), w = img.width * s, hh = img.height * s;
    c.getContext('2d').drawImage(img, (96 - w) / 2, (96 - hh) / 2, w, hh);
    const favicon = c.toDataURL('image/png');
    try { await call('favicon.simpan', { favicon }); S.cfg.favicon = favicon; toast('Ikon tab diperbarui.'); } catch (x) { toast(errMsg(x), 'er'); }
  };
});
