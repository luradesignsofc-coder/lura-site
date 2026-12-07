(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eur = (v, d = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* tema claro/escuro */
  const root = document.documentElement, tbtn = $('#themeBtn'), meta = $('meta[name=theme-color]');
  const setTheme = t => {
    root.dataset.theme = t;
    tbtn.textContent = t === 'dark' ? 'Modo claro' : 'Modo escuro';
    meta.content = t === 'dark' ? '#0D0D0C' : '#F3F0E7';
    try { localStorage.setItem('lura-theme', t); } catch (e) {}
  };
  setTheme(root.dataset.theme || 'light');
  tbtn.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  /* topo ganha filete ao rolar */
  const nav = $('.nav');
  const hero = $('#hero');
  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 8);
    nav.classList.toggle('over', !!hero && scrollY < hero.offsetHeight - 68);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* revelação ao rolar + gatilhos por bloco */
  const triggers = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    const fn = triggers.get(e.target); if (fn) { fn(); triggers.delete(e.target); }
    io.unobserve(e.target);
  }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => io.observe(el));
  const when = (el, fn) => { if (!el) return; triggers.set(el, fn); io.observe(el); };

  /* contagem dos números */
  const countUp = (el, to, fmt = v => Math.round(v), ms = 900) => {
    if (reduce) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / ms), k = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * k); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  $$('[data-count]').forEach(el => when(el.closest('.rv'), () => countUp(el, +el.dataset.count)));
  const bal = $('#balance');
  when(bal.closest('.rv'), () => countUp(bal, +bal.dataset.to, v => eur(v) + ' €', 1300));

  /* linhas do diagrama de integração */
  const flow = $('#flow'), svg = $('#flowLines'), hub = $('#hub');
  const drawLines = () => {
    if (!flow || getComputedStyle(svg).display === 'none') return;
    const fb = flow.getBoundingClientRect(), hb = hub.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${fb.width} ${fb.height}`);
    const hx1 = hb.left - fb.left, hx2 = hb.right - fb.left, hy = hb.top - fb.top + hb.height / 2;
    let d = '';
    $$('.node', flow).forEach(n => {
      const b = n.getBoundingClientRect(), y = b.top - fb.top + b.height / 2;
      if (n.dataset.n === 'in') { const x = b.right - fb.left, m = (x + hx1) / 2; d += `<path d="M${x},${y} C${m},${y} ${m},${hy} ${hx1},${hy}"/>`; }
      else { const x = b.left - fb.left, m = (x + hx2) / 2; d += `<path d="M${hx2},${hy} C${m},${hy} ${m},${y} ${x},${y}"/>`; }
    });
    svg.innerHTML = d;
  };
  drawLines(); addEventListener('resize', drawLines); document.fonts?.ready.then(drawLines);

  /* rastreio do pedido avança sozinho */
  const steps = $$('#trkSteps li'), bars = $$('#trkProg span'), st = $('#trkStatus');
  const names = ['Venda', 'Sincronizado', 'Expedido', 'Em trânsito', 'Cobrado', 'Repassado'];
  const setStep = i => {
    steps.forEach((li, k) => { li.classList.toggle('done', k < i); li.classList.toggle('now', k === i); });
    bars.forEach((b, k) => b.classList.toggle('on', k <= i));
    st.textContent = names[i];
  };
  setStep(0);
  when($('#trackWin'), () => {
    if (reduce) { setStep(5); return; }
    let i = 0; const tick = () => { i = (i + 1) % 7; if (i === 6) { setTimeout(() => { setStep(0); i = 0; setTimeout(tick, 1400); }, 2200); return; } setStep(i); setTimeout(tick, 1400); };
    setTimeout(tick, 900);
  });

  /* ranking de entrega */
  when($('#rank'), () => $$('#rank i').forEach(i => i.style.width = i.dataset.w + '%'));

  /* mercados */
  const M = [
    ['Polônia', 'za pobraniem', 'PLN', 'eu'], ['Espanha', 'contra reembolso', 'EUR', 'eu'], ['Portugal', 'pagamento à cobrança', 'EUR', 'eu'],
    ['Romênia', 'ramburs', 'RON', 'eu'], ['Hungria', 'utánvét', 'HUF', 'eu'], ['Bulgária', 'наложен платеж', 'EUR', 'eu'],
    ['Croácia', 'plaćanje pouzećem', 'EUR', 'eu'], ['Grécia', 'αντικαταβολή', 'EUR', 'eu'], ['Alemanha', 'Nachnahme', 'EUR', 'eu'],
    ['Itália', 'contrassegno', 'EUR', 'eu'], ['Eslováquia', 'dobierka', 'EUR', 'eu'], ['República Tcheca', 'dobírka', 'CZK', 'eu'],
    ['Arábia Saudita', 'الدفع عند الاستلام', 'SAR', 'gulf'], ['Emirados Árabes Unidos', 'الدفع عند الاستلام', 'AED', 'gulf'],
    ['Kuwait', 'الدفع عند الاستلام', 'KWD', 'gulf'], ['Catar', 'الدفع عند الاستلام', 'QAR', 'gulf']
  ];
  const mk = $('#mkts');
  mk.innerHTML = M.map(([c, t, cur, r]) => `<div class="mkt" data-r="${r}"><span class="c">${c}</span><span class="cur">${cur}</span><span class="term" ${r === 'gulf' ? 'dir="rtl" style="text-align:left"' : ''}>${t}</span></div>`).join('');
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.mkt').forEach(m => m.classList.toggle('off', b.dataset.f !== 'all' && m.dataset.r !== b.dataset.f));
  }));

  /* calculadora de margem COD (mesma conta do site atual) */
  const inp = id => $('#' + id);
  const calc = () => {
    const P = +inp('cPrice').value, C = +inp('cCost').value, S = +inp('cShip').value, A = +inp('cAds').value, R = +inp('cRate').value / 100;
    $$('.calc input[type=range]').forEach(r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'));
    $('#oPrice').textContent = '€ ' + eur(P); $('#oCost').textContent = '€ ' + eur(C); $('#oShip').textContent = '€ ' + eur(S);
    $('#oAds').textContent = '€ ' + eur(A); $('#oRate').textContent = Math.round(R * 100) + '%';
    const rev = 100 * R * P, cost = 100 * A + 100 * R * (C + S) + 100 * (1 - R) * S, prof = rev - cost;
    const per = prof / 100, slope = P - C;                                 // lucro/pedido = R·(P−C) − S − A
    const be = (S + A) / slope;                                           // taxa de entrega de empate
    const big = $('#rProfit');
    big.textContent = (per < 0 ? '−€ ' : '€ ') + eur(Math.abs(per)); big.classList.toggle('neg', per < 0);
    $('#rSub').textContent = `com ${Math.round(R * 100)}% dos pedidos entregues e pagos`;
    $('#rWarn').innerHTML = be > 0 && be < 1
      ? `Abaixo de <b>${Math.ceil(be * 100)}%</b> de entrega, essa oferta passa a dar prejuízo. Cada ponto de entrega a mais vale <b>€ ${eur(slope / 100)}</b> por pedido.`
      : be >= 1 ? 'Com esses valores, a oferta não fecha a conta nem com 100% de entrega.' : 'Com esses valores, a oferta dá lucro em qualquer taxa de entrega.';
    $('#rRev').textContent = '€ ' + eur(rev); $('#rCostT').textContent = '€ ' + eur(cost);
    $('#rProf100').textContent = (prof < 0 ? '−€ ' : '€ ') + eur(Math.abs(prof));
  };
  $$('.calc input').forEach(i => i.addEventListener('input', calc)); calc();

  /* FAQ: um aberto por vez */
  $$('.faq details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('.faq details').forEach(o => o !== d && (o.open = false)); }));
})();
