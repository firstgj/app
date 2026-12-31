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
        'Object.defineProperty(window,"OneSignalDeferred",{value:{push:function(){}},writable:false,configurable:false});'
        'window.BS_BRANCH=1}catch(e){}})();</script>'
        '<style>/* 광주점 실적 숫자는 부산 앱에서 숨겨요 — 부산 실적이 생기면 따로 넣어요 */.hproof,.trust{display:none!important}</style>')

def conv(txt, name):
    c = CFG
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
        ('퍼스트 광주', '퍼스트 부산'),
        ('광주점', '부산점'),
        ('"gjapp-v', '"bsapp-v'), ("'gjapp-v", "'bsapp-v"),
        ('register("/sw.js"', 'register("sw.js"'),
        ('serviceWorkerParam:{scope:"/"}', 'serviceWorkerParam:{scope:"/bs/"}'),
    ]
    for a, b in reps:
        txt = txt.replace(a, b)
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

if __name__ == '__main__':
    main()
