/* 통화 후 미리 보기 → 수강생 화면 1시간 체험 (2026-12-14)
   - 미리 보기 화면의 '학원 홈 둘러보기'(?tt=링크 번호)로 들어온 분만 쓸 수 있어요.
   - 수강생 탭에서 문자 받은 번호를 넣으면 서버가 확인하고, 미리 보기를 처음 연 때부터 1시간 안에서만 열려요.
   - 보이는 수업은 예시 수업이에요. 실제 수강생 정보는 보이지 않아요.
   - 체험 중에는 결석 알리기·긴급 전달 같은 버튼을 눌러도 원장님께 실제로 보내지 않아요.
   - 수강생 기기 1대 제한, 내 번호 저장(gjp·gjs·gjmc)에는 아무것도 남기지 않아요. */
(function () {
  var g = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var s = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var r = function (k) { try { localStorage.removeItem(k); } catch (e) {} };
  try {
    var q = new URLSearchParams(location.search), tt = (q.get('tt') || '').replace(/[^0-9a-f]/gi, '');
    if (tt.length >= 8) {
      s('gjtt', tt); s('gjttT', String(Date.now()));
      q.delete('tt'); var qs = q.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + (location.hash || ''));
    }
  } catch (e) {}
  /* 링크 번호는 받은 뒤 넉넉히 하루만 들고 있어요 (실제 1시간 판단은 서버가 해요) */
  if (g('gjtt') && Date.now() - Number(g('gjttT') || 0) > 864e5) { r('gjtt'); r('gjttT'); }

  function on() { return g('gjtd') === '1' && Number(g('gjtdexp') || 0) > Date.now(); }
  window.tdOn = on;
  var API_RE = /script\.google\.com\/macros\/s\//, lastTap = 0;
  document.addEventListener('click', function () { lastTap = Date.now(); }, true);
  function reply(o) { return Promise.resolve(new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } })); }
  var oF = window.fetch.bind(window);
  window.fetch = function (input, init) {
    if (!on()) return oF(input, init);
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (!API_RE.test(url)) return oF(input, init);
    var m = (init && init.method || 'GET').toUpperCase(), a = '', p = '';
    try { var u = new URL(url); a = u.searchParams.get('a') || ''; p = u.searchParams.get('p') || ''; } catch (e) {}
    if (m === 'GET' && !p && /^(notice|sched|today|result|jobs|school|exam|tls|open|vslots)$/.test(a)) return oF(input, init);
    if (m === 'POST') { var bq = {}; try { bq = JSON.parse((init && init.body) || '{}'); } catch (e) {}
      if (bq.a === 'splan') return oF(input, init); /* 학교 평가 계획은 실제로 받아 와요 (읽기만) */
      if (/^(exget|extip|exsync)$/.test(bq.a || '')) return reply({ ok: bq.a !== 'extip', d: '' }); }
    if (m === 'POST' && Date.now() - lastTap < 4000) tst('체험 중이라 원장님께 실제로 보내지 않았어요.');
    return reply({ ok: true, list: [] });
  };
  /* 체험 중에는 문자·전화 버튼도 실제로 열지 않아요 (상담 전화번호 버튼은 그대로) */
  document.addEventListener('click', function (e) {
    if (!on()) return; var a = e.target.closest && e.target.closest('#mine a[href^="sms:"],#mine a[href^="tel:"]');
    if (a) { e.preventDefault(); e.stopPropagation(); tst('체험 중이라 실제로 보내지 않았어요.'); }
  }, true);

  /* 결석 알리기: 체험 중에는 카톡 상담방으로 넘어가지 않고, 화면에만 결석이 기록된 모습으로 보여 줘요 */
  document.addEventListener('click', function (e) {
    if (!on() || !e.target.closest || !e.target.closest('#absGo')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { var c = window._absC, dt = document.getElementById('absDate').value; document.getElementById('absSheet').classList.remove('on');
      if (c) { window.ABS = (window.ABS || []).concat([{ room: c.room, day: c.day, time: c.time, date: dt, ok: false }]); var d = JSON.parse(g('gjtdd') || 'null'); if (d) window.showMine(d.name, d.list); bar(); } } catch (x) {}
    tst('체험 중이라 원장님께 실제로 보내지 않았어요. 수강생은 이렇게 결석이 기록되고 원장님께 바로 전달돼요.');
  }, true);
  function tst(m) { var t = document.getElementById('tdToast'); if (!t) { t = document.createElement('div'); t.id = 'tdToast'; document.body.appendChild(t); } t.textContent = m; t.hidden = false; clearTimeout(tst.k); tst.k = setTimeout(function () { t.hidden = true; }, 2600); }
  var css = '#tdBar{position:sticky;top:0;z-index:50;grid-column:1/-1;background:#2a1810;color:#fff;border-radius:14px;padding:11px 14px;margin:0 0 12px;font-size:13.5px;line-height:1.5}#tdBar b{color:#f9c53a}#tdBar .tm{float:right;font-weight:900;color:#f9c53a;font-size:15px}#tdBar a{display:inline-block;margin-top:6px;color:#2a1810;background:#f9c53a;border-radius:9px;padding:5px 10px;font-weight:800;text-decoration:none;font-size:12.5px}' +
    '#tdHint{background:#fff4dc;border:1.5px solid #e7c46a;color:#5a3d00;border-radius:14px;padding:11px 14px;margin:0 0 12px;font-size:13.5px;line-height:1.55}#tdHint b{display:block;font-size:14.5px;color:#2a1810}' +
    '#tdHomeHint{position:fixed;left:12px;right:12px;bottom:84px;z-index:60;background:#2a1810;color:#fff;border-radius:16px;padding:12px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,.25);font-size:13.5px;line-height:1.45}#tdHomeHint b{color:#f9c53a}#tdHomeHint a{flex:0 0 auto;background:#f9c53a;color:#2a1810;border-radius:10px;padding:9px 11px;font-weight:900;text-decoration:none;font-size:13px}#tdHomeHint button{flex:0 0 auto;background:none;border:0;color:#fff;opacity:.7;font-size:18px;padding:0 2px}' +
    '#tdEnd{position:fixed;inset:0;z-index:2147483000;background:rgba(42,24,16,.97);color:#fff;display:flex;align-items:center;justify-content:center;padding:28px;text-align:center}#tdEnd b{display:block;font-size:21px;margin:8px 0 10px}#tdEnd p{margin:0;line-height:1.6;opacity:.85;font-size:14.5px}#tdEnd a{display:block;margin:16px auto 0;max-width:280px;background:#f9c53a;color:#2a1810;border-radius:12px;padding:13px;font-weight:900;text-decoration:none}#tdEnd a.w{background:none;border:1.5px solid rgba(255,255,255,.5);color:#fff;margin-top:10px}' +
    '#tdToast{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:2147483500;background:rgba(42,24,16,.94);color:#fff;border-radius:12px;padding:11px 16px;font-size:14px;line-height:1.4;max-width:86%;text-align:center}';
  function addCss() { if (document.getElementById('tdCss')) return; var st = document.createElement('style'); st.id = 'tdCss'; st.textContent = css; document.head.appendChild(st); }

  /* 예시 수업 (과정별) */
  function ymd(n) { var d = new Date(Date.now() + 9 * 3600e3); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  var C = {
    '입시': { reg: '입시과정 1:1 대학 합격 코칭반', c: { room: '602호', day: '토일', time: '10:00-13:00', course: '타르트 마스터 클래스' } },
    '카페창업': { reg: '카페창업 과정', c: { room: '601호', day: '월화', time: '10:00-13:00', course: '바리스타 실무' } },
    '취업': { reg: '취업 과정', c: { room: '604호', day: '수목', time: '14:00-17:00', course: '제빵 실무' } },
    '자격증': { reg: '제과제빵기능사 자격증반', c: { room: '605호', day: '월수금', time: '19:00-22:00', course: '제과제빵기능사' } },
    '취미': { reg: '취미 베이킹', c: { room: '602호', day: '토', time: '14:00-17:00', course: '디저트 실무' } }
  };
  function build(n, cs, mc) {
    var reg = [], list = [];
    (cs || []).forEach(function (x) { var o = C[String(x).trim()]; if (!o) return; reg.push(o.reg);
      if (!list.some(function (l) { return l.course === o.c.course; })) list.push(Object.assign({ st: '수강', k: 'a', start: ymd(-9), end: ymd(20 + list.length * 7) }, o.c)); });
    if (!list.length) { reg.push(C['카페창업'].reg); list.push(Object.assign({ st: '수강', k: 'a', start: ymd(-9), end: ymd(20) }, C['카페창업'].c)); }
    return { ok: true, name: n || '체험 수강생', list: list, reg: reg, abs: [], mc: mc || '', hk: { st: '', months: 1, can: false, targets: [] } };
  }
  function render() {
    var d = null; try { d = JSON.parse(g('gjtdd') || 'null'); } catch (e) {}
    if (!d || typeof window.showMine !== 'function') return;
    window.REG = d.reg || []; window.ABS = []; window.MC = d.mc || ''; window.HK = d.hk || null;
    window.showMine(d.name, d.list); bar();
  }
  function left() { return Math.max(0, Number(g('gjtdexp') || 0) - Date.now()); }
  function fmt(ms) { var t = Math.ceil(ms / 1000), m = Math.floor(t / 60), x = t % 60; return m + ':' + (x < 10 ? '0' : '') + x; }
  function bar() {
    addCss(); var mi = document.getElementById('mine'); if (!mi) return;
    var b = document.getElementById('tdBar'); if (b) b.remove();
    mi.insertAdjacentHTML('afterbegin', '<div id="tdBar"><span class="tm" id="tdT">' + fmt(left()) + '</span><b>👀 수강생 화면 체험 중</b><br>우리 학원 수강생이 실제로 쓰는 화면이에요. 수업 내용은 예시이고, 버튼을 눌러도 원장님께 보내지지 않아요.<br><a href="book.html?from=tourstu">방문 상담 예약하기</a></div>');
    var pk = document.getElementById('perk'); if (pk) pk.style.display = 'none';
    clearInterval(bar.k); bar.k = setInterval(function () { var t = document.getElementById('tdT'); if (left() <= 0) { end(); return; } if (t) t.textContent = fmt(left()); }, 1000);
  }
  function stop() { clearInterval(bar.k); try { var d0 = JSON.parse(g('gjtdd') || 'null'); if (d0 && d0.mc && g('gjmcode') === d0.mc) r('gjmcode'); } catch (e) {} if (g('gjtdex') === '1') { r('gjex'); r('gjtdex'); } window.MC = ''; r('gjtd'); r('gjtdexp'); r('gjtdd'); var b = document.getElementById('tdBar'); if (b) b.remove(); }
  function end() {
    stop(); addCss(); try { window.showMine('', []); } catch (e) {}
    if (document.getElementById('tdEnd')) return;
    var o = document.createElement('div'); o.id = 'tdEnd';
    o.innerHTML = '<div>⏰<b>체험 시간이 끝났어요</b><p>수강생이 되면 이 화면을 내 수업으로 계속 쓸 수 있어요.<br>상담은 언제든 가능해요.</p><a href="book.html?from=tourstu">방문 상담 예약하기</a><a class="w" href="#home" id="tdEndH">학원 홈 둘러보기</a></div>';
    document.body.appendChild(o);
    document.getElementById('tdEndH').onclick = function () { o.remove(); };
  }
  window.tdEnd = end;
  /* 수강생 탭 확인하기 → 문자 받은 번호면 체험 시작. 아니면 원래 확인으로 넘어가요 */
  window.tdTry = async function (v, msg) {
    var tt = g('gjtt'); if (!tt || String(v).length !== 11) return false;
    try {
      msg.textContent = '확인하고 있어요…';
      var j = await oF((window.XAPI || '') + '?a=tls&t=' + tt + '&p=' + v).then(function (x) { return x.json(); });
      if (j.ok && j.left > 0) {
        if (g('gjex') === null) s('gjtdex', '1'); var d = build(j.n, j.cs, j.mc); s('gjtd', '1'); s('gjtdexp', String(Date.now() + j.left * 1000)); s('gjtdd', JSON.stringify(d));
        msg.textContent = ''; try { document.getElementById('code').value = ''; } catch (e) {}
        var h = document.getElementById('tdHint'); if (h) h.remove();
        render(); try { window.scrollTo(0, document.getElementById('mine').offsetTop - 10); } catch (e) {}
        return true;
      }
      if (j.why === 'end') { r('gjtt'); r('gjttT'); msg.innerHTML = '미리 보기 시간(1시간)이 끝나서 체험할 수 없어요. <a href="book.html?from=tourstu">방문 상담 예약하기 ›</a>'; return true; }
    } catch (e) {}
    msg.textContent = ''; return false;
  };
  /* 안내: 홈에는 아래쪽 안내, 수강생 탭에는 번호 칸 위 안내 */
  function hints() {
    if (!g('gjtt') || on()) { var a = document.getElementById('tdHomeHint'); if (a) a.remove(); var b0 = document.getElementById('tdHint'); if (b0) b0.remove(); return; }
    addCss(); var hs = location.hash || '#home';
    var hh = document.getElementById('tdHomeHint');
    if (hs === '#student' || sessionStorage.getItem('tdhx') === '1') { if (hh) hh.remove(); }
    else if (!hh) {
      document.body.insertAdjacentHTML('beforeend', '<div id="tdHomeHint"><span style="flex:1"><b>🎓 수강생 화면 체험</b><br>휴대폰 번호를 넣으면 실제 수강생 화면을 볼 수 있어요</span><a href="#student">체험하기</a><button type="button" aria-label="닫기">×</button></div>');
      var x = document.getElementById('tdHomeHint'); x.querySelector('button').onclick = function () { try { sessionStorage.setItem('tdhx', '1'); } catch (e) {} x.remove(); };
      x.querySelector('a').onclick = function () { x.remove(); };
    }
    var f = document.getElementById('codeForm');
    if (f && !document.getElementById('tdHint')) f.insertAdjacentHTML('afterbegin', '<div id="tdHint"><b>🎓 수강생 화면 체험</b>휴대폰 번호를 넣고 확인하기를 누르면, 미리 보기를 처음 연 때부터 1시간 동안 수강생 화면을 체험할 수 있어요.</div>');
  }
  function boot() {
    if (on()) { render(); } else if (g('gjtd') === '1') { stop(); }
    hints();
  }
  addEventListener('hashchange', function () { hints(); if (on() && location.hash === '#student' && !document.getElementById('tdBar')) setTimeout(render, 50); });
  if (document.readyState === 'complete') setTimeout(boot, 300); else addEventListener('load', function () { setTimeout(boot, 300); });
})();
