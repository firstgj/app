# -*- coding: utf-8 -*-
"""부산점 이미지 만들기 (2026-12-31): 광주 이미지의 '광주점'·전화·홈 주소를 부산으로 바꿔 tools/bs_over/에 저장해요.
실행: python3 tools/bs_img.py → python3 tools/mkbs.py
bs_config.json의 tel을 실제 번호로 바꾸고 다시 실행하면 교육과정 이미지에 부산 전화번호가 들어가요."""
import os, json
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tools', 'bs_over')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'bs_config.json'), encoding='utf-8'))
FD = '/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc'
TEL = '' if CFG['tel'].endswith('000-0000') else CFG['tel']

def font(w, size): return ImageFont.truetype(FD % w, size, index=1)
def fit(w, text, h):
    s = 8
    while True:
        b = font(w, s + 1).getbbox(text)
        if b[3] - b[1] > h: return font(w, s)
        s += 1
def swap(im, box, text, w='Bold', thr=150, flat=False):
    """box 안의 밝은 글자를 지우고 같은 자리·크기·색으로 text를 써요"""
    a = np.array(im); x0, y0, x1, y1 = box; r = a[y0:y1, x0:x1]
    m = (r.max(axis=2) > thr)
    ys, xs = np.where(m); bx = (x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1)
    lum = r.sum(axis=2); col = tuple(int(v) for v in np.median(r[lum >= np.percentile(lum[m], 75)], axis=0))
    full = np.zeros(a.shape[:2], np.uint8); full[y0:y1, x0:x1] = m * 255
    full = cv2.dilate(full, np.ones((7, 7), np.uint8))
    if flat: a[y0:y1, x0:x1] = a[y0, x0]
    else: a = cv2.inpaint(a, full, 5, cv2.INPAINT_TELEA)
    im = Image.fromarray(a); f = fit(w, text, bx[3] - bx[1]); b = f.getbbox(text)
    ImageDraw.Draw(im).text((bx[0] - b[0], bx[1] - b[1]), text, font=f, fill=col)
    return im
def foot(im):
    """맨 아래 '상담 문의' 카드의 전화·홈 주소 두 줄을 부산으로"""
    a = np.array(im); H, W = a.shape[:2]; bg = a[H - 190, W // 2].astype(int)
    card = np.abs(a[:, W - 120].astype(int) - bg).sum(axis=1) < 30
    y = H - 190
    while card[y - 1]: y -= 1
    top = y; y = H - 190
    while y + 1 < H and card[y + 1]: y += 1
    bot = y
    ink = (np.abs(a[top + 12:bot - 12, 60:W - 140].astype(int) - bg).sum(axis=2) > 90).any(axis=1)
    rows = []; s = None
    for i, v in enumerate(list(ink) + [False]):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s > 8: rows.append((top + 12 + s, top + 12 + i))
            s = None
    assert len(rows) == 4, rows
    x = 60 + int(np.where((np.abs(a[rows[2][0]:rows[2][1], 60:W - 140].astype(int) - bg).sum(axis=2) > 90).any(axis=0))[0][0])
    a[rows[1][0] - 3:rows[2][1] + 3, 50:W - 130] = bg
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    f = fit('Bold', '학원', int((rows[2][1] - rows[2][0]) * .86))
    for (t, b), s in zip(rows[1:3], ['☎ ' + TEL if TEL else '퍼스트바리스타제과제빵학원 부산점', '학원 앱 firstgj.kr/bs']):
        d.text((x, (t + b) // 2), s, font=f, fill=(255, 255, 255), anchor='lm')
    return im
HEAD = {'ba-share-master': (378, 46, 470, 92), 'ba2-share': (378, 46, 470, 92), 'ck-share-hobby': (408, 40, 512, 90),
        'mc-share-master': (376, 46, 462, 90), 'ta-share-master': (376, 46, 462, 90)}
for n in ['bl-share-baking', 'bl-share-hobby', 'bl-share-hobby-b', 'bl-share-master', 'bl-share-master-b', 'cf-share-b', 'cf-share-k', 'gm-share-dessert', 'gm-share-hobby', 'gm-share-master']:
    HEAD[n] = (474, 60, 580, 108)
def load(n): return Image.open(os.path.join(ROOT, n)).convert('RGB')
def save(im, n): im.save(os.path.join(OUT, n), **({'quality': 90} if n.endswith('jpg') else {}))
def main():
    for n, b in HEAD.items(): save(foot(swap(load(n + '.jpg'), b, '부산점', thr=215)), n + '.jpg')
    save(swap(load('og.png'), (828, 296, 1040, 385), '부산점', flat=True), 'og.png')
    for n, b in {'place-og': (160, 104, 236, 144), 'choose-og': (160, 104, 236, 144), 'trial-og': (468, 432, 570, 482), 'trial-guide-og': (168, 120, 256, 164), 'visit-og': (168, 120, 256, 164), 'visit-og2': (168, 108, 250, 146)}.items():
        im = swap(load(n + '.jpg'), b, '부산점', w='Medium')
        if n == 'visit-og2': im = swap(im, (157, 468, 250, 512), '부산이', w='Regular')
        save(im, n + '.jpg')
    # 직인: 광주 직인('광주점인')이 부산 영수증·확인서에 찍히지 않게 빈 그림 — 부산 직인이 생기면 seal.png를 바꿔요
    Image.new('RGBA', (320, 320), (0, 0, 0, 0)).save(os.path.join(OUT, 'seal.png'))
if __name__ == '__main__': main()
