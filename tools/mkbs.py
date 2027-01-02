# -*- coding: utf-8 -*-
"""부산점 전용 앱(bs/) 만들기 — 광주 앱 파일을 복사해 부산 서버·지점 정보로 바꿔요 (2026-12-30)
실행: python3 tools/mkbs.py   (저장소 맨 위 폴더에서)
광주 앱을 고친 뒤 다시 실행하면 부산 앱도 같은 기능으로 맞춰져요. 부산 정보는 bs_config.json에서 바꿔요."""
import os, re, json, shutil, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, 'tools', 'bs_config.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'bs')
GJ_API = 'AKfycbyrBA9Xri4Y8Pq6DbDbLxwt8Rs8w3vf2Sr0VZ21zIxoqg5754JKasoVl4ZiAynYQRlagA'
SKIP_DIRS = {'sh', 'bs', 'tools', 'gjapp', '.git'}
TEXT_EXT = ('.html', '.js', '.json', '.webmanifest', '.txt')
SKIP_FILES = {'CNAME', 'hq.html'}

# 모든 부산 페이지 맨 앞에 넣는 코드: 저장 공간을 광주 앱과 나누고(bs: 앞머리), 광주 알림(원시그널)을 끄기
SHIM = ('<script>/* 부산점 앱: 광주 앱과 같은 주소(firstgj.kr) 안에 있어서 기기 저장값을 따로 써요 */'
        '(function(){try{var P="bs:",S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;'
        'S.getItem=function(k){return g.call(this,P+k)};S.setItem=function(k,v){return s.call(this,P+k,v)};S.removeItem=function(k){return r.call(this,P+k)};'
        'if(!g.call(localStorage,P+"gjemp"))Object.defineProperty(window,"OneSignalDeferred",{value:{push:function(){}},writable:false,configurable:false});/* 상담 직원 기기는 직원 알림(bsemp)만 받도록 알림 켜기 허용 (2027-01-02) */'
        'window.BS_BRANCH=1}catch(e){}})();</script>'
        '<style>.gjn{margin:12px 0 0;font-size:12.5px;font-weight:700;opacity:.9}.gjn+.hproof,.gjn+.trust{margin-top:6px!important}</style>')

G = '\u0002'  # '광주점'이라고 그대로 보여야 하는 자리 (맨 끝에 되돌려요)
MISS = []     # 광주 파일이 바뀌어 못 찾은 문구 (실행하면 화면에 알려 줘요)

def local(txt, name):
    """부산 전용 문구 (2026-12-31 원장님 결정): 채용은 부산·경남·울산 / 실적은 숫자만 광주점으로 표기 / 계좌 숨김 / 문자 인사는 학원 이름만"""
    c = CFG
    def rep(files, a, b):
        nonlocal txt
        if name not in files.split():
            return
        if a not in txt:
            MISS.append(name + ' : ' + a[:50]); return
        txt = txt.replace(a, b)
    four = 'choose.html place.html visit.html trial-guide.html'
    # 채용 지역
    rep('index.html', '광주 바리스타 · 제과제빵 채용', '부산 바리스타 · 제과제빵 채용')
    rep('index.html', '광주·전남 지역 공고만', '부산·경남·울산 지역 공고만')
    rep('index.html', '&loc_mcd=103000%2C112000', '&loc_mcd=106000%2C110000%2C107000')
    rep('trial.html', '광주 채용 정보', '부산 채용 정보')
    # 실적: 지역 목록은 빼고 숫자만 '광주점'으로
    if name == 'index.html':
        txt, n = re.subn(r'const RES0=\[.*?\]\.map\(l=>\(\{.*?\}\)\);', 'const RES0=[];', txt, count=1)
        if not n: MISS.append('index.html : 창업 성과 목록')
    rep('index.html', '퍼스트에서 출발한 카페 매장 <em', '퍼스트 ' + G + '에서 출발한 카페 매장 <em')
    rep('index.html', '<div class="resw"><span id="resR">${resTxt(resItems()[0])}</span></div>', '')
    rep('index.html', '퍼스트 수료생 누적 취업', '퍼스트 ' + G + ' 누적 취업')
    rep('index.html', '<b>264명</b>누적 취업', '<b>264명</b>' + G + ' 누적 취업')
    rep('index.html', '<div class="hproof">', '<p class="gjn">퍼스트 ' + G + ' 실적</p><div class="hproof">')
    rep('index.html', '<div class="trust" style="margin-top:0"><div><b>82곳</b>', '<p class="gjn" style="margin-top:0">퍼스트 ' + G + ' 실적</p><div class="trust" style="margin-top:0"><div><b>82곳</b>')
    rep('index.html', 'point:"<span style=\\"display:flex;gap:6px;margin-bottom:12px\\">', 'point:"<span style=\\"display:block;font-size:.8em;opacity:.9;margin-bottom:6px\\">퍼스트 ' + G + ' 실적</span><span style=\\"display:flex;gap:6px;margin-bottom:12px\\">')
    rep(four, '숫자로 보는 퍼스트 광주', '숫자로 보는 퍼스트')
    rep(four, '퍼스트에서 출발한<br>카페 매장', '퍼스트 ' + G + '에서<br>출발한 카페 매장')
    rep(four, '광주점<br>대학 합격', G + '<br>대학 합격')
    rep(four, '제과제빵기능사<br>합격률', G + ' 제과제빵<br>기능사 합격률')
    rep('place.html visit.html', '퍼스트에서 출발한 카페 82곳', '퍼스트 ' + G + '에서 출발한 카페 82곳')
    rep('trial.html', '<span>카페 매장 창업</span>', '<span>' + G + ' 카페 창업</span>')
    rep('trial.html', '<span>대학 합격</span>', '<span>' + G + ' 대학 합격</span>')
    rep('tour.html', '"광주점 실적"', '"퍼스트 ' + G + ' 실적"')
    rep('jobs.html', '<small>누적 취업</small>', '<small>' + G + ' 누적 취업</small>')
    # 입금 계좌: bs_config.json의 acct에 부산 계좌를 넣으면 다시 보여요
    if name == 'apply.html':
        ac = c.get('acct') or None
        txt, n = re.subn(r'const ACCT=\{[^}]*\};', lambda m: 'const ACCT=' + (json.dumps(ac, ensure_ascii=False) if ac else 'null') + ';', txt, count=1)
        if not n: raise SystemExit('입학원서 계좌 자리를 찾지 못했어요 — 광주 계좌가 나갈 수 있어 멈춰요')
        if not ac:
            say = '이에요.<br>입금 계좌는 학원에서 안내해 드려요.'
            txt, n1 = re.subn(r'아래 계좌로 <b>\$\{won\(c\.fin\)\}</b>을 입금해 주세요\.<div class="acct">.*?예금주 \$\{esc\(ACCT\.who\)\}</small>', lambda m: '입금하실 금액은 <b>${won(c.fin)}</b>' + say, txt, count=1, flags=re.S)
            txt, n2 = re.subn(r'아직 입금 전이라면 <b [^>]*>\$\{ACCT\.bank\} \$\{ACCT\.no\}</b>로<br>\$\{won\(c\.fin\)\}을 입금해 주세요\.', lambda m: '입금하실 금액은 ${won(c.fin)}' + say, txt, count=1)
            if not (n1 and n2): raise SystemExit('입학원서 계좌 안내 문구를 찾지 못했어요')
    # 문자 인사
    hi = '퍼스트바리스타제과제빵학원 부산점입니다.'
    txt = txt.replace('퍼스트바리스타제과제빵학원\\n김종윤 원장입니다.', hi).replace('퍼스트바리스타제과제빵학원 / 김종윤 원장입니다.', hi).replace('상담해 드렸던 김종윤 원장입니다.', '상담해 드렸던 ' + hi)
    # 주소·지도
    ad = c['addr'].split('|') + ['']            # 'ㅇㅇ로 1|ㅇㅇ빌딩 3층'처럼 |로 나누면 확정 카드에 두 줄로 나와요
    full = ' '.join(x for x in ad if x)
    rep('card.html card_visit.html', "'광주 서구 상무중앙로 43','BYC빌딩 6층'", "'" + ad[0].rstrip(',') + "','" + ad[1] + "'")
    rep('card_visit.html', '광주 서구 상무중앙로 43\\n     BYC빌딩 6층', full)
    rep(four, '상무지구 BYC빌딩 6층', '퍼스트 부산점')
    mp = c.get('map') or ''
    if name in four.split():
        if mp: txt = txt.replace('https://map.naver.com/p/entry/place/1185452955', mp)
        else: txt = re.sub(r'<a class="btn" href="https://map\.naver\.com/p/entry/place/1185452955"[^>]*>.*?</a>', '', txt)
    # 광주 자료로 가는 연결
    rep('index.html', '1VOqnMrdPJ4XAxDFDWsyH5Cn9wo22ZbnzUqN6Kxxa36I', c['sheet'])
    gr = c.get('google_review') or ''
    rep('index.html', 'https://search.google.com/local/writereview?placeid=ChIJr99vYl-JcTUR7uiK0TrF4_8', gr)
    if name == 'index.html' and not gr:
        txt, n = re.subn(r'\n <div class="gbox"><b>구글 후기에도 .*?</div>\n <button type="button" class="go gg" data-rvgg>.*?</button><button type="button" class="go lt" data-rvx>다음에 할게요</button>', '\n <button type="button" class="go lt" data-rvx>닫기</button>', txt, count=1, flags=re.S)
        if not n: MISS.append('index.html : 구글 후기 버튼')
    if name == 'index.html':
        fee = c.get('fee_post') or ''
        if fee: txt = txt.replace('https://m.blog.naver.com/jykimcoach/224508352203', fee)
        else: txt = re.sub(r'<span class="sep">\|</span><a href="https://m\.blog\.naver\.com/jykimcoach/224508352203"[^>]*>교습비 게시</a>', '', txt)
        # 맨 아래 학원 정보: 부산점 공식 홈페이지(bs.firstcoffee.co.kr) 하단 사업자 정보 그대로 (2027-01-01 원장님)
        sp = '<span class="sep">|</span>'
        ft = ('<footer class="copy"><div class="ainfo"><b class="an">퍼스트바리스타학원 부산</b>\n'
              '<p style="letter-spacing:-.55px">대표이사 ' + c['ceo'] + sp + '<a href="tel:' + re.sub(r'\D', '', c['tel']) + '">대표전화 ' + c['tel'] + '</a>' + sp + '팩스 ' + c['fax'] + '</p>\n'
              '<p>주소 ' + full + '</p>\n'
              '<p>사업자등록번호 ' + c['biz'] + sp + '법인등록번호 ' + c['corp'] + '</p>\n'
              '<p>학원명 ' + c['reg_name'] + sp + '학원운영등록번호 ' + c['reg'] + '</p></div>\n'
              '<p class="cr">ⓒ FIRST ACADEMY Corp.</p></footer>')
        txt, n = re.subn(r'<footer class="copy"><div class="ainfo">.*?</footer>', lambda m: ft, txt, count=1, flags=re.S)
        if not n: MISS.append('index.html : 맨 아래 학원 정보')
        rep('index.html', '대표  김 윤 희', '대표  ' + ' '.join(c['ceo']))
    rep('band.js', 'BG="#f9c53a",FG="#2a1810"', 'BG="#1f7fd1",FG="#ffffff"')   # 지점 색 띠
    # 입력 칸 예시
    rep('jobs.html', '광주 서구 치평동', '부산 부산진구 부전동')
    rep('talent.html', '○○베이커리 상무점', '○○베이커리 서면점')
    rep('talent.html', '베이커리 카페 · 광주 서구', '베이커리 카페 · 부산 부산진구')
    rep('tax.html', '광주처럼 수도권 밖이면', '부산처럼 수도권 밖이면')
    rep('index.html', '예: 상무중학교', '예: ○○중학교')
    rep('talent.html', '"firstgj.kr 홈페이지에서', '"firstgj.kr/bs 홈페이지에서')
    rep('demo.js', "loc: '광주 서구'", "loc: '부산 부산진구'")
    rep('demo.js', "loc: '광주 남구'", "loc: '부산 해운대구'")
    return txt

def conv(txt, name):
    c = dict(CFG); c['addr'] = ' '.join(x for x in CFG['addr'].split('|') if x)
    txt = local(txt, name)
    reps = [
        (GJ_API, c['api_id']),
        ('https://app.firstgj.kr/', 'https://firstgj.kr/bs/'),
        ('https://app.firstgj.kr', 'https://firstgj.kr/bs/'),
        ('app.firstgj.kr/', 'firstgj.kr/bs/'),
        ('https://firstgj.kr/bs/', '\u0001'),
        ('https://firstgj.kr/', 'https://firstgj.kr/bs/'),
        ('\u0001', 'https://firstgj.kr/bs/'),
        ('"https://firstgj.kr"', '"https://firstgj.kr/bs/"'),
        ('https://firstgj.kr\n', 'https://firstgj.kr/bs/\n'),
        ('https://firstgj.kr`', 'https://firstgj.kr/bs/`'),
        ('https://firstgj.kr<', 'https://firstgj.kr/bs/<'),
        ('· firstgj.kr"', '· firstgj.kr/bs"'),
        ('광주광역시 서구 상무중앙로 43 BYC빌딩 6층', c['addr']),
        ('광주시 서구 상무중앙로 43 BYC빌딩 6층', c['addr']),
        ('광주 서구 상무중앙로 43 BYC빌딩 6층', c['addr']),
        ('서구 상무중앙로 43 BYC빌딩 6층', c['addr']),
        ('상무중앙로 43 BYC빌딩 6층', c['addr']),
        ('062-714-2605', c['tel']),
        ('0627142605', re.sub(r'\D', '', c['tel']) or '0'),
        ('사업자등록번호 514-94-19410', '사업자등록번호 ' + c['biz']),
        ('514-94-19410', c['biz']),
        ('학원등록번호 제6986호', '학원등록번호 ' + c['reg']),
        ('제6986호', c['reg']),
        ('대표자 김윤희', '대표자 ' + c['ceo']),
        ('대표 김윤희', '대표 ' + c['ceo']),
        ('광주 학원 유일', '퍼스트 학원 전용'),
        ('퍼스트 광주가', '퍼스트 부산이'), ('퍼스트 광주', '퍼스트 부산'),
        ('광주점', '부산점'),
        ('"gjapp-v', '"bsapp-v'), ("'gjapp-v", "'bsapp-v"),
        ('register("/sw.js"', 'register("sw.js"'),
        ('serviceWorkerParam:{scope:"/"}', 'serviceWorkerParam:{scope:"/bs/"}'),
    ]
    for a, b in reps:
        txt = txt.replace(a, b)
    txt = re.sub(r'https://firstgj\.kr(?![/A-Za-z0-9_.])', 'https://firstgj.kr/bs/', txt)            # 문자·이미지 속 홈페이지 주소
    txt = re.sub(r'(?<![\w./"\'])firstgj\.kr(?![/A-Za-z0-9_."\'])', 'firstgj.kr/bs', txt)
    txt = txt.replace(G, '광주점')
    if name == 'sw.js':
        txt = re.sub(r'importScripts\([^)]*onesignal[^)]*\);?', '', txt, flags=re.I)
        txt = txt.replace('gjapp-v', 'bsapp-v')
    if name.endswith('.html'):
        txt = re.sub(r'<a class="anR" href="hq.html" data-hq="1">.*?</a>', '', txt)  # 컨트롤 타워는 광주 관리자 홈에서만
        txt = re.sub(r'(<head[^>]*>)', lambda m: m.group(1) + SHIM, txt, count=1)
        txt = txt.replace('<title>', '<title>[부산] ', 1) if '<title>' in txt and '[부산]' not in txt else txt
    if name == 'manifest.json':
        try:
            j = json.loads(txt)
            j['name'] = c['app_name']; j['short_name'] = c['short_name']; j['start_url'] = '/bs/'; j['scope'] = '/bs/'
            j['id'] = '/bs/'
            txt = json.dumps(j, ensure_ascii=False, indent=1)
        except Exception:
            pass
    return txt

def main():
    if os.path.isdir(OUT):
        for f in os.listdir(OUT):
            p = os.path.join(OUT, f)
            if os.path.isdir(p): shutil.rmtree(p)
            else: os.remove(p)
    else:
        os.makedirs(OUT)
    n = 0
    for f in os.listdir(ROOT):
        p = os.path.join(ROOT, f)
        if os.path.isdir(p) or f in SKIP_FILES or f.startswith('.'):
            continue
        if f.endswith(TEXT_EXT):
            t = open(p, encoding='utf-8').read()
            open(os.path.join(OUT, f), 'w', encoding='utf-8').write(conv(t, f))
        else:
            shutil.copy2(p, os.path.join(OUT, f))
        n += 1
    # 퍼스트 쇼츠는 광주 영상이라 부산 앱에는 빈 목록
    os.makedirs(os.path.join(OUT, 'sh'), exist_ok=True)
    open(os.path.join(OUT, 'sh', 'v.json'), 'w').write('[]')
    # 부산 전용 파일 (2026-12-31): tools/bs_over 안의 파일로 덮어써요 — 예) 팝업 이미지의 '광주점' → '부산점'
    ov = os.path.join(ROOT, 'tools', 'bs_over')
    if os.path.isdir(ov):
        for f in os.listdir(ov):
            shutil.copy2(os.path.join(ov, f), os.path.join(OUT, f))
    print('bs/ 파일', n)
    for m in MISS: print('⚠ 광주 파일에서 못 찾은 문구 —', m)

if __name__ == '__main__':
    main()
