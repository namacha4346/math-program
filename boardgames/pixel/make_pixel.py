"""育つボードゲーム図鑑：ドット絵の生成

使い方:  python3 boardgames/pixel/make_pixel.py
出力先:  boardgames/pixel/out/
  <名前>.png        原寸（木のテーブルの背景つき）
  <名前>@4x.png     4倍（Nearest Neighbor）確認用
  <名前>_透過.png    透過背景（影なし）
  palette.png / palette.json   使用したカラーパレット
  pixels.json       再編集できるピクセルデータ（スプライト）
  preview.html      原寸と拡大の確認用ページ

―― 制作メモ（指示書の工程1〜3）――
1. 特徴と世界観
   - 世界観：日常。家庭や教室のテーブルで、ボードゲームを囲む時間。
   - 雰囲気：温かい・落ち着いた・少し遊び心。子ども向けアプリにならないよう、色は控えめに。
   - 主役は「遊んでいる様子」。人は図鑑のシンボルの木のコマ（ミープル）で表し、顔は描かない。
   - 実際の商品の絵柄・キャラクターは写さない。
2. 解像度：64×48（4:3）。図鑑のカードが4:3のため、指示書の64×64の横幅を保ったまま縦を48にした。
   コマが12×14ピクセルで、表情を描かずに姿勢で伝えられる大きさ。
3. パレット：木（3段）、紙（3段）、輪郭の焦げ茶、4つの力の色（各3段）、幹（2段）。
   影は黒にせず、緑は青寄り、赤は紫寄り、黄は茶寄り、紙は木の色に寄せて暗くする。
"""
import json
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

W, H = 64, 48

# ===== 3. パレット =====
PAL = {
    # 木のテーブル
    'w': '#E6D5BA', 'v': '#D8C2A0', 'u': '#C2A27C',
    # 紙
    'p': '#FFFBF2', 'q': '#EEE3D0', 'm': '#D3C2A6',
    # 輪郭・文字（黒ではなく焦げ茶）
    'O': '#3B2E27',
    # 緑（人と関わる力）明・中・暗（暗は青寄り）
    'g': '#4DB08D', 'G': '#16876E', 'H': '#0F5A55',
    # 赤（気持ちと付き合う力）明・中・暗（暗は紫寄り）
    'r': '#DD7660', 'R': '#BC4038', 'S': '#7E2E3E',
    # 青（目標に向かう力）
    'b': '#6595D3', 'B': '#3068AE', 'C': '#23447A',
    # 黄（世界をひろげる力）明・中・暗（暗は茶寄り）
    'y': '#DDB24A', 'Y': '#A57C12', 'Z': '#6B4E1B',
    # 木の幹
    'T': '#8A6142', 't': '#5E4030',
}
ORDER = list(PAL.keys())

def rgb(hexs):
    return tuple(int(hexs[i:i + 2], 16) for i in (1, 3, 5)) + (255,)

# ===== 4〜7. スプライト（1文字＝1ピクセル、. は透明）=====
# コマ（人）。l=明 c=中 d=暗 を、色ごとに置き換える。左上から光が当たる。左右は少しだけ非対称。
MEEPLE = [
    '....OOOO....',
    '...OllccO...',
    '...OlcccO...',
    '...OcccdO...',
    '.OOOcccdOOO.',
    'OllccccccddO',
    'OlcccccccddO',
    '.OOOccccdOO.',
    '...OcccccdO.',
    '...OccccddO.',
    '..OcccOcddO.',
    '..OccO.OcdO.',
    '.OccdO.OcddO',
    '.OOOO...OOOO',
]
RAMPS = {'G': 'gGH', 'R': 'rRS', 'B': 'bBC', 'Y': 'yYZ'}

def meeple(color):
    l, c, d = RAMPS[color]
    return [row.replace('l', l).replace('c', c).replace('d', d) for row in MEEPLE]

SPR = {
    # 上面と正面が見えるサイコロ（正面は5の目、上面は1の目）。立体は色の段差で表す
    'die3': [
        '..OOOOOOOO.',
        '.OppppppqO.',
        'OpppOpppqOO',
        'OOOOOOOOOmO',
        'OqqqqqqqqOm',
        'OqOqqqqOqOm',
        'OqqqqqqqqOm',
        'OqqqqOqqqOm',
        'OqqqqqqqqOm',
        'OqOqqqqOqOm',
        'OmmmmmmmmOO',
        '.OOOOOOOOO.',
    ],
    # 果物の木。果物は2×2で、明暗の2色
    'tree': [
        '........OOOOO.........',
        '.....OOOgggGGOO.......',
        '....OggGGGGGGGGO......',
        '...OgGGGGRRGgggGOO....',
        '..OgGGGGGRSgGGGGGGO...',
        '..OGGHHGGGGGGGyYGGGO..',
        '.OgGGbBHGGGGHHYZGGGGO.',
        '.OGgGBCGHHHGGGGGGgGHO.',
        '.OGGgGGGGGGRRGGGgGGHO.',
        'OGGGGHHGGGGRSHHGGGHHHO',
        'OGGyYGGHGGGGGGGHGGGHHO',
        'OGGYZGGGHHGGGbBGHHHHHO',
        '.OGGGGGGGGHHGBCGGHHHHO',
        '.OHGGGGGGGGGGGGGHHHHO.',
        '..OHHGGGGGGGGGHHHHOO..',
        '...OOHHHHHHHHHHOOO....',
        '......OOOOTtOOO.......',
        '.........OTtO.........',
        '.........OTtO.........',
        '.........OTtO.........',
        '........OTTttO........',
        '.......OOOOOOOO.......',
    ],
    # 編みかご
    'basket': [
        '.OOOOOOOOOOOOOO.',
        'OyyyyyyyyyyyyyyO',
        'OYZYZYZYZYZYZYZO',
        '.OYZYZYZYZYZYZO.',
        '.OZYZYZYZYZYZYO.',
        '..OYZYZYZYZYZO..',
        '..OZZZZZZZZZZO..',
        '...OOOOOOOOOO...',
    ],
    'fruitR': ['.OO.', 'OrRO', 'ORSO', '.OO.'],
    'fruitY': ['.OO.', 'OyYO', 'OYZO', '.OO.'],
    'fruitB': ['.OO.', 'ObBO', 'OBCO', '.OO.'],
    # カード（裏に「？」を描く前の地）
    'card': [
        '.OOOOOOOOOO.',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OppppppppqqO',
        'OqqqqqqqqmmO',
        '.OOOOOOOOOO.',
    ],
}
for col in 'GRBY':
    SPR['meeple' + col] = meeple(col)

# ドット文字（5×7。吹き出しの中だけに使う）
GLYPH = {
    'カ': ['..O..', 'OOOOO', '..O.O', '.O..O', '.O..O', 'O...O', '..OO.'],
    'レ': ['O....', 'O....', 'O....', 'O....', 'O...O', 'O..O.', 'OOO..'],
    'ー': ['.....', '.....', '.....', 'OOOOO', '.....', '.....', '.....'],
    'ゼ': ['.O.O.O', '.O....', 'OOOOO.', '.O..O.', '.O.O..', '.O....', '..OOO.'],
    'リ': ['O...O', 'O...O', 'O...O', 'O...O', '....O', '...O.', '..O..'],
    '？': ['.OOO.', 'O...O', '....O', '...O.', '..O..', '.....', '..O..'],
}

# ===== 描画の道具 =====
class Canvas:
    def __init__(self, bg=True):
        self.px = [[None] * W for _ in range(H)]
        if bg:
            self.table()

    def set(self, x, y, ch):
        if 0 <= x < W and 0 <= y < H and ch != '.':
            self.px[y][x] = ch

    def table(self):
        for y in range(H):
            for x in range(W):
                self.px[y][x] = 'w'
        # 板の継ぎ目（2本）と、意図して置いた短い木目だけ。ランダムなノイズは使わない
        for x in range(W):
            self.px[15][x] = 'v'
            self.px[33][x] = 'v'
        for (x, y, n) in [(5, 7, 6), (40, 4, 5), (22, 24, 7), (50, 27, 4), (9, 40, 5), (34, 42, 6)]:
            for i in range(n):
                self.px[y][x + i] = 'v'

    def sprite(self, rows, x, y, shadow=True):
        if shadow:  # 右下に1ピクセルずらした影で、テーブルに置かれている感じを出す
            for j, row in enumerate(rows):
                for i, ch in enumerate(row):
                    if ch != '.' and self.px[y + j + 1][min(W - 1, x + i + 1)] in ('w', 'v'):
                        self.set(x + i + 1, y + j + 1, 'u')
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                self.set(x + i, y + j, ch)

    def rect(self, x, y, w, h, fill, outline='O', light=None, dark=None):
        for j in range(h):
            for i in range(w):
                edge = i in (0, w - 1) or j in (0, h - 1)
                ch = outline if edge else fill
                if not edge and light and j == 1:
                    ch = light
                if not edge and dark and (j == h - 2 or i == w - 2):
                    ch = dark
                self.set(x + i, y + j, ch)

    def text(self, s, x, y):
        cx = x
        for c in s:
            g = GLYPH[c]
            for j, row in enumerate(g):
                for i, ch in enumerate(row):
                    if ch == 'O':
                        self.set(cx + i, y + j, 'O')
            cx += len(g[0]) + 1

    def bubble(self, x, y, w, h, tail_x, tail_dir=1):
        # 角を1ピクセル落とした吹き出し。しっぽは下向き
        for j in range(h):
            for i in range(w):
                corner = (i in (0, w - 1)) and (j in (0, h - 1))
                if corner:
                    continue
                edge = i in (0, w - 1) or j in (0, h - 1) or (i in (1, w - 2) and j in (1, h - 2) and False)
                self.set(x + i, y + j, 'O' if edge else 'p')
        for (dx, dy) in [(0, 0), (1, 0), (0, 1)]:
            pass
        # しっぽ（3段）
        self.set(tail_x, y + h - 1, 'p'); self.set(tail_x + tail_dir, y + h - 1, 'p')
        self.set(tail_x - tail_dir, y + h - 1, 'O') if False else None
        self.set(tail_x, y + h, 'O'); self.set(tail_x + tail_dir, y + h, 'p'); self.set(tail_x + 2 * tail_dir, y + h, 'O')
        self.set(tail_x + tail_dir, y + h + 1, 'O'); self.set(tail_x + 2 * tail_dir, y + h + 1, 'O')

    def image(self, scale=1):
        img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for y in range(H):
            for x in range(W):
                ch = self.px[y][x]
                if ch:
                    img.putpixel((x, y), rgb(PAL[ch]))
        if scale > 1:
            img = img.resize((W * scale, H * scale), Image.NEAREST)
        return img


# ===== 場面 =====
def scene_orchard(bg=True):
    """果樹園：実った木から果物を取り、かごに集める。サイコロの目で取る色が決まる"""
    c = Canvas(bg)
    c.sprite(SPR['tree'], 3, 6, shadow=bg)
    c.sprite(SPR['basket'], 27, 33, shadow=bg)
    c.sprite(SPR['fruitR'], 30, 30, shadow=False)
    c.sprite(SPR['fruitY'], 34, 31, shadow=False)
    c.sprite(SPR['fruitB'], 38, 30, shadow=False)
    c.sprite(SPR['die3'], 49, 6, shadow=bg)
    c.sprite(SPR['meepleG'], 47, 27, shadow=bg)
    return c

def scene_jenga(bg=True):
    """ジェンガ：タワーの途中から1本抜き、いちばん上に積もうとしている"""
    c = Canvas(bg)
    # タワー全体の外形だけを焦げ茶で囲み、段の継ぎ目は暗い紙色で引く（線が主張しすぎないように）
    x0, top, tw, layers, lh = 21, 10, 18, 8, 4
    bottom = top + layers * lh
    if bg:  # 右と下の影
        for y in range(top + 1, bottom + 2):
            c.set(x0 + tw, y, 'u')
        for x in range(x0 + 1, x0 + tw + 1):
            c.set(x, bottom + 1, 'u')
    for y in range(top, bottom + 1):
        for x in range(x0, x0 + tw):
            c.set(x, y, 'O' if x in (x0, x0 + tw - 1) or y in (top, bottom) else 'q')
    for L in range(layers):
        y = top + L * lh
        if L:  # 段の継ぎ目
            for x in range(x0 + 1, x0 + tw - 1):
                c.set(x, y, 'm')
        for x in range(x0 + 1, x0 + tw - 1):  # 各段の上の明るい面
            c.set(x, y + 1, 'p')
        if L % 2 == 1:  # 端が3つ見える段。ブロックの間に縦の継ぎ目
            for k in (1, 2):
                for yy in range(y + 1, y + lh):
                    c.set(x0 + k * 6 - 1, yy, 'm')
    # 1本抜いたあとの穴（奥の暗がり）
    hy = top + 3 * lh
    for yy in range(hy + 1, hy + lh):
        for x in range(x0 + 6, x0 + 11):
            c.set(x, yy, 't' if yy > hy + 1 else 'O')
    # 抜いたブロック（青）と、いちばん上に置こうとしているブロック
    c.rect(43, 22, 17, 5, 'B', light='b', dark='C')
    c.rect(22, 2, 16, 5, 'B', light='b', dark='C')
    c.sprite(SPR['meepleR'], 5, 28, shadow=bg)
    return c

def scene_ito(bg=True):
    """ito：自分の数字の大きさを、お題に合わせた言葉で伝え合う"""
    c = Canvas(bg)
    c.bubble(2, 3, 23, 11, tail_x=9, tail_dir=1)
    c.text('カレー', 5, 5)
    c.bubble(37, 6, 25, 11, tail_x=52, tail_dir=-1)
    c.text('ゼリー', 39, 8)
    c.sprite(SPR['meepleG'], 5, 27, shadow=bg)
    c.sprite(SPR['meepleR'], 47, 28, shadow=bg)
    c.sprite(SPR['card'], 26, 26, shadow=bg)
    c.text('？', 29, 31)
    return c

SCENES = {'果樹園': scene_orchard, 'ジェンガ': scene_jenga, 'ito': scene_ito}


def main():
    for name, fn in SCENES.items():
        fn(True).image().save(os.path.join(OUT, f'{name}.png'))
        fn(True).image(4).save(os.path.join(OUT, f'{name}@4x.png'))
        fn(False).image().save(os.path.join(OUT, f'{name}_透過.png'))
    # パレット
    sw = 12
    pimg = Image.new('RGBA', (sw * len(ORDER), sw), (0, 0, 0, 0))
    for i, k in enumerate(ORDER):
        for y in range(sw):
            for x in range(sw):
                pimg.putpixel((i * sw + x, y), rgb(PAL[k]))
    pimg.resize((pimg.width * 4, pimg.height * 4), Image.NEAREST).save(os.path.join(OUT, 'palette.png'))
    json.dump({'colors': PAL, 'count': len(PAL)}, open(os.path.join(OUT, 'palette.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump({'size': [W, H], 'sprites': SPR, 'glyphs': GLYPH}, open(os.path.join(OUT, 'pixels.json'), 'w'), ensure_ascii=False, indent=1)
    # プレビュー
    cells = ''.join(
        f'<figure><figcaption>{n}</figcaption><div class="row"><img src="{n}.png" width="64" height="48" alt="{n}（原寸）">'
        f'<img src="{n}@4x.png" width="256" height="192" alt="{n}（4倍）"><img class="t" src="{n}_透過.png" width="256" height="192" alt="{n}（透過）"></div></figure>'
        for n in SCENES)
    html = f'''<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>ドット絵プレビュー</title>
<style>body{{font-family:sans-serif;background:#f6f3ec;color:#302b26;padding:20px}}img{{image-rendering:pixelated;margin-right:16px;vertical-align:top}}
.t{{background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/16px 16px}}figure{{margin:0 0 24px}}figcaption{{font-weight:700;margin-bottom:6px}}</style></head>
<body><h1>ドット絵プレビュー（原寸／4倍／透過）</h1>{cells}<h2>パレット（{len(PAL)}色）</h2><img src="palette.png" alt="パレット"></body></html>'''
    open(os.path.join(OUT, 'preview.html'), 'w', encoding='utf-8').write(html)
    print('ok', len(PAL), 'colors')


if __name__ == '__main__':
    main()
