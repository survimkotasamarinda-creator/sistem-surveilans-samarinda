/* Line list PD3I, hapus kasus, favicon */
const PD3I = [['CMP', 'Campak-Rubella'], ['DIF', 'Observasi Difteri'], ['PRT', 'Pertusis'], ['AFP', 'AFP (Lumpuh Layuh)'], ['TN', 'Tetanus Neonatorum']];
const bisaHapus = () => S.me && (S.me.peran === 'Dinkes' || S.superadmin);
const tombolHapus = kode => '<button class="btn" data-hapus="' + esc(kode) + '" style="color:#c0392b">Hapus</button>';
MENU.push(['pd3i', 'Line List PD3I', 'activity', ['Dinkes', 'Puskesmas', 'RS', 'Lab']]);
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
function barisPd3i() {
  return S.kasus.filter(k => k.Penyakit === pd3iTab).map((k, i) => KOLOM(pd3iTab).map(c => {
    const isi = ((pd3iIsi || {})[k.Kode] || {})[c.judul]; // isian petugas didahulukan
    const v = isi || (c.auto ? nilaiAuto(k, c.auto, i) : '');
    return v == null ? '' : v;
  }).concat([k.Kode]));
}
const judul2 = () => { const h = KOLOM(pd3iTab).map(c => c.judul.includes('>') ? c.judul.split('>') : ['', c.judul]); return [h.map(x => x[0]), h.map(x => x[1])]; };
PAGES.pd3i = async () => {
  const el = $('#pg-pd3i'), [g, sub] = judul2(), rows = barisPd3i(), th = 'style="border:1px solid #8886;padding:4px 8px"';
  let atas = '', i = 0; while (i < g.length) { let j = i + 1; while (g[i] && g[j] === g[i]) j++; atas += '<th ' + th + ' colspan="' + (j - i) + '">' + esc(g[i]) + '</th>'; i = j; }
  el.innerHTML = '<div class="chips">' + PD3I.map(p => '<button class="chip' + (p[0] === pd3iTab ? ' on' : '') + '" data-pd="' + p[0] + '">' + p[1] + ' (' + S.kasus.filter(k => k.Penyakit === p[0]).length + ')</button>').join('') + '</div><div class="card"><button class="btn p" data-pdx="1">Ekspor Excel (CSV)</button><div style="overflow:auto;max-height:70vh"><table style="border-collapse:collapse;white-space:nowrap"><thead><tr><th ' + th + '>Aksi</th>' + atas + '</tr><tr><th ' + th + '></th>' + sub.map(x => '<th ' + th + '>' + esc(x) + '</th>').join('') + '</tr></thead><tbody>' +
    (rows.length ? rows.map(r => { const kode = r[r.length - 1]; return '<tr><td ' + th + '><button class="btn" data-isi="' + esc(kode) + '">Lengkapi</button> ' + (bisaHapus() ? tombolHapus(kode) : '') + '</td>' + r.slice(0, -1).map(v => '<td ' + th + '>' + esc(v) + '</td>').join('') + '</tr>'; }).join('') : '<tr><td colspan="9">Belum ada kasus.</td></tr>') + '</tbody></table></div></div>';
  if (!pd3iIsi) try { pd3iIsi = (await call('pd3i.get', {})).data; PAGES.pd3i(); } catch (e) { toast(errMsg(e), 'er'); }
};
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
  if (tab) { pd3iTab = tab.dataset.pd; PAGES.pd3i(); }
  if (eks) {
    const q = v => { let s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s) || /^\d{15,}$/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [...judul2(), ...barisPd3i().map(r => r.slice(0, -1))].map(r => r.map(q).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = 'Linelist_' + pd3iTab + '.csv'; a.click();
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
