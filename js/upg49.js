/* 4.9 — tetap di menu saat muat ulang, posisi gulir dipertahankan, tata letak Manajemen Formulir, pengingat SKDR */
(function () {
  /* ── 1. Menu aktif disimpan di alamat (#menu) ── */
  const awal = location.hash.slice(1);
  const posisi = {};
  const bacaHash = h => { const [id, arg] = h.split('~'); return { id, arg: arg ? decodeURIComponent(arg) : undefined }; };
  const pulihkan = h => {
    const { id, arg } = bacaHash(h);
    if (!PAGES[id] || id === 'dash' || id === 'pub' || id === 'login') return;
    if (id === 'detail' && !S.kasus.some(k => k.Kode === arg)) return go('ll');
    go(id, arg);
  };

  /* ── 2. Posisi gulir: tidak lompat ke atas setelah edit/hapus/simpan ── */
  let jagaan = null;
  const jaga = y => { if (y > 80) jagaan = { y, sampai: Date.now() + 15000, route: S.route }; };
  const kembalikan = () => {
    const j = jagaan; if (!j) return;
    if (Date.now() > j.sampai || S.route !== j.route) { jagaan = null; return; }
    const maks = document.documentElement.scrollHeight - innerHeight;
    if (scrollY < j.y - 80 && maks >= j.y - 80) window.scrollTo(0, Math.min(j.y, maks));
  };
  ['wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => { jagaan = null; }, { passive: true }));
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act],[data-hapus],[data-isi]'); if (!t) return;
    const a = t.dataset.act || 'hapus';
    if (/^(fbNew|fbEdit|fbDup|back|menu)$/.test(a)) { jagaan = null; return; }
    if (/del|hapus|edit|sv|save|simpan|status|opt|move|add|sel|reset/i.test(a)) jaga(scrollY);
  }, true);

  /* gulir di dalam tabel dan panel yang punya gulir sendiri */
  const dalam = {}, SEL = '.tw, .fb > .card';
  const kunciEl = el => { const pg = el.closest('.page'); return pg && pg.id + ':' + (pg.id === 'pg-admin' ? S.AD.tab : '') + ':' + [...pg.querySelectorAll(SEL)].indexOf(el); };
  document.addEventListener('scroll', e => { const el = e.target; if (el.matches && el.matches(SEL)) { const k = kunciEl(el); if (k) { el.dataset.sk = 1; dalam[k] = [el.scrollLeft, el.scrollTop]; } } }, true);
  const isiUlang = () => document.querySelectorAll('.page.on :is(' + SEL + ')').forEach(el => {
    if (el.dataset.sk) return;
    const p = dalam[kunciEl(el)]; if (!p) { el.dataset.sk = 1; return; }
    el.scrollLeft = p[0]; el.scrollTop = p[1];
    if (Math.abs(el.scrollTop - p[1]) < 2) el.dataset.sk = 1;
  });
  new MutationObserver(() => { isiUlang(); kembalikan(); }).observe($('#content'), { childList: true, subtree: true });

  const _go = go;
  go = function (id, arg) {
    const dari = S.route, y = scrollY;
    if (dari) posisi[dari] = y;
    jagaan = null;
    _go(id, arg);
    if (S.route !== id) return;
    try { history.replaceState(null, '', '#' + id + (id === 'detail' && arg ? '~' + encodeURIComponent(arg) : '')); } catch (e) {}
    const lanjut = id === dari ? y : (dari === 'detail' && id !== 'detail' ? posisi[id] : 0);
    if (lanjut) { window.scrollTo(0, lanjut); jaga(lanjut); }
  };
  const _enter = enterApp;
  enterApp = function () { const h = location.hash.slice(1); const r = _enter.apply(this, arguments); if (h) pulihkan(h); return r; };
  const _end = sessionEnd;
  sessionEnd = function () { SSN.del('fb49'); try { history.replaceState(null, '', location.pathname); } catch (e) {} return _end.apply(this, arguments); };

  /* ── 3. Manajemen Formulir ── */
  const tutup = new WeakSet(); let pilihanLalu = '';
  const _fb = fbRender;
  fbRender = function () {
    const r = _fb.apply(this, arguments), a = $('#fbArea'), F = S.FB;
    if (!F) { SSN.del('fb49'); pilihanLalu = ''; return r; }
    SSN.set('fb49', JSON.stringify(F));
    const fb = a && a.querySelector('.fb'); if (!fb) return r;
    const [jenis, kanvas, prop] = fb.children;
    jenis.classList.add('fb-jenis'); kanvas.classList.add('fb-kanvas'); prop.classList.add('fb-prop');
    const aksi = kanvas.querySelector(':scope > .row'); if (aksi) aksi.classList.add('fb-aksi');
    const kini = F.sel ? F.sel.s + ',' + F.sel.f : '';
    if (F.sel && F.sections[F.sel.s] && F.sections[F.sel.s].fields[F.sel.f]) {
      prop.classList.add('buka'); if (kini !== pilihanLalu) prop.classList.add('masuk');
      prop.querySelector('.ch').insertAdjacentHTML('beforeend', '<button class="btn p sm fb-selesai" data-act="fbSelesai">Selesai</button>');
    }
    pilihanLalu = kini;
    kanvas.querySelectorAll('[data-sec]').forEach(isi => {
      const s = F.sections[+isi.dataset.sec], kartu = isi.parentElement, kepala = kartu.querySelector('.ch');
      kepala.insertAdjacentHTML('afterbegin', '<button class="icb fb-lipat" data-act="fbLipat" data-s="' + isi.dataset.sec + '" aria-label="Buka atau tutup bagian" aria-expanded="' + !tutup.has(s) + '">' + ic('chevron-right', 's') + '</button>');
      kartu.classList.toggle('lipat', tutup.has(s));
    });
    return r;
  };
  ACT.fbLipat = t => { const s = S.FB.sections[+t.dataset.s], k = t.closest('.card'); if (tutup.has(s)) tutup.delete(s); else tutup.add(s); k.classList.toggle('lipat', tutup.has(s)); t.setAttribute('aria-expanded', !tutup.has(s)); };
  ACT.fbSelesai = () => { S.FB.sel = null; fbRender(); };
  /* ketikan di pembuat formulir ikut tersimpan bila halaman dimuat ulang */
  document.addEventListener('input', e => { if (S.FB && e.target.closest('#fbArea')) setTimeout(() => S.FB && SSN.set('fb49', JSON.stringify(S.FB)), 0); });
  const _form = PAGES.form;
  PAGES.form = function () {
    if (!S.FB) { try { S.FB = JSON.parse(SSN.get('fb49') || 'null'); } catch (e) {} }
    return _form.apply(this, arguments);
  };

  /* ── 4. Pengingat laporan SKDR ── */
  let cek = null;
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  async function dataSkdr() {
    const w = mingguLapor(), kunci = S.me.id + ':' + w.k;
    if (!cek || cek.kunci !== kunci || Date.now() - cek.t > 300000) cek = { kunci, t: Date.now(), p: call('skdr.get', { tahun: w.y, minggu: w.w }).then(r => r.data) };
    const c = cek;
    try { return { w, d: await c.p }; } catch (e) { if (cek === c) cek = null; return null; }
  }
  async function pengingat(umumkan) {
    if (!S.me || ['Dinkes', 'Puskesmas', 'RS'].indexOf(S.me.peran) < 0) return;
    const hasil = await dataSkdr(); if (!hasil || !S.me) return;
    const { w, d } = hasil, kel = d.kelengkapan || [], belum = kel.filter(x => x.status === 'Belum').length, dk = isDK();
    if (!dk && !kel.length) return;
    const tgl = (d.batas || '').slice(0, 10), batas = tgl ? HARI[new Date(tgl + 'T00:00:00').getDay()] + ', ' + fD(tgl) + ' pukul 12.00 WITA' : 'Selasa 12.00 WITA';
    const wita = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 16).replace('T', ' ');
    const lewat = d.batas && wita > d.batas, sudah = belum === 0;
    const judul = 'Laporan SKDR minggu ke-' + w.w + ' tahun ' + w.y + (sudah ? ' sudah dilaporkan' : dk ? ': ' + belum + ' dari ' + kel.length + ' unit belum melapor' : ' belum dilaporkan');
    const ket = 'Periode ' + fD(w.s) + ' – ' + fD(w.e) + '. ' + (sudah ? 'Terima kasih.' : (lewat ? 'Batas ' + batas + ' sudah lewat, segera kirim.' : 'Batas kirim ' + batas + '.'));
    ['dash', 'skdr'].forEach(id => {
      const pg = $('#pg-' + id); if (!pg) return;
      let el = pg.querySelector(':scope > .ingat');
      if (!el) { el = document.createElement('div'); el.setAttribute('role', 'status'); pg.prepend(el); }
      const isi = '<div><b>' + esc(judul) + '</b><small>' + esc(ket) + '</small></div>' + (sudah ? '' : '<button class="btn p sm" data-act="skIsi">' + (dk ? 'Lihat rekap' : 'Isi sekarang') + '</button>');
      el.className = 'ingat ' + (sudah ? 'ok' : lewat ? 'al' : 'wn');
      if (el.dataset.isi49 !== isi) { el.dataset.isi49 = isi; el.innerHTML = isi; }
    });
    if (umumkan && !sudah && !SSN.get('ingat' + w.k)) { SSN.set('ingat' + w.k, '1'); toast(judul + '. ' + ket, 'wn', 'Pengingat SKDR', 9000); }
  }
  ACT.skIsi = () => { if (S.SK.loaded) skSnapDraft(); S.SK.k = mingguLapor().k; go('skdr'); };
  const _call = call;
  call = async function (aksi) { const r = await _call.apply(this, arguments); if (aksi === 'skdr.simpan' || aksi === 'skdr.hapus') { cek = null; setTimeout(pengingat, 100); } return r; };
  ['dash', 'skdr'].forEach(id => { const f = PAGES[id]; PAGES[id] = function () { const r = f.apply(this, arguments); setTimeout(() => pengingat(), 0); return r; }; });
  const _enter2 = enterApp;
  enterApp = function () { const r = _enter2.apply(this, arguments); setTimeout(() => pengingat(true), 1200); return r; };

  /* Aplikasi sudah terbuka dari salinan lokal sebelum berkas ini dimuat */
  if (S.view === 'app') { if (awal) pulihkan(awal); else go('dash'); setTimeout(() => pengingat(true), 1200); }
})();
