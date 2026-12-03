"""育つボードゲーム図鑑：全27タイトルのドット絵（案B：部品を本物に近づけた 64×48）

使い方:  python3 boardgames/pixel/make_pixel_games.py
出力先:  boardgames/pixel/out/games/<id>.png（原寸）, <id>@4x.png, <id>_透過.png
         boardgames/img/pixel/<id>.png（アプリで使う原寸。表示は image-rendering: pixelated で拡大）

―― 制作メモ ――
- 近づけるもの：部品の形・材質・数・置き方（例：ブロックスの4色のピース、カタンの六角形の土地、
  おばけキャッチの5つの木の小物、ニムトの4つの列）。
- 写さないもの：箱絵、ロゴ、キャラクター、カードの絵柄。カードの絵は図鑑独自の簡単な図形にする。
- パレット：案Bの31色＋灰色2段（ねずみ・山・おばけの白木の影など）＝33色。
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_pixel_v2 import (Layer, Canvas, PAL, obox, text, bubble, HAND_PINCH,
                           birch_block_long, birch_block_end, jenga_b, orchard_b, ito_b)

PAL['x'] = '#CFC9C0'   # 灰（明）
PAL['X'] = '#8E887F'   # 灰（暗）

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out', 'games')
APP = os.path.join(HERE, '..', 'img', 'pixel')
os.makedirs(OUT, exist_ok=True)
os.makedirs(APP, exist_ok=True)

def table(bg, seams=(33,), grain=((6, 7, 6), (44, 5, 5), (8, 42, 5), (40, 43, 6))):
    return Canvas(64, 48, bg, seams=seams, grain=grain)

def card(cv, x, y, w, h, face='p', edge='q', fn=None, shadow=1):
    L = Layer(); L.rect(x, y, w, h, face)
    for j in range(h):
        L.set(x + w - 1, y + j, edge)
    for i in range(w):
        L.set(x + i, y + h - 1, edge)
    if fn:
        fn(L, x, y, w, h)
    L.outline(); cv.put(L, shadow)
    return L

def back(L, x, y, w, h, c1, c2):
    """カードの裏：外枠と内側の色だけ（実在の絵柄は描かない）"""
    L.rect(x, y, w, h, c1)
    L.rect(x + 2, y + 2, w - 4, h - 4, c2)

def put(cv, fn, shadow=1):
    L = Layer(); fn(L); L.outline(); cv.put(L, shadow)

def sprite(cv, rows, x, y, shadow=1, outline=True):
    L = Layer(); L.sprite(rows, x, y)
    if outline:
        L.outline()
    cv.put(L, shadow)

HEART = ['O.O', 'OOO', '.O.']
SPADE = ['.O.', 'OOO', '.O.']
def mark(target, shape, x, y, c):
    for j, row in enumerate(shape):
        for i, ch in enumerate(row):
            if ch == 'O':
                target.set(x + i, y + j, c)

def die(cv, x, y, n=3, top='p', front='q', side='m', pip='O'):
    L = Layer(); obox(L, x, y, 8, 8, 3, top, front, side)
    pts = {1: [(4, 4)], 2: [(2, 2), (5, 5)], 3: [(2, 2), (4, 4), (6, 6)], 4: [(2, 2), (5, 2), (2, 5), (5, 5)], 5: [(2, 2), (5, 2), (4, 4), (2, 6), (6, 6)]}[n]
    for (a, b) in pts:
        L.set(x + a, y + b, pip)
    L.outline(); cv.put(L)

def tree(L, cx, cy, r, fruit):
    L.disc(cx, cy, r, 'g', 'G', 'H'); L.rect(cx - 1, cy + r, 2, 3, 'T')
    fl, fm = fruit
    for (dx, dy) in [(-r // 2, -r // 2), (r // 3, -r // 3), (-1, r // 3)]:
        L.rect(cx + dx, cy + dy, 2, 2, fm); L.set(cx + dx, cy + dy, fl)

CROW = ['..OO.....', '.OOOO..OO', 'OOOOOOOO.', '..OOOOOO.', '...O..O..']
MEEPLE = ['....OOOO....', '...OllccO...', '...OlcccO...', '...OcccdO...', '.OOOcccdOOO.', 'OllccccccddO', 'OlcccccccddO', '.OOOccccdOO.', '...OcccccdO.', '...OccccddO.', '..OcccOcddO.', '..OccO.OcdO.', '.OccdO.OcddO', '.OOOO...OOOO']
def pawn(color):
    l, c, d = {'G': 'gGH', 'R': 'rRS', 'B': 'bBC', 'Y': 'yYZ', 'x': 'pxX'}[color]
    return [r.replace('l', l).replace('c', c).replace('d', d) for r in MEEPLE]

# ===== 場面 =====
def firstorchard(bg):
    """はじめての果樹園：大きな木の果物を取って、かごへ。カラスは道を1マスずつ進む"""
    cv = table(bg)
    put(cv, lambda L: (tree(L, 13, 13, 8, ('r', 'R')), L.rect(9, 9, 4, 4, 'R'), L.set(9, 9, 'r')))
    put(cv, lambda L: (tree(L, 33, 11, 7, ('n', 'n')), L.rect(31, 9, 4, 4, 'n'), L.set(34, 12, 'N')))
    put(cv, lambda L: (L.rect(14, 34, 16, 8, 'Y'), [L.set(14 + i, 34, 'y') for i in range(16)], [L.set(14 + i, 37, 'Z') for i in range(0, 16, 2)], L.rect(17, 30, 4, 4, 'l'), L.rect(22, 30, 4, 4, 'b')))
    for i in range(5):  # カラスの道
        put(cv, lambda L, i=i: L.rect(40 + i * 4, 40, 3, 3, 'q'), shadow=0)
    sprite(cv, CROW, 42, 32)
    die(cv, 50, 12, 1, top='r', front='y', side='Z', pip='p')
    return cv

def animalupon(bg):
    """ワニに乗る？：ワニの台の上に、木の動物を積み上げる"""
    cv = table(bg)
    put(cv, lambda L: (L.rect(6, 38, 44, 5, 'G'), [L.set(6 + i, 38, 'g') for i in range(44)], [L.set(10 + i * 6, 37, 'G') for i in range(6)], L.rect(48, 36, 6, 7, 'G'), L.set(51, 37, 'O')))
    put(cv, lambda L: (L.rect(14, 31, 12, 7, 'p'), L.rect(14, 31, 12, 1, 'q'), L.rect(24, 29, 4, 5, 'X'), L.set(26, 30, 'O')))  # ひつじ
    put(cv, lambda L: (L.rect(30, 32, 10, 6, 'r'), L.rect(30, 32, 10, 1, 'R'), L.rect(39, 30, 4, 5, 'r'), L.set(41, 31, 'O')))  # ぶた
    put(cv, lambda L: (L.rect(18, 22, 16, 9, 'Y'), [L.set(18 + i, 22, 'Z') for i in range(0, 16, 2)], L.rect(32, 24, 4, 4, 'y'), L.set(34, 25, 'O')))  # はりねずみ
    put(cv, lambda L: (L.rect(22, 13, 8, 9, 'B'), L.rect(24, 9, 5, 4, 'B'), L.set(27, 10, 'p'), L.rect(23, 13, 6, 1, 'b')))  # ペンギン
    die(cv, 50, 10, 3)
    return cv

def hootowl(bg):
    """フート・アウル・フート：色のマスの道を、フクロウが巣へ向かう"""
    cv = Canvas(64, 48, bg, seams=(), grain=())
    if bg:
        put(cv, lambda L: L.rect(1, 2, 62, 44, 'g'))
    cols = ['R', 'B', 'G', 'Y', 'l', 'R', 'B', 'G', 'Y', 'l', 'R']
    path = [(4, 38), (10, 36), (16, 33), (22, 30), (28, 28), (34, 27), (40, 25), (45, 22), (49, 18), (52, 13), (54, 8)]
    for (x, y), c in zip(path, cols):
        put(cv, lambda L, x=x, y=y, c=c: L.rect(x, y, 5, 4, c), shadow=0)
    owl = ['.O...O.', 'OxOOOxO', 'OpOxOpO', 'OxxxxxO', 'OxXYXxO', '.OxxxO.', '..OOO..']
    for (x, y) in [(10, 28), (27, 20)]:
        sprite(cv, owl, x, y, outline=False)
    put(cv, lambda L: (L.rect(50, 2, 10, 5, 'T'), L.rect(51, 2, 8, 1, 't')))  # 巣
    put(cv, lambda L: (L.rect(4, 4, 7, 9, 'p'), L.rect(5, 5, 5, 7, 'B')))  # 色のカード
    put(cv, lambda L: L.disc(18, 8, 3, 'y', 'y', 'Y'))  # 太陽のトークン
    return cv

def dobblekids(bg):
    """ドブル・キッズ：丸いカード2枚に共通する動物を探す"""
    cv = table(bg)
    put(cv, lambda L: L.disc(18, 24, 15, 'p', 'p', 'q'))
    put(cv, lambda L: L.disc(46, 24, 14, 'p', 'p', 'q'))
    for cx in (18, 46):
        for (dx, dy, c) in [(-6, -7, 'R'), (5, -5, 'Y'), (-7, 4, 'B'), (6, 6, 'l')]:
            cv.set(cx + dx, cy := 24 + dy, c); cv.set(cx + dx + 1, cy, c); cv.set(cx + dx, cy + 1, c); cv.set(cx + dx + 1, cy + 1, c)
    cat = ['O...O', 'OOOOO', 'OGGGO', 'OGOGO', '.OOO.']
    for (x, y) in [(15, 21), (43, 21)]:
        mark(cv, cat, x, y, 'G')
        mark(cv, ['O...O', 'O...O', '.....', '.O.O.', '.....'], x, y, 'O')
    return cv

def doubutsu(bg):
    """どうぶつしょうぎ：3×4の盤で、動物の駒を動かす"""
    cv = table(bg)
    put(cv, lambda L: (L.rect(18, 3, 28, 37, '2'), [L.set(18 + i, 3 + j * 9, '3') for j in range(5) for i in range(28)], [L.set(18 + i * 9, 3 + j, '3') for i in range(4) for j in range(37)]))
    pieces = [(19, 4, 'R', 'lion'), (28, 4, 'Y', 'giraffe'), (37, 31, 'B', 'elephant'), (28, 22, 'n', 'chick')]
    for (x, y, c, k) in pieces:
        put(cv, lambda L, x=x, y=y, c=c: (L.rect(x + 1, y + 1, 7, 7, 'p'), L.rect(x + 2, y + 2, 5, 5, c)), shadow=0)
    for (x, y) in [(22, 5), (31, 5), (40, 32), (31, 23)]:
        cv.set(x, y + 1, 'O')  # 動ける方向の点
    put(cv, lambda L: (L.rect(50, 30, 9, 9, 'p'), L.rect(51, 31, 7, 7, 'Y')))  # 取った駒
    return cv

def shinkei(bg):
    """神経衰弱：裏返したトランプから、同じ数字のペアを探す"""
    cv = table(bg)
    for j in range(3):
        for i in range(6):
            x, y = 3 + i * 10, 3 + j * 14
            if (i, j) == (1, 0) or (i, j) == (4, 1):
                card(cv, x, y, 8, 12, fn=lambda L, x, y, w, h: (text(L, '7', x + 2, y + 2), mark(L, HEART, x + 2, y + 8, 'R')))
            else:
                card(cv, x, y, 8, 12, fn=lambda L, x, y, w, h: back(L, x, y, w - 1, h - 1, 'R', 'S'))
    return cv

def nanja(bg):
    """ナンジャモンジャ：カードの不思議な生き物に名前をつけて呼ぶ（生き物は図鑑独自の形）"""
    cv = table(bg)
    card(cv, 6, 10, 20, 28, fn=lambda L, x, y, w, h: (L.disc(x + 9, y + 14, 6, 'y', 'Y', 'Z'), L.set(x + 7, y + 12, 'O'), L.set(x + 11, y + 12, 'O'), L.rect(x + 8, y + 16, 3, 1, 'O'), [L.set(x + 9 + d, y + 6 - abs(d), 'O') for d in (-2, 0, 2)]))
    card(cv, 30, 14, 20, 28, fn=lambda L, x, y, w, h: back(L, x, y, w - 1, h - 1, 'l', 'L'))
    bubble(cv, 34, 2, 26, 11, tail=40, d=1)
    text(cv, 'ゼリー', 38, 4)  # 図鑑で考えた呼び名の例
    return cv

def rhino(bg):
    """キャプテン・リノ：折った壁カードに屋根カードをのせて、ビルを高くする"""
    cv = table(bg)
    def floor(y, w0):
        put(cv, lambda L: (L.rect(32 - w0 // 2, y, w0, 3, 'b'), [L.set(32 - w0 // 2 + i, y, 'p') for i in range(w0)]))
        for x in (32 - w0 // 2 + 3, 32 + w0 // 2 - 5):  # 折った壁（くの字）
            put(cv, lambda L, x=x: [L.set(x + (1 if 2 <= j <= 5 else 0), y + 3 + j, 'p') for j in range(8)] + [L.set(x + 1 + (1 if 2 <= j <= 5 else 0), y + 3 + j, 'q') for j in range(8)], shadow=0)
    floor(31, 30); floor(20, 26); floor(9, 22)
    put(cv, lambda L: (L.rect(30, 3, 7, 5, 'x'), L.rect(36, 2, 2, 2, 'X'), L.set(35, 4, 'O')))  # 木のサイ（灰）
    return cv

def shichi(bg):
    """七並べ：7を起点に、同じマークの続きの数を並べる"""
    cv = table(bg)
    for row, (shape, col) in enumerate([(HEART, 'R'), (SPADE, 'O'), (HEART, 'R')]):
        for k, n in enumerate(['6', '7', '8']):
            x, y = 14 + k * 11, 3 + row * 14
            card(cv, x, y, 9, 12, fn=lambda L, x, y, w, h, n=n, s=shape, c=col: (text(L, n, x + 2, y + 1), mark(L, s, x + 3, y + 7, c)))
    for i in range(3):
        card(cv, 50 + i * 3, 30, 9, 12, fn=lambda L, x, y, w, h: back(L, x, y, w - 1, h - 1, 'B', 'C'))
    return cv

def sugoroku(bg):
    """手づくりすごろく：紙にマスを描き、自分たちでルールを決める"""
    cv = table(bg)
    put(cv, lambda L: (L.rect(4, 3, 44, 40, 'p'), [L.set(4 + i, 42, 'q') for i in range(44)]))
    route = [(8, 36), (14, 36), (20, 36), (26, 33), (30, 28), (26, 23), (20, 20), (14, 16), (14, 10), (20, 7), (27, 7), (34, 7), (40, 9)]
    for i, (x, y) in enumerate(route):
        c = 'R' if i in (3, 9) else 'Y' if i == 6 else 'B' if i == 12 else 'O'
        put(cv, lambda L, x=x, y=y, c=c: (L.rect(x, y, 4, 4, 'p'), L.rect(x + 1, y + 1, 2, 2, c if c != 'O' else 'p')), shadow=0)
    put(cv, lambda L: [L.set(52 + i // 3, 10 + i, 'Y' if i < 26 else 'Z') for i in range(28)])  # 鉛筆
    die(cv, 50, 36, 5)
    return cv

def dobble(bg):
    """ドブル：2枚の丸いカードに共通する絵を、先に見つける"""
    cv = table(bg)
    put(cv, lambda L: L.disc(18, 24, 15, 'p', 'p', 'q'))
    put(cv, lambda L: L.disc(46, 24, 14, 'p', 'p', 'q'))
    star = ['..O..', '.OOO.', 'OOOOO', '.OOO.', '.O.O.']
    for (x, y) in [(14, 15), (44, 18)]:
        mark(cv, star, x, y, 'B')
    for (x, y, c) in [(8, 26, 'R'), (20, 32, 'G'), (24, 20, 'Y'), (40, 28, 'l'), (50, 30, 'R'), (52, 16, 'G')]:
        mark(cv, ['OO', 'OO'], x, y, c)
    return cv

def jenga(bg):
    return jenga_b(bg)

def orchard(bg):
    return orchard_b(bg)

def ito(bg):
    return ito_b(bg)

def dixitkids(bg):
    """ディクシット・キッズ：絵のカードを見て、ことばを探す（絵は図鑑独自）"""
    cv = table(bg)
    card(cv, 4, 5, 24, 34, fn=lambda L, x, y, w, h: (L.rect(x + 2, y + 2, w - 5, h - 8, 'b'), L.disc(x + 15, y + 9, 3, 'y', 'y', 'Y'), L.rect(x + 2, y + 18, w - 5, 8, 'G'), L.rect(x + 6, y + 14, 6, 6, 'p'), L.rect(x + 8, y + 17, 2, 3, 'T')))
    card(cv, 32, 9, 20, 28, fn=lambda L, x, y, w, h: back(L, x, y, w - 1, h - 1, 'R', 'r'))
    for i, c in enumerate(['G', 'Y', 'B']):
        put(cv, lambda L, i=i, c=c: L.disc(38 + i * 8, 42, 2, c, c, c))
    return cv

def blokus(bg):
    """ブロックス：4色のピースを、角どうしでつなげて置く"""
    cv = table(bg)
    put(cv, lambda L: (L.rect(10, 2, 44, 44, 'x'), [L.set(10 + i, 2 + j, 'p') for i in range(44) for j in range(44) if i % 4 == 0 or j % 4 == 0]))
    def piece(cells, c, d):
        for (i, j) in cells:
            cv_rect(11 + i * 4, 3 + j * 4, c, d)
    def cv_rect(x, y, c, d):
        for a in range(3):
            for b in range(3):
                cv.set(x + a, y + b, c if (a, b) != (2, 2) else d)
    piece([(0, 0), (1, 0), (1, 1), (2, 1), (2, 2)], 'B', 'C')
    piece([(3, 3), (4, 3), (4, 4), (4, 5)], 'B', 'C')
    piece([(10, 0), (9, 0), (9, 1), (8, 1)], 'Y', 'Z')
    piece([(10, 10), (10, 9), (9, 9), (9, 8), (8, 8)], 'R', 'S')
    piece([(0, 10), (0, 9), (1, 9), (1, 8)], 'G', 'H')
    return cv

def ghost(bg):
    """おばけキャッチ：カードを見て、正しい木の小物を早取りする"""
    cv = table(bg)
    card(cv, 25, 3, 14, 18, fn=lambda L, x, y, w, h: (L.rect(x + 3, y + 3, 6, 8, 'G'), L.rect(x + 4, y + 2, 4, 1, 'G')))  # カード：緑のおばけ
    put(cv, lambda L: (L.rect(5, 30, 7, 10, 'p'), L.rect(6, 28, 5, 2, 'p'), L.set(7, 32, 'O'), L.set(9, 32, 'O'), L.set(5, 40, 'p'), L.set(8, 40, 'p'), L.set(11, 40, 'p')))  # おばけ（白）
    put(cv, lambda L: (L.rect(17, 31, 4, 10, 'G'), L.rect(18, 28, 2, 3, 'G')))  # びん（緑）
    put(cv, lambda L: (L.rect(26, 34, 10, 7, 'B'), L.rect(26, 34, 10, 1, 'b')))  # 本（青）
    put(cv, lambda L: (L.rect(40, 30, 2, 11, 'R'), L.rect(40, 36, 8, 2, 'R'), L.rect(46, 36, 2, 5, 'R')))  # いす（赤）
    put(cv, lambda L: (L.rect(52, 36, 8, 5, 'x'), L.rect(58, 34, 3, 3, 'x'), L.set(59, 35, 'O'), L.set(51, 39, 'X')))  # ねずみ（灰）
    sprite(cv, HAND_PINCH, 14, 14, shadow=0)
    return cv

def vulture(bg):
    """ハゲタカのえじき：全員が同時に数字のカードを出し、得点カードを取り合う"""
    cv = table(bg)
    card(cv, 25, 2, 14, 18, face='q', edge='m', fn=lambda L, x, y, w, h: text(L, '5', x + 5, y + 6))
    for i, n in enumerate(['12', '9', '12', '3']):
        card(cv, 3 + i * 15, 27, 12, 16, fn=lambda L, x, y, w, h, n=n: text(L, n, x + 2, y + 5))
    for x in (6, 36):  # かぶった数字の印
        cv.set(x, 25, 'R'); cv.set(x + 6, 25, 'R')
    return cv

def cockroach(bg):
    """ごきぶりポーカー：虫のカードを裏向きで渡し、本当かうそかを当てる"""
    cv = table(bg)
    bug = ['.O.O.', 'OTTTO', 'OTtTO', 'OTTTO', '.O.O.']
    for i in range(4):
        card(cv, 3 + i * 9, 30, 10, 14, fn=lambda L, x, y, w, h: mark(L, ['.O.O.', 'OOOOO', 'OOOOO', 'OOOOO', '.O.O.'], x + 2, y + 4, 'T'))
    card(cv, 28, 8, 12, 16, fn=lambda L, x, y, w, h: back(L, x, y, w - 1, h - 1, 'G', 'H'))
    sprite(cv, HAND_PINCH, 28, 22, shadow=0)
    bubble(cv, 44, 4, 18, 11, tail=48, d=1)
    mark(cv, ['OOO', '..O', '.O.', '...', '.O.'], 51, 7, 'O')
    return cv

def mind(bg):
    """ザ・マインド：話さずに、数字のカードを小さい順に重ねていく"""
    cv = table(bg)
    for i, n in enumerate(['12', '35', '68']):
        card(cv, 10 + i * 7, 8 + i * 3, 14, 20, fn=lambda L, x, y, w, h, n=n: text(L, n, x + 3, y + 7))
    for i in range(3):
        card(cv, 6 + i * 5, 34, 10, 12, fn=lambda L, x, y, w, h: back(L, x, y, w - 1, h - 1, 'G', 'H'))
    sprite(cv, HAND_PINCH, 46, 30, shadow=0)
    card(cv, 44, 16, 14, 18, fn=lambda L, x, y, w, h: text(L, '81', x + 3, y + 7))
    return cv

def dixit(bg):
    """ディクシット：絵のカードにヒントを出し、どれかを当て合う（絵は図鑑独自）"""
    cv = table(bg)
    arts = [lambda L, x, y: (L.rect(x + 2, y + 2, 10, 12, 'L'), L.disc(x + 8, y + 6, 2, 'y', 'y', 'Y'), L.rect(x + 2, y + 11, 10, 3, 'l')),
            lambda L, x, y: (L.rect(x + 2, y + 2, 10, 12, 'b'), L.rect(x + 5, y + 5, 4, 9, 'T'), L.rect(x + 6, y + 6, 2, 2, 'y')),
            lambda L, x, y: (L.rect(x + 2, y + 2, 10, 12, 'r'), L.disc(x + 7, y + 9, 3, 'p', 'p', 'q'))]
    for i, a in enumerate(arts):
        card(cv, 4 + i * 19, 4, 15, 20, fn=lambda L, x, y, w, h, a=a: a(L, x, y))
    for i, c in enumerate(['G', 'Y', 'B', 'R']):
        put(cv, lambda L, i=i, c=c: (L.rect(10 + i * 12, 34, 7, 7, c), text(L, str(i + 1), 12 + i * 12, 35, 'p')))
    return cv

def hanabi(bg):
    """花火：自分には見えない手札を、仲間のヒントで出していく"""
    cv = table(bg)
    for i, (c, n) in enumerate([('B', '2'), ('G', '3'), ('R', '1'), ('Y', '4')]):  # 相手の手札（こちらには表が見える）
        card(cv, 6 + i * 11, 4, 10, 14, face=c, edge=c, fn=lambda L, x, y, w, h, n=n: (L.rect(x + 1, y + 1, w - 2, h - 2, 'p'), L.rect(x + 1, y + 1, w - 2, 3, c), text(L, n, x + 3, y + 6)))
    for i, (c, n) in enumerate([('R', '1'), ('R', '2')]):  # 場に出た花火
        card(cv, 10 + i * 4, 26, 10, 14, fn=lambda L, x, y, w, h, n=n, c=c: (L.rect(x + 1, y + 1, w - 3, 3, c), text(L, n, x + 3, y + 6)))
    for i in range(5):
        put(cv, lambda L, i=i: L.disc(36 + i * 5, 32, 2, 'b', 'B', 'C'))
    for i in range(3):
        put(cv, lambda L, i=i: L.disc(40 + i * 6, 41, 2, 'r', 'R', 'S'))
    return cv

def pandemic(bg):
    """パンデミック：都市を結ぶ地図の上で、病気の広がりを止める（地図は図鑑独自）"""
    cv = Canvas(64, 48, bg, seams=(), grain=())
    if bg:
        put(cv, lambda L: (L.rect(1, 2, 62, 44, 'b'), L.rect(4, 6, 18, 14, 'G'), L.rect(8, 24, 10, 16, 'G'), L.rect(26, 8, 14, 22, 'G'), L.rect(44, 6, 16, 16, 'G'), L.rect(48, 28, 10, 10, 'G')))
    cities = [(10, 12), (14, 30), (32, 14), (34, 26), (50, 12), (54, 32)]
    for (a, b) in [(0, 2), (2, 4), (1, 3), (3, 5), (2, 3), (0, 1)]:
        (x1, y1), (x2, y2) = cities[a], cities[b]
        n = max(abs(x2 - x1), abs(y2 - y1))
        for t in range(n + 1):
            cv.set(round(x1 + (x2 - x1) * t / n), round(y1 + (y2 - y1) * t / n), 'p')
    for i, (x, y) in enumerate(cities):
        put(cv, lambda L, x=x, y=y, i=i: L.rect(x - 1, y - 1, 3, 3, 'R' if i in (2, 5) else 'y'), shadow=0)
    for (x, y) in [(30, 10), (34, 10), (52, 28)]:
        put(cv, lambda L, x=x, y=y: L.rect(x, y, 3, 3, 'R'))  # 病気のキューブ
    put(cv, lambda L: (L.rect(15, 32, 3, 4, 'y'), L.rect(15, 31, 3, 1, 'Y')))  # コマ
    put(cv, lambda L: (L.rect(36, 28, 3, 4, 'l'), L.rect(36, 27, 3, 1, 'L')))
    return cv

def nimmt(bg):
    """ニムト：4つの列にカードを並べ、6枚目を置いたら列を引き取る"""
    cv = table(bg, seams=())
    rows = [['3', '17', '41'], ['8', '22'], ['30', '45', '52', '60', '71'], ['12']]
    for r, row in enumerate(rows):
        for k, n in enumerate(row):
            card(cv, 2 + k * 10, 2 + r * 11, 9, 10, fn=lambda L, x, y, w, h, n=n: (text(L, n, x + 1, y + 2), L.set(x + w - 3, y + 1, 'R')), shadow=0)
    card(cv, 54, 24, 9, 10, face='r', edge='R', fn=lambda L, x, y, w, h: text(L, '74', x + 1, y + 2, 'p'))
    return cv

def dancing(bg):
    """犯人は踊る：手札を交換しながら、だれが犯人カードを持っているかを推理する"""
    cv = table(bg)
    spots = [(26, 2), (4, 18), (48, 18), (26, 34)]
    for (x, y) in spots:
        card(cv, x, y, 12, 12, fn=lambda L, x, y, w, h: back(L, x, y, w - 1, h - 1, 'L', 'l'))
    for (x1, y1, x2, y2) in [(30, 15, 18, 22), (40, 22, 47, 22), (36, 30, 36, 33)]:
        n = max(abs(x2 - x1), abs(y2 - y1))
        for t in range(0, n + 1, 2):
            cv.set(round(x1 + (x2 - x1) * t / n), round(y1 + (y2 - y1) * t / n), 'X')
    card(cv, 26, 17, 12, 14, fn=lambda L, x, y, w, h: mark(L, ['.OOO.', 'O...O', '...O.', '..O..', '.....', '..O..'], x + 3, y + 3, 'R'))
    return cv

def catan(bg):
    """カタン：六角形の土地に道と家を建て、資源を集める"""
    cv = table(bg)
    HEX = ['...OOOO...', '..OccccO..', '.OccccccO.', 'OccccccccO', 'OccccccccO', 'OccccccccO', 'OccccccccO', '.OccccccO.', '..OccccO..', '...OOOO...']
    tiles = [(15, 2, 'G'), (25, 2, 'y'), (35, 2, 'n'), (10, 10, 'S'), (20, 10, 'x'), (30, 10, 'G'), (40, 10, 'y'), (15, 18, 'n'), (25, 18, 'q'), (35, 18, 'S')]
    for (x, y, c) in tiles:
        sprite(cv, [r.replace('c', c) for r in HEX], int(x), y, shadow=0, outline=False)
    for (x, y, c) in [(23, 8, 'R'), (33, 16, 'B')]:  # 家
        put(cv, lambda L, x=x, y=y, c=c: (L.rect(x, y + 1, 4, 3, c), L.set(x + 1, y, c), L.set(x + 2, y, c)))
    put(cv, lambda L: L.rect(26, 9, 5, 1, 'R'))  # 道
    die(cv, 12, 34, 4); die(cv, 26, 35, 2)
    card(cv, 44, 32, 8, 11, face='y', edge='Y'); card(cv, 50, 33, 8, 11, face='S', edge='S')
    return cv

def splendor(bg):
    """宝石の煌き：宝石のチップを集めて、カードを手に入れる（カードは図鑑独自）"""
    cv = table(bg)
    gems = [('p', 'q'), ('b', 'B'), ('g', 'G'), ('r', 'R'), ('O', 'O'), ('y', 'Y')]
    for i, (a, b) in enumerate(gems):
        for s in range(2):
            put(cv, lambda L, i=i, a=a, b=b, s=s: L.disc(6 + i * 10, 40 - s * 2, 4, a, a, b), shadow=0 if s else 1)
    for i, (c, n) in enumerate([('B', '1'), ('G', '2'), ('R', '3'), ('Y', '0')]):
        card(cv, 4 + i * 15, 3, 13, 22, fn=lambda L, x, y, w, h, c=c, n=n: (text(L, n, x + 2, y + 2), mark(L, ['.O.', 'OOO', '.O.'], x + 7, y + 2, c), L.rect(x + 2, y + 12, w - 5, 6, 'q')))
    return cv

GAMES = ['firstorchard', 'orchard', 'animalupon', 'hootowl', 'dobblekids', 'doubutsu', 'shinkei', 'nanja', 'rhino', 'shichi', 'sugoroku',
         'dobble', 'jenga', 'dixitkids', 'blokus', 'ghost', 'vulture', 'cockroach', 'mind', 'ito', 'dixit', 'hanabi', 'pandemic', 'nimmt',
         'dancing', 'catan', 'splendor']

def main():
    from PIL import Image
    fns = globals()
    for gid in GAMES:
        fn = fns[gid]
        img = fn(True).image()
        img.save(os.path.join(OUT, f'{gid}.png'))
        img.save(os.path.join(APP, f'{gid}.png'))
        fn(True).image(4).save(os.path.join(OUT, f'{gid}@4x.png'))
        fn(False).image().save(os.path.join(OUT, f'{gid}_透過.png'))
    json.dump({'colors': PAL, 'count': len(PAL)}, open(os.path.join(OUT, 'palette.json'), 'w'), ensure_ascii=False, indent=1)
    print('ok', len(GAMES), 'games,', len(PAL), 'colors')

if __name__ == '__main__':
    main()
