/* Line list PD3I, hapus kasus, favicon */
const PD3I = [['CMP', 'Campak-Rubella'], ['DIF', 'Observasi Difteri'], ['PRT', 'Pertusis'], ['AFP', 'AFP (Lumpuh Layuh)'], ['TN', 'Tetanus Neonatorum']];
const bisaHapus = () => S.me && (S.me.peran === 'Dinkes' || S.superadmin);
const tombolHapus = kode => '<button class="btn" data-hapus="' + esc(kode) + '" style="color:#c0392b">Hapus</button>';
MENU.splice(MENU.findIndex(m => m[0] === 'll') + 1, 0, ['pd3i', 'Line List PD3I', 'activity', ['Dinkes', 'Puskesmas', 'RS', 'Lab']]); // tepat di bawah Linelist Kasus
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
/* ===== Tampilan Line List PD3I: filter, urut, paging (seperti Linelist Kasus) + ekspor Excel ===== */
const pdBaru = () => ({ q: '', kc: '', kl: '', fk: '', from: '', to: '', sort: -1, dir: 1, pg: 1, cf: {} });
S.PD = pdBaru();
const PD_PER = 25;
const judul2 = (tab) => { const h = KOLOM(tab || pd3iTab).map(c => c.judul.includes('>') ? c.judul.split('>') : ['', c.judul]); return [h.map(x => x[0]), h.map(x => x[1])]; };
/* Baris sesuai filter umum + filter kolom + urutan. Kolom "No" dinomori ulang mengikuti hasil saring. */
function pdList(tab) {
  const P = S.PD, q = P.q.toLowerCase(), cols = KOLOM(tab), iNo = cols.findIndex(c => c.auto === 'no'), isiAll = pd3iIsi || {};
  let l = S.kasus.filter(k => k.Penyakit === tab && (!P.kc || k.Kecamatan === P.kc) && (!P.kl || k.Kelurahan === P.kl) && (!P.fk || k.Faskes === P.fk) &&
    (!P.from || k._d >= P.from) && (!P.to || k._d <= P.to) && (!q || String(k.Nama).toLowerCase().includes(q) || String(k.Kode).toLowerCase().includes(q)))
    .map(k => ({ k, v: cols.map(c => { const v = (isiAll[k.Kode] || {})[c.judul] || (c.auto ? nilaiAuto(k, c.auto, 0) : ''); return v == null ? '' : v; }) }));
  const cf = Object.keys(P.cf).filter(j => P.cf[j]);
  if (cf.length) l = l.filter(r => cf.every(j => String(r.v[j]).toLowerCase().includes(P.cf[j])));
  if (P.sort >= 0) {
    const j = P.sort, d = P.dir;
    l = l.map(r => ({ r, key: tblKey(String(r.v[j])) })).sort((a, b) => {
      const x = a.key, y = b.key; let c = x.n !== y.n ? x.n - y.n : (x.v < y.v ? -1 : x.v > y.v ? 1 : 0);
      return c ? c * d : (a.r.k.Kode < b.r.k.Kode ? -1 : 1);
    }).map(o => o.r);
  } else l.sort((a, b) => a.k.Lapor < b.k.Lapor ? -1 : a.k.Lapor > b.k.Lapor ? 1 : a.k.Kode < b.k.Kode ? -1 : 1); // bawaan: urut tanggal lapor, lama → baru
  if (iNo >= 0) l.forEach((r, i) => { r.v[iNo] = i + 1; });
  return l;
}
function pdHead(tab) {
  const [g, sub] = judul2(tab), cols = KOLOM(tab), n = cols.length; let r1 = '<th rowspan="2">Aksi</th>', r2 = '', i = 0;
  const so = (j, t, extra) => '<th class="so"' + (extra || '') + ' data-act="pdSort" data-j="' + j + '" tabindex="0" aria-sort="none">' + esc(t) + ' <span class="ar"></span></th>';
  const polos = (j, t, extra) => '<th' + (extra || '') + '>' + esc(t) + '</th>';
  while (i < n) {
    if (!g[i]) { r1 += cols[i].auto === 'no' ? polos(i, sub[i], ' rowspan="2"') : so(i, sub[i], ' rowspan="2"'); i++; continue; }
    let j = i + 1; while (j < n && g[j] === g[i]) j++;
    r1 += '<th colspan="' + (j - i) + '" style="text-align:center">' + esc(g[i]) + '</th>';
    for (let x = i; x < j; x++) r2 += so(x, sub[x]);
    i = j;
  }
  const flt = '<th></th>' + cols.map((c, j) => c.auto === 'no' ? '<th></th>' : '<th><input class="fi" data-in="pdcf" data-j="' + j + '" placeholder="Filter" aria-label="Filter ' + esc(c.judul.replace('>', ' – ')) + '" value="' + esc(S.PD.cf[j] || '') + '"></th>').join('');
  return '<tr>' + r1 + '</tr><tr>' + r2 + '</tr><tr class="flt">' + flt + '</tr>';
}
function pdSticky() { const t = $('#pdTbl'); if (!t) return; let top = 0; Array.from(t.tHead.rows).forEach(r => { Array.from(r.cells).forEach(c => { c.style.top = top + 'px'; }); top += r.offsetHeight; }); }
function pdRender() {
  const body = $('#pdBody'); if (!body) return;
  const l = pdList(pd3iTab), P = S.PD, pages = Math.max(1, Math.ceil(l.length / PD_PER)); P.pg = Math.min(P.pg, pages) || 1;
  $$('#pdTbl th.so').forEach(th => { const on = +th.dataset.j === P.sort; th.setAttribute('aria-sort', on ? (P.dir > 0 ? 'ascending' : 'descending') : 'none'); th.querySelector('.ar').textContent = on ? (P.dir > 0 ? '▲' : '▼') : ''; });
  const rows = l.slice((P.pg - 1) * PD_PER, P.pg * PD_PER), nc = KOLOM(pd3iTab).length + 1;
  body.innerHTML = rows.length ? rows.map(r => '<tr><td class="nw"><button class="btn sm" data-isi="' + esc(r.k.Kode) + '">Lengkapi</button> <button class="btn sm" data-act="open" data-k="' + esc(r.k.Kode) + '">Detail</button>' + (bisaHapus() ? ' ' + tombolHapus(r.k.Kode) : '') + '</td>' + r.v.map(v => '<td class="nw">' + esc(v) + '</td>').join('') + '</tr>').join('') :
    '<tr><td colspan="' + nc + '">' + emptyBox(S.kasus.some(k => k.Penyakit === pd3iTab) ? 'Tidak ada kasus yang cocok dengan filter.' : 'Belum ada kasus.') + '</td></tr>';
  $('#pdPager').innerHTML = pagerHtml(l.length, P.pg, PD_PER, 'pdPg');
  pdSticky();
}
PAGES.pd3i = () => {
  const el = $('#pg-pd3i'), P = S.PD, nama = (PD3I.find(p => p[0] === pd3iTab) || [0, pd3iTab])[1];
  el.innerHTML = pageHead('Line List PD3I', 'Line List PD3I — ' + nama, 'Cari, saring, urutkan, dan lengkapi data line list. Ekspor Excel mengikuti saringan yang sedang aktif.', '<button class="btn p" data-pdx="1">' + ic('download', 's') + 'Ekspor Excel (.xlsx)</button>') +
    '<div class="chips mb16">' + PD3I.map(p => '<button class="chip' + (p[0] === pd3iTab ? ' on' : '') + '" data-pd="' + p[0] + '">' + p[1] + ' (' + S.kasus.filter(k => k.Penyakit === p[0]).length + ')</button>').join('') + '</div>' +
    '<div class="card flush"><div style="padding:16px" class="stack"><div class="filters"><div class="search" style="display:block;flex:1;min-width:220px;max-width:340px"><input class="inp" id="pdQ" data-in="pdq" placeholder="Cari nama atau nomor EPID…" aria-label="Cari kasus" style="padding-left:44px;border-radius:9999px" value="' + esc(P.q) + '">' + ic('search') + '</div>' +
    '<select class="sel" data-in="pdf" data-k="kc" aria-label="Kecamatan">' + opts(kecList(), P.kc, 'Semua kecamatan') + '</select><select class="sel" data-in="pdf" data-k="kl" id="pdKl" aria-label="Kelurahan">' + opts(kelList(P.kc), P.kl, 'Semua kelurahan') + '</select>' +
    (isDK() ? '<select class="sel" data-in="pdf" data-k="fk" aria-label="Fasilitas">' + opts(S.M.faskes.filter(f => f.Jenis === 'Puskesmas' || f.Jenis === 'RS').map(f => [f.Kode, f.Nama]), P.fk, 'Semua fasilitas') + '</select>' : '') +
    '<input class="inp" type="date" data-in="pdf" data-k="from" aria-label="Dari tanggal" value="' + esc(P.from) + '" style="width:auto;border-radius:9999px;min-height:40px"><input class="inp" type="date" data-in="pdf" data-k="to" aria-label="Sampai tanggal" value="' + esc(P.to) + '" style="width:auto;border-radius:9999px;min-height:40px"><button class="btn gh sm" data-act="pdClear">Reset filter</button></div></div>' +
    '<div class="tw" style="max-height:70vh"><table class="t" data-noflt id="pdTbl"><thead>' + pdHead(pd3iTab) + '</thead><tbody id="pdBody"></tbody></table></div><div id="pdPager"></div></div>';
  pdRender();
  if (!pd3iIsi) call('pd3i.get', {}).then(r => { pd3iIsi = r.data; if (S.route === 'pd3i') pdRender(); }).catch(e => toast(errMsg(e), 'er'));
};
INP.pdq = debounce(t => { S.PD.q = t.value; S.PD.pg = 1; pdRender(); }, 200);
INP.pdf = t => { const k = t.dataset.k; S.PD[k] = t.value; S.PD.pg = 1; if (k === 'kc') { S.PD.kl = ''; $('#pdKl').innerHTML = opts(kelList(t.value), '', 'Semua kelurahan'); } pdRender(); };
INP.pdcf = debounce(t => { S.PD.cf[t.dataset.j] = t.value.trim().toLowerCase(); S.PD.pg = 1; pdRender(); }, 200);
ACT.pdSort = t => { const j = +t.dataset.j, P = S.PD; if (P.sort === j) { if (P.dir > 0) P.dir = -1; else { P.sort = -1; P.dir = 1; } } else { P.sort = j; P.dir = 1; } P.pg = 1; pdRender(); };
ACT.pdPg = t => { S.PD.pg += +t.dataset.d; pdRender(); };
ACT.pdClear = () => { S.PD = pdBaru(); PAGES.pd3i(); };
_rv.pd3i = () => { if ($('#pdBody')) pdRender(); };
/* Ekspor Excel (.xlsx) sesuai tata letak line list: judul bertingkat (sel digabung), isi mengikuti saringan & urutan layar */
async function pdExcel(btn) {
  const tab = pd3iTab, cols = KOLOM(tab), rows = pdList(tab), nama = (PD3I.find(p => p[0] === tab) || [0, tab])[1];
  if (!rows.length) return toast('Tidak ada baris untuk diekspor pada saringan ini.', 'wn', 'Ekspor Excel');
  if (!pd3iIsi) return toast('Data line list masih dimuat. Coba lagi sebentar.', 'wn', 'Ekspor Excel');
  const lama = btn.innerHTML; btn.disabled = true; btn.textContent = 'Menyiapkan Excel…';
  try {
    await needXlsxStyle();
    const [g, sub] = judul2(tab), NC = cols.length, a0 = new Array(NC).fill(''), a1 = new Array(NC).fill(''), merges = []; let i = 0;
    while (i < NC) {
      if (!g[i]) { a0[i] = sub[i]; merges.push({ s: { r: 0, c: i }, e: { r: 1, c: i } }); i++; continue; }
      let j = i + 1; while (j < NC && g[j] === g[i]) j++;
      a0[i] = g[i]; if (j - i > 1) merges.push({ s: { r: 0, c: i }, e: { r: 0, c: j - 1 } });
      for (let x = i; x < j; x++) a1[x] = sub[x];
      i = j;
    }
    const data = rows.map(r => r.v.map(x => typeof x === 'number' ? x : String(x == null ? '' : x)));
    const ws = XLSX.utils.aoa_to_sheet([a0, a1].concat(data));
    ws['!merges'] = merges; ws['!rows'] = [{ hpt: 24 }, { hpt: 36 }];
    ws['!cols'] = cols.map((c, j) => { let w = Math.max(String(sub[j]).length, String(g[j] || '').length / 2); data.slice(0, 80).forEach(r => { w = Math.max(w, String(r[j]).length); }); return { wch: Math.min(42, Math.max(9, w + 2)) }; });
    ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: 1, c: 0 }, e: { r: 1 + data.length, c: NC - 1 } }) };
    const tipis = { style: 'thin', color: { rgb: '999999' } }, bor = { top: tipis, bottom: tipis, left: tipis, right: tipis };
    const sg = { fill: { patternType: 'solid', fgColor: { rgb: '1F5FBF' } }, font: { bold: true, color: { rgb: 'FFFFFF' } }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true }, border: bor };
    for (let r = 0; r < 2; r++) for (let c = 0; c < NC; c++) { const ref = XLSX.utils.encode_cell({ r, c }); if (!ws[ref]) ws[ref] = { t: 's', v: '' }; ws[ref].s = sg; }
    if (data.length * NC <= 60000) for (let r = 0; r < data.length; r++) for (let c = 0; c < NC; c++) { const ref = XLSX.utils.encode_cell({ r: r + 2, c }); if (!ws[ref]) ws[ref] = { t: 's', v: '' }; ws[ref].s = { border: bor, alignment: { vertical: 'top' } }; }
    const P = S.PD, saring = [P.q && 'cari "' + P.q + '"', P.kc && 'kecamatan ' + P.kc, P.kl && 'kelurahan ' + P.kl, P.fk && 'fasilitas ' + fName(P.fk), P.from && 'dari ' + P.from, P.to && 'sampai ' + P.to].filter(Boolean).concat(Object.keys(P.cf).filter(j => P.cf[j]).map(j => 'kolom "' + String(sub[j]) + '" memuat "' + P.cf[j] + '"'));
    const info = XLSX.utils.aoa_to_sheet([['Line List PD3I — ' + nama], ['Dinas Kesehatan Kota Samarinda'], [], ['Penyakit', nama], ['Jumlah kasus', rows.length], ['Saringan', saring.length ? saring.join('; ') : '(tanpa saringan)'], ['Diunduh', todayS()], ['Diunduh oleh', S.me.nama + ' · ' + (S.me.faskesNama || S.me.peran)]]);
    info['!cols'] = [{ wch: 16 }, { wch: 70 }];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, nama.replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31)); XLSX.utils.book_append_sheet(wb, info, 'Info');
    XLSX.writeFile(wb, 'Linelist_PD3I_' + nama.replace(/[^\w-]+/g, '_') + '_' + todayS() + '.xlsx');
    toast(rows.length + ' kasus diekspor ke Excel.', '', 'Ekspor Excel');
  } catch (e) { toast('Ekspor gagal: ' + errMsg(e), 'er', 'Ekspor Excel'); }
  btn.disabled = false; btn.innerHTML = lama;
}
function formPd3i(kode) {
  if (!pd3iIsi) return toast('Data masih dimuat.', 'wn');
  const k = S.kasus.find(x => x.Kode === kode), lama = pd3iIsi[kode] || {}, d = document.createElement('dialog');
  d.style.cssText = 'width:min(94vw,720px);max-height:88vh;overflow:auto;border-radius:12px;background:var(--card,Canvas);color:inherit';
  d.innerHTML = '<h3>' + esc(kode + ' · ' + k.Nama) + '</h3><div class="frow c2">' + KOLOM(pd3iTab).filter(c => c.auto !== 'no' && c.auto !== 'kode').map(c => {
    const v = lama[c.judul] || '', ph = c.auto ? nilaiAuto(k, c.auto, 0) || '' : '';
    return '<div class="fld"><label>' + esc(c.judul.replace('>', ' – ')) + '</label>' + (c.opsi ? '<select class="sel" data-j="' + esc(c.judul) + '">' + [''].concat(c.opsi).map(o => '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>' : '<input class="inp" data-j="' + esc(c.judul) + '" value="' + esc(v) + '" placeholder="' + esc(ph) + '">') + '</div>';
  }).join('') + '</div><button class="btn p" data-ok="1">Simpan</button> <button class="btn" data-x="1">Batal</button>';
  document.body.appendChild(d); d.showModal(); d.onclose = () => d.remove();
  d.onclick = async e => {
    if (e.target.dataset.x) d.close();
    if (!e.target.dataset.ok) return;
    const data = {}; d.querySelectorAll('[data-j]').forEach(x => { if (x.value.trim()) data[x.dataset.j] = x.value.trim(); });
    e.target.disabled = true;
    try { await call('pd3i.simpan', { kode, data }); pd3iIsi[kode] = data; d.close(); PAGES.pd3i(); toast('Data line list disimpan.'); }
    catch (x) { e.target.disabled = false; toast(errMsg(x), 'er'); }
  };
}
/* Fase tangkap: klik Hapus tidak ikut membuka detail kasus */
document.addEventListener('click', async e => {
  const isi = e.target.closest('[data-isi]'); if (isi) return formPd3i(isi.dataset.isi);
  const tab = e.target.closest('[data-pd]'), eks = e.target.closest('[data-pdx]'), h = e.target.closest('[data-hapus]');
  if (tab) { pd3iTab = tab.dataset.pd; Object.assign(S.PD, { sort: -1, dir: 1, pg: 1, cf: {} }); PAGES.pd3i(); }
  if (eks) return pdExcel(eks);
  if (!h) return;
  e.stopPropagation(); e.preventDefault();
  const kode = h.dataset.hapus;
  if (!confirm('Hapus permanen kasus ' + kode + ' beserta PE, hasil lab, dan baris SKDR-nya?')) return;
  h.disabled = true;
  try {
    await call('kasus.hapus', { kode });
    S.kasus = S.kasus.filter(k => k.Kode !== kode); if (pd3iIsi) delete pd3iIsi[kode]; if (S.route === 'pd3i') PAGES.pd3i(); else h.closest('tr').remove(); toast('Kasus dihapus.');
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
