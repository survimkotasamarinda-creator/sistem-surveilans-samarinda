/* 5.0 — formulir bercabang: pertanyaan atau bagian tampil sesuai jawaban sebelumnya.
   Disimpan di definisi formulir: isian.syarat / bagian.syarat = { id: idPertanyaanAcuan, nilai: [jawaban] } */
(function () {
  const aktif = y => y && y.id && y.nilai && y.nilai.length;

  /* ── Pengisian ── */
  formHtml = function (def, ans, pre) {
    ans = ans || {}; pre = pre || 'ff_';
    const bag = def.sections || [];
    const skema = { b: bag.map(s => ({ s: s.syarat || null, f: s.fields.map(f => [f.id, f.syarat || null]) })) };
    return '<div class="skema" data-skema="' + esc(JSON.stringify(skema)) + '">' + bag.map((s, i) => '<div class="bagian" data-bag="' + i + '">' + (i ? '<hr style="border:0;border-top:1px solid var(--bd);margin:20px 0">' : '') +
      '<div class="stack" style="gap:12px"><h4 class="fw6" style="font-size:15px">' + esc(s.judul) + '</h4><div class="frow c2">' + s.fields.map(f => fieldHtml(f, ans[f.id], pre)).join('') + '</div></div></div>').join('') + '</div>';
  };
  const elIsian = (k, id) => k.querySelector('[data-fw="' + id + '"]');
  const jawaban = (k, id) => {
    const els = [...k.querySelectorAll('[data-f="' + id + '"]')];
    return els.filter(e => (e.type === 'radio' || e.type === 'checkbox') ? e.checked : true).map(e => e.value);
  };
  function terapkan(k) {
    let skema; try { skema = JSON.parse(k.dataset.skema); } catch (e) { return; }
    const tampil = {}; // hanya pertanyaan yang sudah dilewati; acuan tersembunyi dianggap tidak terjawab
    const lolos = y => !aktif(y) || !(y.id in tampil) || (tampil[y.id] && jawaban(k, y.id).some(v => y.nilai.indexOf(v) >= 0));
    skema.b.forEach((b, i) => {
      const wadah = k.querySelector('[data-bag="' + i + '"]'), buka = lolos(b.s);
      if (wadah) wadah.style.display = buka ? '' : 'none';
      b.f.forEach(([id, y]) => {
        const ya = buka && lolos(y), el = elIsian(k, id); tampil[id] = ya;
        if (!el) return;
        if (ya && el.style.display === 'none') el.classList.add('muncul');
        el.style.display = ya ? '' : 'none';
      });
    });
  }
  const terapkanSemua = () => document.querySelectorAll('.skema').forEach(terapkan);
  ['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const k = e.target.closest && e.target.closest('.skema'); if (k) terapkan(k); }));
  new MutationObserver(m => { if (m.some(x => [...x.addedNodes].some(n => n.nodeType === 1 && (n.matches('.skema') || n.querySelector('.skema'))))) terapkanSemua(); }).observe(document.body, { childList: true, subtree: true });

  /* Pertanyaan tersembunyi tidak divalidasi dan jawabannya tidak disimpan */
  const _collect = collectForm;
  collectForm = function (def, root) {
    const k = root && (root.matches && root.matches('.skema') ? root : root.querySelector('.skema'));
    if (!k) return _collect.apply(this, arguments);
    terapkan(k);
    const terlihat = id => { const el = elIsian(k, id); return !el || (el.style.display !== 'none' && el.closest('.bagian').style.display !== 'none'); };
    return _collect.call(this, Object.assign({}, def, { sections: def.sections.map(s => Object.assign({}, s, { fields: s.fields.filter(f => terlihat(f.id)) })) }), root);
  };

  /* ── Pembuat formulir ── */
  const acuanSebelum = (si, fi) => {
    const out = [];
    S.FB.sections.forEach((s, a) => s.fields.forEach((f, b) => { if ((f.tipe === 'pilihan' || f.tipe === 'ganda') && (a < si || (a === si && b < fi))) out.push(f); }));
    return out;
  };
  const sasaran = (si, fi) => fi < 0 ? S.FB.sections[si] : S.FB.sections[si].fields[fi];
  function panel(si, fi) {
    const o = sasaran(si, fi), list = acuanSebelum(si, fi < 0 ? 0 : fi), y = o.syarat, src = y && list.find(f => f.id === y.id), kunci = 'data-si="' + si + '" data-fi="' + fi + '"';
    if (!list.length && !y) return fi < 0 ? '' : '<p class="hint">Untuk membuat pertanyaan bercabang, tambahkan dulu pertanyaan Pilihan Tunggal/Ganda di atas isian ini.</p>';
    return '<div class="syarat stack" style="gap:8px"><label><b>' + (fi < 0 ? 'Tampilkan bagian ini' : 'Tampilkan isian ini') + '</b></label>' +
      '<select class="sel" data-sy="id" ' + kunci + ' aria-label="Pertanyaan acuan"><option value="">Selalu tampil</option>' + list.map(f => '<option value="' + esc(f.id) + '"' + (src === f ? ' selected' : '') + '>Jika jawaban: ' + esc(f.label) + '</option>').join('') + '</select>' +
      (y && y.id && !src ? '<p class="hint" style="color:var(--al-ink)">Pertanyaan acuan sudah dipindah atau dihapus. Pilih ulang; sementara ini isian selalu tampil.</p>' : '') +
      (src ? '<div class="opts">' + (src.opsi || []).map(v => '<label class="opt"><input type="checkbox" data-sy="nilai" ' + kunci + ' value="' + esc(v) + '"' + (y.nilai.indexOf(v) >= 0 ? ' checked' : '') + '>' + esc(v) + '</label>').join('') + '</div>' + (y.nilai.length ? '' : '<p class="hint">Centang minimal satu jawaban.</p>') : '') + '</div>';
  }
  document.addEventListener('change', e => {
    const t = e.target; if (!S.FB || !t.dataset || !t.dataset.sy) return;
    const o = sasaran(+t.dataset.si, +t.dataset.fi);
    if (t.dataset.sy === 'id') { if (t.value) o.syarat = { id: t.value, nilai: [] }; else delete o.syarat; }
    else { const n = o.syarat.nilai.filter(v => v !== t.value); if (t.checked) n.push(t.value); o.syarat.nilai = n; }
    fbRender();
  });
  const _fb = fbRender;
  fbRender = function () {
    const r = _fb.apply(this, arguments), a = $('#fbArea'), F = S.FB; if (!F || !a) return r;
    if (F.sel && F.sections[F.sel.s] && F.sections[F.sel.s].fields[F.sel.f]) {
      const isi = a.querySelector('.fb-prop .stack'); if (isi) isi.insertAdjacentHTML('beforeend', panel(F.sel.s, F.sel.f));
    }
    a.querySelectorAll('.fb-kanvas [data-sec]').forEach(w => {
      const si = +w.dataset.sec, html = panel(si, -1); if (html) w.insertAdjacentHTML('beforebegin', '<div class="syarat-bag">' + html + '</div>');
    });
    const semua = {}; F.sections.forEach(s => s.fields.forEach(f => { semua[f.id] = f; }));
    a.querySelectorAll('.fcard').forEach(c => {
      const f = F.sections[+c.dataset.s].fields[+c.dataset.f];
      if (aktif(f.syarat) && semua[f.syarat.id]) c.children[1].insertAdjacentHTML('beforeend', '<small class="cabang">↳ Tampil jika “' + esc(semua[f.syarat.id].label) + '” = ' + esc(f.syarat.nilai.join(' / ')) + '</small>');
    });
    return r;
  };
  /* Nama opsi diubah: syarat yang memakainya ikut diperbarui */
  const _opsi = INP.fbOpt;
  INP.fbOpt = function (t) {
    const f = S.FB.sections[S.FB.sel.s].fields[S.FB.sel.f], lama = f.opsi[+t.dataset.i], r = _opsi.apply(this, arguments);
    S.FB.sections.forEach(s => [s].concat(s.fields).forEach(o => { if (o.syarat && o.syarat.id === f.id) o.syarat.nilai = o.syarat.nilai.map(v => v === lama ? t.value : v); }));
    return r;
  };
  /* Salin formulir: id baru, syarat ikut disesuaikan */
  const _dup = ACT.fbDup;
  ACT.fbDup = function (t) {
    ACT.fbEdit(t);
    const lama = S.FB.sections.map(s => s.fields.map(f => f.id));
    const r = _dup.apply(this, arguments), peta = {};
    S.FB.sections.forEach((s, i) => s.fields.forEach((f, j) => { peta[lama[i][j]] = f.id; }));
    S.FB.sections.forEach(s => [s].concat(s.fields).forEach(o => { if (o.syarat && peta[o.syarat.id]) o.syarat.id = peta[o.syarat.id]; }));
    fbRender(); return r;
  };
})();
