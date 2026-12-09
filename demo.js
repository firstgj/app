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
  /* 체험 링크 번호는 영문·숫자 16자 이상이에요. 무료 체험 알림 주소의 날짜(d=12/12 등)를 체험 링크로 잘못 읽지 않게 해요 (2026-12-09) */
  if (tok && !/^[0-9a-f]{16,40}$/.test(String(tok).trim())) tok = null;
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
    hkq: { ok: true, list: [
      { r: 5, n: '정하늘(가상)', tel: '010-0000-6101', st: '휴학 확인 중', start: ymd(7), m: 1, back: ymd(38), tg: [{ course: '제과제빵기능사', room: '605호', day: '월화수', time: '10:00-13:00', start: ymd(-20), end: ymd(60) }] },
      { r: 6, n: '오세린(가상)', tel: '010-0000-6102', st: '휴학 중', start: ymd(-10), back: ymd(20), dleft: 20, tg: [{ course: '바리스타 실무', room: '601호', day: '목금', time: '14:00-17:00', start: '', end: '' }] }
    ] },
    hkd: { ok: true, n: 1, need: 0 },
    /* 빈 화면 채우기 (2026-12-09): 도착한 원서 숫자 · 상담 관리 · 강사 급여 · 구인·지원 관리 */
    apl: { ok: true, list: [{ done: '' }, { done: '' }], wait: [] },
    csl: function (q) {
      var todo = [
        { id: 'V-1', at: at(0, '09:12'), n: '한소희(가상)', tel: '010-0000-5101', st: '접수대기', d: '', t: '', src: '네이버', subj: '카페창업', app: [], memoF: '카페 창업 과정 수강료·기간 문의', memoAt: at(0, '09:12') },
        { id: 'V-2', at: at(-1, '20:40'), n: '윤지호(가상)', tel: '010-0000-5102', st: '부재', d: '', t: '', src: '홈페이지', subj: '제과제빵기능사', app: [] },
        { id: 'V-3', at: at(-2, '15:05'), n: '서민아(가상)', tel: '010-0000-5103', st: '재전화요망', d: '', t: '', src: '인스타그램', subj: '입시', app: [{ at: at(-1, '18:20'), st: '재전화요망', d: '', t: '', memo: '퇴근 후 저녁 7시 이후 통화 원함' }] }
      ];
      var soon = [
        { id: 'V-4', at: at(-3, '11:30'), n: '김도윤(가상)', tel: '010-0000-5104', st: '상담예정', d: ymd(0), t: '15:00', src: '전화', subj: '취업', app: [] },
        { id: 'V-5', at: at(-1, '13:10'), n: '박서연(가상)', tel: '010-0000-5105', st: '무료 체험', d: ymd(1), t: '14:00', src: '무료 체험', subj: '', app: [], trial: { room: '602호', time: '14:00-17:00', memo: '구움과자 체험' } },
        { id: 'V-6', at: at(-5, '16:45'), n: '이준호(가상)', tel: '010-0000-5106', st: '등록예정', d: ymd(1), t: '11:00', src: '지인 소개', subj: '카페창업', app: [] }
      ];
      var chk = [
        { id: 'V-7', at: at(-6, '10:00'), n: '최유나(가상)', tel: '010-0000-5107', st: '상담예정', d: ymd(-2), t: '14:00', src: '네이버', subj: '취미', app: [], grp: 1, why: '상담 ' + md(-2) + ' 지남 — 오셨는지 확인 후 결과 입력' },
        { id: 'V-8', at: at(-8, '19:00'), n: '정민재(가상)', tel: '010-0000-5108', st: '상담완료', d: ymd(-5), t: '', src: '홈페이지', subj: '제과제빵기능사', app: [], grp: 4, why: '상담 5일 전 — 자동 문자 끝남, 한 번 더 연락' }
      ];
      var f = q.f || 'todo', s = String(q.s || '').trim(), all = todo.concat(soon, chk);
      var list = s ? all.filter(function (x) { return x.n.indexOf(s) > -1 || x.tel.replace(/\D/g, '').slice(-4) === s; }) : f === 'soon' ? soon : f === 'chk' ? chk : f === 'all' ? all : todo;
      return { ok: true, list: list };
    },
    payl: { ok: true, list: [
      { name: '김수진(가상 강사)', type: '정규직', tel: '010-0000-7101', meal: 200000, fam: 1, pen: 124200, hlt: 97900, emp: 23400, ltc: 12680, total: 2800000 },
      { name: '이현우(가상 강사)', type: '사업소득', tel: '010-0000-7102', meal: 0, fam: 1, total: 1350000 }
    ] },
    jbx: { ok: true, total: 264, jobs: [
      { id: 'J-1', co: '○○베이커리(가상)', cat: '베이커리', type: '정규직', loc: '광주 서구', hours: '07:00-16:00 · 주5일', pay: '월 250만 원', need: 2, dl: ymd(14), mgr: '김점장', mtel: '010-0000-8101', mail: 'bakery@example.com', apps: 2, hires: 0, review: true, open: true, desc: '제빵 보조 · 기능사 자격증 우대' },
      { id: 'J-2', co: '△△카페(가상)', cat: '카페', type: '아르바이트', loc: '광주 남구', hours: '주말 10:00-18:00', pay: '시급 11,000원', need: 1, dl: ymd(7), mgr: '박사장', mtel: '010-0000-8102', mail: 'cafe@example.com', apps: 1, hires: 0, review: false, open: true, desc: '바리스타 · 디저트 판매' }
    ], apps: [
      { id: 'A-1', name: '강하린(가상)', tel: '010-0000-9101', co: '○○베이커리(가상)', at: at(-1, '17:30'), crs: '취업 과정', cert: '제빵기능사', st: '원장 확인 대기', msg: '새벽 근무도 가능합니다.' },
      { id: 'A-2', name: '조은별(가상)', tel: '010-0000-9102', co: '○○베이커리(가상)', at: at(-3, '12:10'), crs: '제빵 실무', cert: '', st: '업체 전달', sentAt: at(-2, '09:00'), msg: '' },
      { id: 'A-3', name: '문가온(가상)', tel: '010-0000-9103', co: '△△카페(가상)', at: at(-4, '20:05'), crs: '바리스타 실무', cert: '바리스타 2급', st: '면접 요청', sentAt: at(-3, '10:00'), resAt: at(-1, '15:00'), msg: '주말 근무 원해요.' }
    ] },
    exlist: { ok: true, list: [
      { r: 2, tel: '010-0000-4444', n: '정우진(가상)', sc: '○○고등학교', g: '2', ex: '2차 정기시험', date: ymd(8), mode: '점수까지', cheer: '', at: at(0, '13:02'),
        done: [ymd(-4), ymd(-3), ymd(-2), ymd(-1), ymd(0)], subs: { '국어': { last: 61, goal: 72 }, '수학': { last: 48, goal: 62 }, '영어': { last: 70, goal: 80 } } },
      { r: 3, tel: '010-0000-5555', n: '한소윤(가상)', sc: '○○중학교', g: '3', ex: '2차 정기시험', date: ymd(12), mode: '실천만', cheer: '이번 주도 잘하고 있어요!', at: at(-1, '21:30'),
        done: [ymd(-2), ymd(-1)], subs: { '수학': { last: 75, goal: 85 } } }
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
    if (q.a === 'fee') return oFetch(url, { method: 'POST', body: JSON.stringify({ a: 'fee', dm: st.t, dv: st.dv }) }); // 수강료는 실제 금액
    if (q.a === 'exget') return reply({ ok: true, d: '' });
    if (q.a === 'extip') return reply({ ok: false });
    if (q.a === 'reg') return reply({ ok: true, row: 999 });
    if (q.a === 'dmk' || q.a === 'dml') return reply({ ok: false, msg: '체험 화면에서는 체험 링크를 만들 수 없어요.' });
    if (typeof DATA[q.a] === 'function') return reply(DATA[q.a](q));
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
    '#gjdmBar .g{background:#f9c53a;color:#2a1810}' +
    'html.gjdm,html.gjdm *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}html.gjdm input,html.gjdm textarea{-webkit-user-select:text!important;user-select:text!important}' +
    '#gjdmWm{position:fixed;inset:0;z-index:2147482990;pointer-events:none;overflow:hidden;opacity:.09}#gjdmWm div{position:absolute;left:-30%;width:160%;transform:rotate(-24deg);white-space:nowrap;font:800 15px/1 -apple-system,"Noto Sans KR",sans-serif;color:#000;letter-spacing:1px}' +
    '@media print{body *{display:none!important}body:after{content:"체험 화면은 인쇄할 수 없어요.";display:block!important;font-size:20px;padding:40px}}' +
    '#gjdmToast{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:2147483500;background:rgba(42,24,16,.94);color:#fff;border-radius:12px;padding:11px 16px;font:600 14px/1.4 -apple-system,"Noto Sans KR",sans-serif;max-width:86%;text-align:center}';
  function addCss() { if (document.getElementById('gjdmCss')) return; var s = document.createElement('style'); s.id = 'gjdmCss'; s.textContent = css; (document.head || document.documentElement).appendChild(s); }
  function toast(m) { var t = document.getElementById('gjdmToast'); if (!t) { t = document.createElement('div'); t.id = 'gjdmToast'; document.body.appendChild(t); } t.textContent = m; t.hidden = false; clearTimeout(toast.k); toast.k = setTimeout(function () { t.hidden = true; }, 2600); }
  window.gjdmToast = toast;
  function wmText() { return (st.m ? st.m + ' · ' : '') + '체험용 · 무단 배포 금지 · ' + new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
  function wmRows(n) { var s = '', w = wmText(); for (var i = 0; i < n; i++) s += '<div style="top:' + (i * 90 - 40) + 'px">' + (w + '　　　').repeat(6) + '</div>'; return s; }
  function watermark() { if (document.getElementById('gjdmWm')) return; var m = document.createElement('div'); m.id = 'gjdmWm'; m.innerHTML = wmRows(14); document.body.appendChild(m); }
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
      : ['체험 시간이 끝났어요', '체험해 주셔서 감사해요. 이 링크는 이제 삭제돼서 다시 열 수 없어요.'];
    function draw() {
      addCss();
      ['gjdmBar', 'gjdmWm', 'gjdmWait'].forEach(function (id) { var x = document.getElementById(id); if (x) x.remove(); });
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
    b.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; if (x.dataset.gjg) { guide(true); return; } if (x.dataset.r === st.role && !/\/(card|card_visit|hk)\.html$/.test(location.pathname)) { toast('지금 ' + x.textContent + ' 화면이에요.'); return; } setRole(x.dataset.r); });
    document.body.appendChild(b); tick();
    watermark();
    if (!st.hi) { st.hi = 1; save(); toast('위쪽 버튼으로 상담자·수강생·관리자 화면을 바꿔 가며 둘러보세요.'); }
  }
  function tick() {
    var l = left(), el = document.getElementById('gjdmLeft');
    if (st.end && l <= 0) { endScreen('end'); return; }
    if (el) el.textContent = st.end ? Math.ceil(l / 60000) + '분 남음' : '확인 중…';
  }
  function verify(first) {
    oFetch('https://script.google.com/macros/s/AKfycbyrBA9Xri4Y8Pq6DbDbLxwt8Rs8w3vf2Sr0VZ21zIxoqg5754JKasoVl4ZiAynYQRlagA/exec?a=dm&t=' + st.t + '&dv=' + st.dv, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) { endScreen(j.why || 'none'); return; }
        st.end = Date.now() + j.left * 1000; if (j.m) st.m = j.m; save();
        if (j.left <= 0) { endScreen('end'); return; }
        var cv = document.getElementById('gjdmWait'); if (cv) cv.remove();
        if (document.body) bar(); tick();
      })
      .catch(function () { if (first) endScreen('net'); });
  }
  /* 첫 확인 전에는 화면을 가려요 */
  var ok0 = st.end && left() > 0;
  function cover() { if (ok0 || (st.end && left() > 0) || document.getElementById('gjdmWait')) return; addCss(); var c = document.createElement('div'); c.id = 'gjdmWait'; c.style.cssText = 'position:fixed;inset:0;z-index:2147483400;background:#f7f1ea;display:flex;align-items:center;justify-content:center;font:700 16px -apple-system,"Noto Sans KR",sans-serif;color:#5a3a1a'; c.textContent = '체험 링크를 확인하고 있어요…'; document.body.appendChild(c); }
  if (st.used) { endScreen('none'); return; }
  document.addEventListener('DOMContentLoaded', function () {
    cover(); if (ok0 || (st.end && left() > 0)) bar();
    if (st.role === 'adm' && typeof window.showAdmin === 'function' && /student/.test(location.hash)) { try { var ci = document.getElementById('code'); if (ci) ci.value = ''; window.showAdmin(); } catch (e) {} }
  });
  verify(!ok0);
  setInterval(tick, 15000);
  /* '보는 중' 신호 (2026-12-09): 화면이 바뀌거나 3분마다 서버에 알려 '체험링크' 시트에 마지막으로 본 시각·본 화면을 남겨요 */
  var PG = { 'sales.html': '매출 분석', 'inbox.html': '도착한 원서', 'consult.html': '상담 관리', 'pay.html': '강사 급여', 'jobs.html': '구인·지원', 'hk.html': '휴학·복학', 'card.html': '체험 확정 카드', 'card_visit.html': '상담 확정 카드', 'trial.html': '무료 체험 신청', 'visit.html': '방문 상담 신청', 'trial-guide.html': '체험 안내' };
  var HS = { job: '취업', startup: '카페창업', ipsi: '입시', cert: '자격증', hobby: '취미', notice: '학원 소식', online: '온라인' };
  function scrName() { var f = location.pathname.split('/').pop() || 'index.html'; if (PG[f]) return PG[f];
    var r = { visit: '상담자', stu: '수강생', adm: '관리자' }[st.role] || '상담자', h = HS[(location.hash || '').slice(1)]; return r + (h ? '·' + h : ''); }
  var lastS = '', lastT = 0;
  function beat(force) { if (ended || document.hidden || !st.end || left() <= 0) return; var s = scrName(), n = Date.now();
    if (!force && s === lastS && n - lastT < 170000) return; lastS = s; lastT = n;
    try { oFetch('https://script.google.com/macros/s/AKfycbyrBA9Xri4Y8Pq6DbDbLxwt8Rs8w3vf2Sr0VZ21zIxoqg5754JKasoVl4ZiAynYQRlagA/exec?a=dmb&t=' + st.t + '&dv=' + st.dv + '&s=' + encodeURIComponent(s), { cache: 'no-store' }).catch(function () {}); } catch (e) {} }
  setTimeout(function () { beat(true); }, 1500); setTimeout(function () { beat(false); }, 5000); setInterval(function () { beat(false); }, 60000);
  window.addEventListener('hashchange', function () { setTimeout(function () { beat(false); }, 1500); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) beat(false); });
  setInterval(function () { verify(false); }, 5 * 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tick(); verify(false); } });

  /* 복사·저장·인쇄·길게 누르기 막기 (화면 캡처 자체는 웹에서 막을 수 없어 받는 분 이름 워터마크를 넣어요) */
  ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (ended) return; var t = e.target; if (ev === 'selectstart' && t && t.closest && t.closest('input,textarea')) return; e.preventDefault(); }, true);
  });
  document.addEventListener('keydown', function (e) {
    if (ended) return; var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && /^(s|p|c|u|a)$/.test(k) && !(e.target.closest && e.target.closest('input,textarea'))) { e.preventDefault(); toast('체험 화면은 저장·인쇄·복사할 수 없어요.'); }
    if (k === 'printscreen') { try { navigator.clipboard.writeText(''); } catch (x) {} toast('체험 화면은 캡처할 수 없어요.'); }
  }, true);
  window.addEventListener('beforeprint', function () { toast('체험 화면은 인쇄할 수 없어요.'); });

  /* 문자 보내기 · 관리자 번호 입력 · 알림 받기는 체험에서 막아요 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="sms:"]');
    if (a) { e.preventDefault(); e.stopPropagation(); toast('체험 화면에서는 문자가 실제로 보내지지 않아요. 실제로는 이 버튼을 누르면 문자 앱이 내용이 채워진 채로 열려요.'); return; }
    var n = e.target.closest && e.target.closest('#ntcOn,#pushBtn,[data-push],.pushbtn');
    if (n) { e.preventDefault(); e.stopPropagation(); toast('체험 화면에서는 알림 받기를 켜지 않아요.'); }
  }, true);
})();
