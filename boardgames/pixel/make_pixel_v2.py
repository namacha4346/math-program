"""育つボードゲーム図鑑：ドット絵の原案 第2弾（本物の部品に近づけた案）

使い方:  python3 boardgames/pixel/make_pixel_v2.py
出力先:  boardgames/pixel/out/v2/

―― 制作メモ（指示書の工程1〜3）――
1. 特徴の整理（本物に近づける範囲）
   - 近づけるもの：部品の実際の形・材質・数・置き方、遊んでいる手元。
     ジェンガ … 塗装のない木のブロック、1段3本を交互に直交させて積む、途中から1本を押し出す。
     果樹園   … 4種類の果物の木（りんご・洋なし・さくらんぼ・プラム）、まん中のかご、
                 カラスのパズル（9ピース）、色の面のあるサイコロ。
     ito      … 1〜100の数字カード、お題に合わせた言葉、小さい順に並べる。
   - 写さないもの：箱絵、ロゴ、キャラクター、カード裏の絵柄（権利のため）。
2. 解像度：案B＝64×48（図鑑のカード用、4:3）。案C＝128×96（ゲーム詳細の大きな図版用。指示書の128の横幅で4:3）。
3. パレット：第1弾の21色に、白木（3段）・肌（3段）・洋なし（2段）・プラム（2段）を追加した31色。
   どれも「本物の材質」を表すのに必要な色だけを足した。影は黒にせず色相をずらす。
"""
import json, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out', 'v2')
os.makedirs(OUT, exist_ok=True)

PAL = {
    # テーブル（くるみ材）
    'w': '#E6D5BA', 'v': '#D8C2A0', 'u': '#C2A27C',
    # 紙
    'p': '#FFFBF2', 'q': '#EEE3D0', 'm': '#D3C2A6',
    'O': '#3B2E27',
    'g': '#4DB08D', 'G': '#16876E', 'H': '#0F5A55',
    'r': '#DD7660', 'R': '#BC4038', 'S': '#7E2E3E',
    'b': '#6595D3', 'B': '#3068AE', 'C': '#23447A',
    'y': '#DDB24A', 'Y': '#A57C12', 'Z': '#6B4E1B',
    'T': '#8A6142', 't': '#5E4030',
    # 白木（ジェンガのブロック）明・中・暗
    '1': '#F4E4C1', '2': '#E2C795', '3': '#B98F5B',
    # 肌（手元）明・中・暗（暗は赤寄り）
    'k': '#F3CFAE', 'h': '#DFA883', 'j': '#AE6F57',
    # 洋なし（黄緑）・プラム（紫）
    'n': '#C9C463', 'N': '#8E8E34',
    'l': '#8A5C9E', 'L': '#563A6E',
}

def rgb(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


class Layer:
    """1つの物を描く下書き。描き終えたら外形に輪郭をつけ、影と一緒にキャンバスへ置く"""
    def __init__(self):
        self.px = {}

    def set(self, x, y, c):
        self.px[(x, y)] = c

    def rect(self, x, y, w, h, c):
        for j in range(h):
            for i in range(w):
                self.set(x + i, y + j, c)

    def disc(self, cx, cy, r, light, mid, dark, hi=None):
        # 円は中心からの距離でピクセルを選ぶ（アンチエイリアスなし）。左上が明るく、右下が暗い
        for y in range(cy - r, cy + r + 1):
            for x in range(cx - r, cx + r + 1):
                dx, dy = x - cx, y - cy
                if dx * dx + dy * dy <= r * r + r * 0.6:
                    s = dx + dy
                    c = light if s < -r * 0.6 else dark if s > r * 0.55 else mid
                    self.set(x, y, c)
        if hi and r >= 3:
            self.set(cx - r // 2, cy - r // 2, hi)

    def sprite(self, rows, x, y):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch != '.':
                    self.set(x + i, y + j, ch)

    def outline(self, color='O', skip=()):
        out = {}
        for (x, y) in list(self.px):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                n = (x + dx, y + dy)
                if n not in self.px and n not in out:
                    out[n] = color
        for k, v in out.items():
            if k not in skip:
                self.px[k] = v
        return self


class Canvas:
    def __init__(self, w, h, bg=True, seams=(), grain=()):
        self.w, self.h = w, h
        self.px = [[None] * w for _ in range(h)]
        self.bg = bg
        if bg:
            for y in range(h):
                for x in range(w):
                    self.px[y][x] = 'w'
            for sy in seams:
                for x in range(w):
                    self.px[sy][x] = 'v'
            for (x, y, n) in grain:
                for i in range(n):
                    if 0 <= x + i < w:
                        self.px[y][x + i] = 'v'

    def set(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[y][x] = c

    def put(self, layer, shadow=1):
        if self.bg and shadow:
            for (x, y) in layer.px:
                sx, sy = x + shadow, y + shadow
                if 0 <= sx < self.w and 0 <= sy < self.h and self.px[sy][sx] in ('w', 'v') and (sx, sy) not in layer.px:
                    self.px[sy][sx] = 'u'
        for (x, y), c in layer.px.items():
            self.set(x, y, c)

    def image(self, scale=1):
        img = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        for y in range(self.h):
            for x in range(self.w):
                if self.px[y][x]:
                    img.putpixel((x, y), rgb(PAL[self.px[y][x]]))
        return img.resize((self.w * scale, self.h * scale), Image.NEAREST) if scale > 1 else img


# ===== 文字（5×7のかな・3×5の数字）=====
GLYPH = {
    'カ': ['..O..', 'OOOOO', '..O.O', '.O..O', '.O..O', 'O...O', '..OO.'],
    'レ': ['O....', 'O....', 'O....', 'O....', 'O...O', 'O..O.', 'OOO..'],
    'ー': ['.....', '.....', '.....', 'OOOOO', '.....', '.....', '.....'],
    'ゼ': ['.O.O.O', '.O....', 'OOOOO.', '.O..O.', '.O.O..', '.O....', '..OOO.'],
    'リ': ['O...O', 'O...O', 'O...O', 'O...O', '....O', '...O.', '..O..'],
    'ア': ['OOOOO', '....O', '..OO.', '..O..', '..O..', '.O...', 'O....'],
    'イ': ['....O', '...O.', '..OO.', '.O.O.', '...O.', '...O.', '...O.'],
    'ス': ['OOOOO', '....O', '...O.', '..O..', '.O.O.', 'O...O', '.....'],
}
DIGIT = {
    '0': ['OOO', 'O.O', 'O.O', 'O.O', 'OOO'], '1': ['.O.', 'OO.', '.O.', '.O.', 'OOO'],
    '2': ['OOO', '..O', 'OOO', 'O..', 'OOO'], '3': ['OOO', '..O', '.OO', '..O', 'OOO'],
    '4': ['O.O', 'O.O', 'OOO', '..O', '..O'], '5': ['OOO', 'O..', 'OOO', '..O', 'OOO'],
    '6': ['OOO', 'O..', 'OOO', 'O.O', 'OOO'], '7': ['OOO', '..O', '.O.', '.O.', '.O.'],
    '8': ['OOO', 'O.O', 'OOO', 'O.O', 'OOO'], '9': ['OOO', 'O.O', 'OOO', '..O', 'OOO'],
}

def text(target, s, x, y, color='O'):
    cx = x
    for ch in s:
        g = GLYPH.get(ch) or DIGIT[ch]
        for j, row in enumerate(g):
            for i, c in enumerate(row):
                if c == 'O':
                    target.set(cx + i, y + j, color)
        cx += len(g[0]) + 1

def bubble(cv, x, y, w, h, tail, d=1):
    L = Layer()
    L.rect(x + 1, y, w - 2, h, 'p'); L.rect(x, y + 1, w, h - 2, 'p')
    L.set(tail, y + h, 'p'); L.set(tail + d, y + h, 'p'); L.set(tail + d, y + h + 1, 'p')
    L.outline()
    cv.put(L, shadow=1)

# ===== 部品 =====
HAND_PINCH = [  # 下から伸びる右手。人さし指をのばし、ほかの指は軽く曲げる。爪は明るい1ピクセル
    '....OO......',
    '...OkkO.....',
    '...OkhO.....',
    '...OkhO.OO..',
    '.OOOkhOOkkO.',
    'OkkOkhOkkhO.',
    'OkhOkhhkhhO.',
    'OkhhkhhhhjO.',
    'OkhhhhhhhjO.',
    '.OhhhhhhhjO.',
    '.OhhhhhhjjO.',
    '..OhhhhhjO..',
    '..OhhhhhjO..',
    '..OhhhhjjO..',
]
HAND_PUSH = [  # 右から伸びて、指先でブロックを押す手
    '....OOOOOOO....',
    '.OOOkkkkkkkO...',
    'OkkkhhhhhhhhO..',
    '.OOOOOOhhhhhhO.',
    '....OkkhhhhhhjO',
    '....OkhhhhhhhjO',
    '.....OhhhhhhjjO',
    '......OhhhhhjjO',
    '.......OOOjjjO.',
]

def birch_block_long(L, x, y, w, h):
    """長い面が見える白木のブロック：上の縁が明るく、下が暗い。木目は短い線を2本だけ"""
    L.rect(x, y, w, h, '2')
    for i in range(w):
        L.set(x + i, y, '1')
        L.set(x + i, y + h - 1, '3')
    if w > 8 and h > 3:
        for i in range(3):
            L.set(x + 3 + i, y + 1 + h // 3, '3')
        for i in range(2):
            L.set(x + w - 6 + i, y + h - 2, '1')

def birch_block_end(L, x, y, w, h):
    """端（木口）が見えるブロック：年輪のかわりに、中央に暗い点を1つ"""
    L.rect(x, y, w, h, '2')
    for i in range(w):
        L.set(x + i, y, '1')
    for j in range(h):
        L.set(x + w - 1, y + j, '3')
    L.set(x + w // 2 - 1, y + h // 2, '3')


# ===== 案B（64×48）=====
def jenga_b(bg=True):
    """ジェンガ：本物と同じく白木のブロックを1段3本、交互に積む。中段から1本を押し出している"""
    cv = Canvas(64, 48, bg, seams=(15, 33), grain=((5, 7, 6), (45, 5, 5), (8, 40, 5), (40, 42, 6)))
    L = Layer()
    x0, top, layers, lh, tw = 22, 7, 10, 4, 18
    for k in range(layers):
        y = top + (layers - 1 - k) * lh
        if k % 2 == 0:
            birch_block_long(L, x0, y, tw, lh)
            for i in range(tw):
                L.set(x0 + i, y + lh - 1, '3')
        else:
            for b in range(3):
                if k == 5 and b == 1:
                    for j in range(lh):
                        for i in range(6):
                            L.set(x0 + b * 6 + i, y + j, 't' if j else 'O')
                    continue
                birch_block_end(L, x0 + b * 6, y, 6, lh)
    L.outline()
    cv.put(L)
    # 押し出したブロック（中段の穴から右へ半分）
    P = Layer(); birch_block_long(P, 40, top + (layers - 1 - 5) * lh, 14, lh); P.outline(); cv.put(P)
    # いちばん上に置きかけのブロック（少し傾ける＝1段ずらし）
    Q = Layer(); birch_block_long(Q, 24, 1, 16, 4); Q.outline(); cv.put(Q)
    return cv

def orchard_b(bg=True):
    """果樹園：4種類の果物の木、まん中のかご、カラスのパズル、色の面のサイコロ"""
    cv = Canvas(64, 48, bg, seams=(), grain=())
    if bg:  # ゲーム盤（草地）を敷く
        B = Layer(); B.rect(2, 3, 44, 42, 'g')
        for x in range(2, 46):
            B.set(x, 44, 'G')
        for y in range(3, 45):
            B.set(45, y, 'G')
        B.outline(); cv.put(B)
    fruits = [('r', 'R', 'S', 'apple'), ('n', 'n', 'N', 'pear'), ('R', 'S', 'S', 'cherry'), ('l', 'l', 'L', 'plum')]
    spots = [(12, 12), (36, 12), (12, 34), (36, 34)]
    for (cx, cy), (fl, fm, fd, kind) in zip(spots, fruits):
        T = Layer(); T.disc(cx, cy, 7, 'g', 'G', 'H')
        T.rect(cx - 1, cy + 7, 2, 2, 'T')
        for (dx, dy) in [(-3, -3), (2, -2), (-1, 2), (3, 3)]:
            if kind == 'cherry':
                T.set(cx + dx, cy + dy, fm); T.set(cx + dx + 1, cy + dy, fm); T.set(cx + dx, cy + dy - 1, 'H')
            else:
                T.set(cx + dx, cy + dy, fl); T.set(cx + dx + 1, cy + dy, fm); T.set(cx + dx, cy + dy + 1, fm); T.set(cx + dx + 1, cy + dy + 1, fd)
        T.outline(); cv.put(T)
    K = Layer()  # かご
    K.rect(19, 21, 10, 6, 'Y')
    for i in range(10):
        K.set(19 + i, 21, 'y')
        if i % 2:
            K.set(19 + i, 23, 'Z'); K.set(19 + i, 25, 'Z')
    K.outline(); cv.put(K)
    P = Layer()  # カラスのパズル（3×3のうち5枚がそろったところ）
    for (i, j) in [(0, 0), (1, 0), (0, 1), (1, 1), (2, 1)]:
        P.rect(49 + i * 4, 4 + j * 4, 4, 4, 'q')
    crow = ['..OO.....', '.OOOO..OO', 'OOOOOOOO.', '..OOOOOO.', '...O..O..']
    P.sprite(crow, 50, 6)
    P.outline(); cv.put(P)
    D = Layer()  # 色の面のサイコロ（上面：赤、正面：緑、右側面：青）。斜め上から見た立方体
    obox(D, 50, 33, 8, 8, 3, 'r', 'G', 'C', lambda Lr, x, y, w, h: [Lr.set(x + i, y + h - 1, 'H') for i in range(w)])
    D.outline(); cv.put(D)
    return cv

def ito_b(bg=True):
    """ito：1〜100の数字カード。言葉を手がかりに、小さい順に並べていく"""
    cv = Canvas(64, 48, bg, seams=(33,), grain=((40, 40, 6), (6, 42, 5)))
    bubble(cv, 2, 2, 23, 11, tail=12, d=1)
    text(cv, 'カレー', 5, 4)
    for i, n in enumerate(['12', '35', '68']):
        C = Layer(); C.rect(4 + i * 14, 22, 11, 15, 'p')
        for j in range(15):
            C.set(4 + i * 14 + 10, 22 + j, 'q')
        C.outline(); cv.put(C)
        text(cv, n, 6 + i * 14, 27)
    # 次に出すカード（裏向き）と、それを持つ手
    C = Layer(); C.rect(48, 14, 11, 15, 'B')
    for j in range(15):
        C.set(58, 14 + j, 'C')
    C.rect(50, 16, 7, 11, 'b'); C.rect(51, 17, 5, 9, 'B')
    C.outline(); cv.put(C)
    H = Layer(); H.sprite(HAND_PINCH, 47, 29); cv.put(H, shadow=0)
    return cv


# ===== 案C（128×96、斜め上から）=====
def obox(L, x, y, w, h, d, top, front, side, front_fn=None):
    """斜め上から見た箱（斜投影）。正面は (x,y) から w×h、奥行き d ピクセルぶん上面と右側面が見える"""
    for k in range(1, d + 1):
        for i in range(w):
            L.set(x + i + k, y - k, top)
        for j in range(h):
            L.set(x + w - 1 + k, y + j - k + 1, side)
    L.rect(x, y, w, h, front)
    if front_fn:
        front_fn(L, x, y, w, h)

def jenga_c(bg=True):
    cv = Canvas(128, 96, bg, seams=(30, 66), grain=((8, 14, 9), (90, 10, 8), (12, 80, 10), (96, 86, 7), (60, 48, 6)))
    L = Layer()
    x0, base, layers, lh, tw, d = 44, 86, 12, 5, 30, 10
    for k in range(layers):
        y = base - (k + 1) * lh
        if k % 2 == 0:  # 長い面
            def f(Lr, x, y, w, h):
                for i in range(w):
                    Lr.set(x + i, y, '1'); Lr.set(x + i, y + h - 1, '3')
                # 長い1本の面だとわかるよう、縦の区切りは入れず、細長い木目を1本だけ
                for i in range(3, w - 9):
                    Lr.set(x + i, y + 2, '2')
            obox(L, x0, y, tw, lh, d if k == layers - 1 else 0, '1', '1', '3', f)
            for j in range(lh):  # 右側面（3本の木口）
                for kk in range(d):
                    L.set(x0 + tw + kk, y + j - kk, '3' if (kk % 4 == 3) else '2')
        else:  # 3本の木口
            for b in range(3):
                bx = x0 + b * 10
                if k == 6 and b == 1:
                    L.rect(bx, y, 10, lh, 't'); L.rect(bx, y, 10, 1, 'O')
                    continue
                L.rect(bx, y, 10, lh, '2')
                for i in range(10):
                    L.set(bx + i, y, '1')
                for j in range(lh):
                    L.set(bx + 9, y + j, '3')
                L.set(bx + 4, y + 2, '3')
            for j in range(lh):  # 右側面（長い面）
                for kk in range(d):
                    L.set(x0 + tw + kk, y + j - kk, '2' if j else '1')
            if k == layers - 1:
                for kk in range(1, d + 1):
                    for i in range(tw):
                        L.set(x0 + i + kk, y - kk, '1')
    L.outline(); cv.put(L)
    # 押し出したブロック（右へ）と、押している指
    P = Layer()
    y6 = base - 7 * lh
    obox(P, 78, y6, 26, lh, 3, '1', '2', '3', lambda Lr, x, y, w, h: [Lr.set(x + i, y + h - 1, '3') for i in range(w)])
    P.outline(); cv.put(P)
    H = Layer()
    H.sprite(HAND_PUSH, 104, y6 - 2); cv.put(H, shadow=0)
    # 置きかけのブロック
    Q = Layer(); obox(Q, 50, 14, 30, lh, 6, '1', '2', '3'); Q.outline(); cv.put(Q)
    return cv

def orchard_c(bg=True):
    cv = Canvas(128, 96, bg, seams=(), grain=((100, 80, 10), (106, 90, 8)))
    if bg:  # 草地の盤（少し斜めから。手前に厚み）
        B = Layer(); B.rect(4, 6, 92, 80, 'g'); B.rect(4, 86, 92, 3, 'G')
        for (x, y) in [(20, 30), (70, 22), (48, 60), (16, 70), (80, 72), (40, 14)]:
            B.set(x, y, 'G'); B.set(x + 1, y, 'G')
        B.outline(); cv.put(B)
    kinds = [('apple', 'r', 'R', 'S'), ('pear', 'n', 'n', 'N'), ('cherry', 'R', 'R', 'S'), ('plum', 'l', 'l', 'L')]
    spots = [(24, 24), (76, 24), (24, 64), (76, 64)]
    for (cx, cy), (kind, fl, fm, fd) in zip(spots, kinds):
        T = Layer(); T.disc(cx, cy, 14, 'g', 'G', 'H')
        for (dx, dy, c) in [(-9, 3, 'H'), (-8, 4, 'H'), (-7, 4, 'H'), (5, -8, 'H'), (6, -7, 'H'), (7, -7, 'H'), (1, 7, 'H'), (2, 7, 'H'), (3, 6, 'H'),
                            (-10, -4, 'g'), (-9, -5, 'g'), (-3, -11, 'g'), (-2, -11, 'g'), (8, 0, 'g'), (9, -1, 'g')]:
            T.set(cx + dx, cy + dy, c)
        for (dx, dy) in [(-7, -6), (0, -9), (6, -4), (-4, 1), (3, 4), (8, 3), (-8, 5), (0, 9)]:
            if kind == 'cherry':
                for (a, b) in [(0, 0), (2, 0)]:
                    T.set(cx + dx + a, cy + dy + b, fm); T.set(cx + dx + a, cy + dy + b + 1, fd)
                T.set(cx + dx + 1, cy + dy - 1, 'H')
            elif kind == 'pear':
                T.set(cx + dx, cy + dy - 1, fl); T.rect(cx + dx - 1, cy + dy, 3, 2, fm); T.set(cx + dx + 1, cy + dy + 1, fd)
            else:
                T.rect(cx + dx, cy + dy, 3, 3, fm); T.set(cx + dx, cy + dy, fl); T.set(cx + dx + 2, cy + dy + 2, fd)
        T.outline(); cv.put(T)
    K = Layer()  # かご（編み目）
    K.rect(40, 38, 20, 12, 'Y')
    for i in range(20):
        K.set(40 + i, 38, 'y'); K.set(40 + i, 39, 'y')
        for j in range(3):
            if (i + j) % 3 == 0:
                K.set(40 + i, 42 + j * 2, 'Z')
    for (fx, fy, c1, c2) in [(44, 35, 'r', 'R'), (50, 34, 'n', 'N'), (55, 35, 'l', 'L')]:
        K.rect(fx, fy, 3, 3, c1); K.set(fx + 2, fy + 2, c2)
    K.outline(); cv.put(K)
    P = Layer()  # カラスのパズル
    for (i, j) in [(0, 0), (1, 0), (2, 0), (0, 1), (1, 1), (0, 2)]:
        P.rect(101 + i * 8, 8 + j * 8, 8, 8, 'q')
        for t in range(8):
            P.set(101 + i * 8 + 7, 8 + j * 8 + t, 'm'); P.set(101 + i * 8 + t, 8 + j * 8 + 7, 'm')
    crow = ['....OOO....', '...OOOOO.OO', 'OOOOOOOOOO.', '..OOOOOOOO.', '...OOOOOO..', '....O..O...']
    P.sprite(crow, 103, 12)
    P.outline(); cv.put(P)
    D = Layer()  # 色の面のサイコロ
    obox(D, 104, 48, 12, 12, 5, 'r', 'B', 'C', lambda Lr, x, y, w, h: [Lr.set(x + i, y + h - 1, 'C') for i in range(w)])
    D.outline(); cv.put(D)
    H = Layer(); H.sprite(HAND_PINCH, 58, 74)  # 果物に手をのばす
    cv.put(H, shadow=0)
    return cv

def ito_c(bg=True):
    cv = Canvas(128, 96, bg, seams=(40, 78), grain=((10, 20, 8), (96, 26, 7), (50, 88, 9)))
    bubble(cv, 4, 4, 30, 13, tail=16, d=1); text(cv, 'カレー', 9, 7)
    bubble(cv, 82, 6, 30, 13, tail=96, d=-1); text(cv, 'ゼリー', 86, 9)
    bubble(cv, 46, 2, 30, 13, tail=58, d=1); text(cv, 'アイス', 50, 5)
    # 机のまん中：小さい順に並んだカード
    for i, n in enumerate(['12', '35', '68']):
        C = Layer(); obox(C, 22 + i * 22, 42, 16, 24, 1, 'q', 'p', 'm')
        C.outline(); cv.put(C)
        text(cv, n, 27 + i * 22, 51)
    # 次に出すカード（裏向き）と手
    C = Layer(); obox(C, 92, 38, 16, 24, 1, 'C', 'B', 'C', lambda Lr, x, y, w, h: (Lr.rect(x + 2, y + 2, w - 4, h - 4, 'b'), Lr.rect(x + 4, y + 4, w - 8, h - 8, 'B')))
    C.outline(); cv.put(C)
    H = Layer(); H.sprite(HAND_PINCH, 95, 60); cv.put(H, shadow=0)
    # 手前の、それぞれの手札（裏向き）
    for (x, c1, c2) in [(10, 'G', 'H'), (40, 'R', 'S'), (66, 'Y', 'Z')]:
        C = Layer(); obox(C, x, 78, 16, 8, 1, c2, c1, c2); C.outline(); cv.put(C)
    return cv


SCENES = {
    'ジェンガ_案B': jenga_b, 'ジェンガ_案C': jenga_c,
    '果樹園_案B': orchard_b, '果樹園_案C': orchard_c,
    'ito_案B': ito_b, 'ito_案C': ito_c,
}

def main():
    for name, fn in SCENES.items():
        fn(True).image().save(os.path.join(OUT, f'{name}.png'))
        fn(True).image(4).save(os.path.join(OUT, f'{name}@4x.png'))
        fn(False).image().save(os.path.join(OUT, f'{name}_透過.png'))
    json.dump({'colors': PAL, 'count': len(PAL)}, open(os.path.join(OUT, 'palette.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump({'hand': HAND_PINCH, 'glyphs': GLYPH, 'digits': DIGIT}, open(os.path.join(OUT, 'pixels.json'), 'w'), ensure_ascii=False, indent=1)
    sw = 12
    pimg = Image.new('RGBA', (sw * len(PAL), sw))
    for i, c in enumerate(PAL.values()):
        for y in range(sw):
            for x in range(sw):
                pimg.putpixel((i * sw + x, y), rgb(c))
    pimg.resize((pimg.width * 3, pimg.height * 3), Image.NEAREST).save(os.path.join(OUT, 'palette.png'))
    print('ok', len(PAL), 'colors')

if __name__ == '__main__':
    main()
