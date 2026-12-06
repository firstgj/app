/* 학원 앱 1시간 체험 링크 (2026-12-06)
   - 링크(?d=번호)를 처음 연 기기에서만, 처음 연 순간부터 1시간 동안 쓸 수 있어요.
   - 체험 중에는 모든 정보가 가상 정보이고, 누른 버튼은 실제 시트·문자·알림에 아무것도 남기지 않아요.
   - 이 기기의 원래 저장값과 섞이지 않도록 체험용 저장값을 따로 써요(dm_ 앞글자).
   - 1시간이 지나면 체험 저장값을 모두 지우고 화면을 막아요. 링크는 서버에서 자동으로 삭제돼요. */
(function () {
  var LSP = Storage.prototype, oGet = LSP.getItem, oSet = LSP.setItem, oDel = LSP.removeItem;
  var LS0 = window.localStorage;
  function rd(k) { try { return oGet.call(LS0, k); } catch (e) { return null; } }
  function wr(k, v) { try { oSet.call(LS0, k, v); } catch (e) {} }
  function rm(k) { try { oDel.call(LS0, k); } catch (e) {} }
  var st = null; try { st = JSON.parse(rd('gjdm') || 'null'); } catch (e) {}
  var tok = null; try { tok = new URLSearchParams(location.search).get('d'); } catch (e) {}
  if (tok) {
    tok = String(tok).replace(/[^0-9a-f]/g, '').slice(0, 40);
    var used = []; try { used = JSON.parse(rd('gjdmx') || '[]'); } catch (e) {}
    if (!st || st.t !== tok) st = { t: tok, dv: (st && st.dv) || rd('gjdmdv') || (Date.now().toString(36) + Math.random().toString(36).slice(2, 12)), role: 'visit', used: used.indexOf(tok) > -1 };
    wr('gjdmdv', st.dv);
    wr('gjdm', JSON.stringify(st));
    try { sessionStorage.setItem('gjdms', tok); } catch (e) {}
    try { history.replaceState(null, '', location.pathname + (location.hash || '')); } catch (e) {}
  }
  /* 체험은 링크를 연 그 창에서만 켜져요. 홈 화면 아이콘이나 새 창으로 연 학원 앱은 원래대로 보여요. */
  var ses = null; try { ses = sessionStorage.getItem('gjdms'); } catch (e) {}
  if (!st || !st.t || ses !== st.t) return;
  window.GJDEMO = st;
  var API_RE = /script\.google\.com\/macros\/s\//;

  /* ── 저장값 분리 ── */
  var pre = function (k) { k = String(k); return /^gjdm/.test(k) ? k : 'dm_' + k; };
  LSP.getItem = function (k) { return this === LS0 ? oGet.call(this, pre(k)) : oGet.call(this, k); };
  LSP.setItem = function (k, v) { return this === LS0 ? oSet.call(this, pre(k), v) : oSet.call(this, k, v); };
  LSP.removeItem = function (k) { return this === LS0 ? oDel.call(this, pre(k)) : oDel.call(this, k); };
  function save() { wr('gjdm', JSON.stringify(st)); }
  function clearDemo() { try { var ks = []; for (var i = 0; i < LS0.length; i++) { var k = LS0.key(i); if (k && k.indexOf('dm_') === 0) ks.push(k); } ks.forEach(rm); } catch (e) {} }
  function put(k, v) { wr('dm_' + k, v); }

  /* ── 가상 정보 ── */
  var D = new Date(Date.now() + 9 * 3600e3);
  function ymd(n) { var d = new Date(D); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function md(n) { var s = ymd(n); return (+s.slice(5, 7)) + '/' + (+s.slice(8)); }
  function at(n, hm) { return ymd(n) + ' ' + hm; }
  var FAKE_TOKEN = 'demo' + 'x'.repeat(44);
  var STU = { ok: true, name: '김하늘(체험)', list: [
    { room: 'A강의실', st: '수강', day: '월화', time: '19:00', start: ymd(-20), end: ymd(40), course: '제과제빵기능사 자격증반' },
    { room: 'B강의실', st: '수강', day: '토일', time: '10:00', start: ymd(-6), end: ymd(22), course: '케이크 마스터 클래스' }
  ], reg: ['제과제빵기능사', '케이크 마스터 클래스'], abs: [{ room: 'A강의실', day: '월화', time: '19:00', date: ymd(-7), ok: true }], mc: '', hk: { st: '', months: 1, can: false, targets: [] } };
  var DATA = {
    tq: { ok: true, list: [
      { r: 2, at: at(0, '14:21'), n: '이서윤(가상)', tel: '010-0000-1111', s: '구움과자', t: '14:00-17:00', d: md(3), f: '' },
      { r: 3, at: at(0, '10:05'), n: '박도현(가상)', tel: '010-0000-2222', s: '제빵', t: '19:00-22:00', d: md(5), f: '친구 추천' }
    ] },
    pvq: { ok: true, list: [
      { r: 4, at: at(0, '11:40'), n: '최지우(가상)', tel: '010-0000-3333', v: '내신 준비', w: '학부모' }
    ] },
    hkq: { ok: true, list: [] },
    exlist: { ok: true, list: [
      { r: 2, tel: '010-0000-4444', n: '정우진(가상)', sc: '○○고등학교', g: '2', ex: '2차 정기시험', date: ymd(8), mode: '점수까지', cheer: '', at: at(0, '13:02'),
        done: [ymd(-4), ymd(-3), ymd(-2), ymd(-1), ymd(0)], subs: { '국어': { last: 61, goal: 72 }, '수학': { last: 48, goal: 62 }, '영어': { last: 70, goal: 80 } } },
      { r: 3, tel: '010-0000-5555', n: '한소윤(가상)', sc: '○○중학교', g: '3', ex: '2차 정기시험', date: ymd(12), mode: '실천만', cheer: '이번 주도 잘하고 있어요!', at: at(-1, '21:30'),
        done: [ymd(-2), ymd(-1)], subs: { '수학': { last: 75, goal: 85 } } }
    ] },
    fee: { ok: true, list: [
      { p: '입시', k: '1:1 대학 합격 코칭반', n: '체험용 예시 과정', d: '주2회 · 3시간', w: '6개월', inc: '실습 재료 포함', b: '1,000,000', o: '1,200,000', rec: '추천' },
      { p: '취미', k: '디저트반', n: '구움과자(예시)', d: '주2회 · 3시간', w: '1개월', inc: '실습 재료 포함', b: '300,000', o: '', rec: '' },
      { p: '창업', k: '카페 창업 과정', n: '카페 창업(예시)', d: '하루 7시간', w: '3개월', inc: '실습 재료 포함', b: '2,000,000', o: '2,400,000', rec: '' }
    ] }
  };

  function reply(o) { return Promise.resolve(new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } })); }
  var oFetch = window.fetch.bind(window);
  window.GJDEMO_FETCH = oFetch;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (!API_RE.test(url)) return oFetch(input, init);
    var u; try { u = new URL(url); } catch (e) { return oFetch(input, init); }
    var a = u.searchParams.get('a') || '';
    var method = (init && init.method || 'GET').toUpperCase();
    if (method === 'GET') {
      if (/^(notice|sched|today|result|jobs|school|exam|dm)$/.test(a)) return oFetch(input, init);
      if (!a && u.searchParams.get('p')) return reply(STU);
      return reply({ ok: true });
    }
    var q = {}; try { q = JSON.parse(init.body || '{}'); } catch (e) {}
    if (q.a === 'adm') return reply({ ok: true, t: FAKE_TOKEN });
    if (q.a === 'splan') { var b = Object.assign({}, q, { p: '01020202632', k: '' }); return oFetch(url, { method: 'POST', body: JSON.stringify(b) }); }
    if (q.a === 'exget') return reply({ ok: true, d: '' });
    if (q.a === 'extip') return reply({ ok: false });
    if (q.a === 'reg') return reply({ ok: true, row: 999 });
    if (q.a === 'dmk' || q.a === 'dml') return reply({ ok: false, msg: '체험 화면에서는 체험 링크를 만들 수 없어요.' });
    if (DATA[q.a]) return reply(JSON.parse(JSON.stringify(DATA[q.a])));
    return reply({ ok: true });
  };

  /* ── 화면: 위쪽 체험 바 · 끝난 화면 ── */
  var css = 'html.gjdm body{padding-top:54px!important}' +
    '#gjdmBar{position:fixed;left:0;right:0;top:0;z-index:2147483000;background:#2a1810;color:#fff;font:600 13px/1.3 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;padding:7px 8px calc(7px) 10px;padding-top:calc(7px + env(safe-area-inset-top));display:flex;align-items:center;gap:6px;box-shadow:0 4px 14px rgba(0,0,0,.25)}' +
    '#gjdmBar .t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gjdmBar .t b{color:#f9c53a}' +
    '#gjdmBar button{border:0;border-radius:9px;padding:7px 9px;font:700 12.5px/1 inherit;font-family:inherit;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;white-space:nowrap}#gjdmBar button.on{background:#f9c53a;color:#2a1810}' +
    '#gjdmEnd{position:fixed;inset:0;z-index:2147483600;background:#2a1810;color:#fff;display:flex;align-items:center;justify-content:center;padding:28px;text-align:center;font-family:-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}' +
    '#gjdmEnd b{display:block;font-size:22px;margin:10px 0 12px}#gjdmEnd p{margin:0 0 8px;line-height:1.6;color:rgba(255,255,255,.85);font-size:15px}#gjdmEnd a{display:inline-block;margin-top:14px;background:#f9c53a;color:#2a1810;border-radius:12px;padding:12px 18px;font-weight:800;text-decoration:none}' +
    'html.gjdm [data-dmopen]{display:none!important}' +
    '#gjdmToast{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:2147483500;background:rgba(42,24,16,.94);color:#fff;border-radius:12px;padding:11px 16px;font:600 14px/1.4 -apple-system,"Noto Sans KR",sans-serif;max-width:86%;text-align:center}';
  function addCss() { if (document.getElementById('gjdmCss')) return; var s = document.createElement('style'); s.id = 'gjdmCss'; s.textContent = css; (document.head || document.documentElement).appendChild(s); }
  function toast(m) { var t = document.getElementById('gjdmToast'); if (!t) { t = document.createElement('div'); t.id = 'gjdmToast'; document.body.appendChild(t); } t.textContent = m; t.hidden = false; clearTimeout(toast.k); toast.k = setTimeout(function () { t.hidden = true; }, 2600); }
  window.gjdmToast = toast;
  var ended = false;
  function endScreen(why) {
    if (ended) return; ended = true;
    clearDemo();
    var used = []; try { used = JSON.parse(rd('gjdmx') || '[]'); } catch (e) {}
    if (used.indexOf(st.t) < 0) used.push(st.t); wr('gjdmx', JSON.stringify(used.slice(-20)));
    rm('gjdm'); try { sessionStorage.removeItem('gjdms'); } catch (e) {}
    var msg = why === 'other' ? ['이 링크는 다른 기기에서 이미 사용 중이에요', '체험 링크는 처음 연 기기 한 대에서만 쓸 수 있어요.']
      : why === 'none' ? ['사용할 수 없는 링크예요', '이미 사용이 끝나 삭제됐거나, 잘못된 링크예요.']
      : why === 'net' ? ['체험 링크를 확인하지 못했어요', '인터넷 연결을 확인한 뒤 링크를 다시 열어 주세요.']
      : ['1시간 체험이 끝났어요', '체험해 주셔서 감사해요. 이 링크는 이제 삭제돼서 다시 열 수 없어요.'];
    function draw() {
      addCss();
      var b = document.getElementById('gjdmBar'); if (b) b.remove();
      document.documentElement.classList.remove('gjdm');
      var e = document.createElement('div'); e.id = 'gjdmEnd';
      e.innerHTML = '<div><div style="font-size:44px">' + (why === 'end' ? '⏰' : '🔒') + '</div><b>' + msg[0] + '</b><p>' + msg[1] + '</p><p>학원 앱 도입이 궁금하시면 편하게 연락 주세요.</p><a href="tel:0627142605">📞 062-714-2605</a></div>';
      document.body.appendChild(e);
    }
    if (document.body) draw(); else document.addEventListener('DOMContentLoaded', draw);
  }
  function left() { return st.end ? Math.max(0, st.end - Date.now()) : 0; }
  function setRole(r) {
    ['gjs', 'gjp', 'gjat', 'gjatT', 'gjadm', 'gjcert', 'gjex', 'gjsp', 'gjpv', 'gjstaff', 'gjstaffnm'].forEach(function (k) { rm('dm_' + k); });
    if (r === 'stu') { put('gjp', '01012345678'); put('gjs', '1'); }
    if (r === 'adm') { put('gjat', FAKE_TOKEN); put('gjatT', String(Date.now())); put('gjadm', '1'); put('gjcert', '1'); }
    st.role = r; save();
    try { sessionStorage.removeItem('gjexv'); sessionStorage.removeItem('gjexc'); } catch (e) {}
    var base = /\/(card|card_visit|hk)\.html$/.test(location.pathname) ? location.pathname.replace(/[^/]+$/, '') : location.pathname;
    location.href = base + (r === 'visit' ? '#home' : '#student');
    setTimeout(function () { location.reload(); }, 50);
  }
  function bar() {
    if (ended || document.getElementById('gjdmBar')) return;
    addCss(); document.documentElement.classList.add('gjdm');
    var b = document.createElement('div'); b.id = 'gjdmBar';
    var R = [['visit', '상담자'], ['stu', '수강생'], ['adm', '관리자']];
    b.innerHTML = '<span class="t">🎁 체험 · <b id="gjdmLeft"></b></span>' + R.map(function (x) { return '<button type="button" data-r="' + x[0] + '"' + (st.role === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('');
    b.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; if (x.dataset.r === st.role && !/\/(card|card_visit|hk)\.html$/.test(location.pathname)) { toast('지금 ' + x.textContent + ' 화면이에요.'); return; } setRole(x.dataset.r); });
    document.body.appendChild(b); tick();
    if (!st.hi) { st.hi = 1; save(); toast('1시간 동안 상담자·수강생·관리자 화면을 모두 써 볼 수 있어요. 모든 정보는 가상이에요.'); }
  }
  function tick() {
    var l = left(), el = document.getElementById('gjdmLeft');
    if (st.end && l <= 0) { endScreen('end'); return; }
    if (el) el.textContent = st.end ? '남은 시간 ' + Math.ceil(l / 60000) + '분' : '확인 중…';
  }
  function verify(first) {
    oFetch('https://script.google.com/macros/s/AKfycbyrBA9Xri4Y8Pq6DbDbLxwt8Rs8w3vf2Sr0VZ21zIxoqg5754JKasoVl4ZiAynYQRlagA/exec?a=dm&t=' + st.t + '&dv=' + st.dv, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) { endScreen(j.why || 'none'); return; }
        st.end = Date.now() + j.left * 1000; save();
        if (j.left <= 0) { endScreen('end'); return; }
        var cv = document.getElementById('gjdmWait'); if (cv) cv.remove();
        if (document.body) bar(); tick();
      })
      .catch(function () { if (first) endScreen('net'); });
  }
  /* 첫 확인 전에는 화면을 가려요 */
  var ok0 = st.end && left() > 0;
  function cover() { if (ok0 || document.getElementById('gjdmWait')) return; addCss(); var c = document.createElement('div'); c.id = 'gjdmWait'; c.style.cssText = 'position:fixed;inset:0;z-index:2147483400;background:#f7f1ea;display:flex;align-items:center;justify-content:center;font:700 16px -apple-system,"Noto Sans KR",sans-serif;color:#5a3a1a'; c.textContent = '체험 링크를 확인하고 있어요…'; document.body.appendChild(c); }
  if (st.used) { endScreen('none'); return; }
  document.addEventListener('DOMContentLoaded', function () {
    cover(); if (ok0) bar();
    if (st.role === 'adm' && typeof window.showAdmin === 'function' && /student/.test(location.hash)) { try { var ci = document.getElementById('code'); if (ci) ci.value = ''; window.showAdmin(); } catch (e) {} }
  });
  verify(!ok0);
  setInterval(tick, 15000);
  setInterval(function () { verify(false); }, 5 * 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tick(); verify(false); } });

  /* 문자 보내기 · 관리자 번호 입력 · 알림 받기는 체험에서 막아요 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="sms:"]');
    if (a) { e.preventDefault(); e.stopPropagation(); toast('체험 화면에서는 문자가 실제로 보내지지 않아요. 실제로는 이 버튼을 누르면 문자 앱이 내용이 채워진 채로 열려요.'); return; }
    var n = e.target.closest && e.target.closest('#ntcOn,#pushBtn,[data-push],.pushbtn');
    if (n) { e.preventDefault(); e.stopPropagation(); toast('체험 화면에서는 알림 받기를 켜지 않아요.'); }
  }, true);
})();
