"""군도 색인: 섬 도감 카드 4장과 교실 포스터를 그립니다.
실행: python3 art/generate.py  (Playwright + Chrome 필요, 결과는 assets/ 에 저장)
"""
import math, os, random, sys, io
import qrcode, qrcode.image.svg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = sys.argv[1] if len(sys.argv) > 1 else '/tmp/skills-cd/skills/canvas-design/canvas-fonts'
OUT = os.path.join(ROOT, 'assets', 'cards')
os.makedirs(OUT, exist_ok=True)

INK, PAPER, LAND, SUN = '#1f1b4d', '#edf1f6', '#f9fbfd', '#ffc83d'
SITE = 'https://gritdongho-sudo.github.io/digital-literacy/'

ISLANDS = [
    dict(id='news', no='01', name='가짜뉴스 탐정', badge='팩트체커', color='#3d6bff', seed=11, coord='37.0142 N  127.0391 E'),
    dict(id='footprint', no='02', name='디지털 발자국 찾기', badge='프라이버시 가디언', color='#18b87a', seed=23, coord='36.8820 N  127.2215 E'),
    dict(id='phishing', no='03', name='수상한 문자함', badge='스미싱 방패', color='#ff7a2f', seed=37, coord='37.1907 N  127.4473 E'),
    dict(id='ai', no='04', name='AI 조수와 과제', badge='AI 검수관', color='#9b5cff', seed=53, coord='36.9561 N  127.6608 E'),
]


def shape(seed):
    rnd = random.Random(seed)
    ph = [rnd.uniform(0, 6.283) for _ in range(4)]
    amp = [rnd.uniform(.06, .1), rnd.uniform(.04, .06), rnd.uniform(.02, .035), rnd.uniform(.01, .02)]
    def r(t, s, R, k=0):
        wob = 1 + amp[0] * math.sin(2 * t + ph[0]) + amp[1] * math.sin(3 * t + ph[1] + k * .35) + amp[2] * math.sin(5 * t + ph[2] - k * .2) + amp[3] * math.sin(9 * t + ph[3])
        return R * s * wob
    return r


def ring(cx, cy, R, r, s, k=0, n=260):
    pts = []
    for i in range(n):
        t = i / n * 2 * math.pi
        rr = r(t, s, R, k)
        pts.append(f'{cx + rr * math.cos(t):.1f},{cy + rr * math.sin(t):.1f}')
    return 'M' + ' L'.join(pts) + ' Z'


def inside(x, y, cx, cy, R, r, s):
    t = math.atan2(y - cy, x - cx)
    return math.hypot(x - cx, y - cy) < r(t, s, R)


def h(x, y, seed):
    v = math.sin(x * 12.9898 + y * 78.233 + seed * 3.7) * 43758.5453
    return v - math.floor(v)


def island_svg(cx, cy, R, r, color, seed, sea_rings=True, stipple_box=None):
    g = []
    if stipple_box:
        x0, y0, x1, y1 = stipple_box
        for y in range(int(y0), int(y1), 13):
            for x in range(int(x0) + (6 if (y // 13) % 2 else 0), int(x1), 13):
                t = math.atan2(y - cy, x - cx)
                d = math.hypot(x - cx, y - cy) / r(t, 1, R)
                if d <= 1.03:
                    continue
                p = max(0.0, 1.15 - (d - 1) * 1.25)
                if h(x, y, seed) < p * .85:
                    g.append(f'<circle cx="{x}" cy="{y}" r="1.35" fill="{INK}" opacity="{.25 + .45 * p:.2f}"/>')
    if sea_rings:
        for i, s in enumerate([1.1, 1.22, 1.36, 1.52]):
            g.append(f'<path d="{ring(cx, cy, R, r, s, -i - 1)}" fill="none" stroke="{INK}" stroke-width=".9" stroke-dasharray="{2 + i} {5 + i * 2}" opacity="{.55 - i * .1:.2f}"/>')
    g.append(f'<path d="{ring(cx, cy, R, r, 1)}" fill="{LAND}" stroke="{INK}" stroke-width="2.2"/>')
    g.append(f'<path d="{ring(cx, cy, R, r, .46, 6)}" fill="{color}"/>')
    for k in range(1, 10):
        s = 1 - k * .085
        g.append(f'<path d="{ring(cx, cy, R, r, s, k)}" fill="none" stroke="{INK}" stroke-width="{1.1 if k % 3 else 1.7}" opacity="{.85 if k % 3 else 1}"/>')
    return '\n'.join(g)


def frame(W, H, m=50):
    g = [f'<rect x="{m}" y="{m}" width="{W - 2 * m}" height="{H - 2 * m}" fill="none" stroke="{INK}" stroke-width="1.2"/>']
    for (x, y, dx, dy) in [(m, m, -1, -1), (W - m, m, 1, -1), (m, H - m, -1, 1), (W - m, H - m, 1, 1)]:
        g.append(f'<path d="M{x + dx * 10} {y} h{dx * 26} M{x} {y + dy * 10} v{dy * 26}" stroke="{INK}" stroke-width="1"/>')
    for i, y in enumerate(range(m + 25, H - m, 25)):
        g.append(f'<line x1="{m}" y1="{y}" x2="{m + (12 if i % 5 == 4 else 6)}" y2="{y}" stroke="{INK}" stroke-width=".9"/>')
    for i, x in enumerate(range(m + 25, W - m, 25)):
        g.append(f'<line x1="{x}" y1="{H - m}" x2="{x}" y2="{H - m - (12 if i % 5 == 4 else 6)}" stroke="{INK}" stroke-width=".9"/>')
    return '\n'.join(g)


def scale_bar(x, y):
    g = [f'<line x1="{x}" y1="{y}" x2="{x + 200}" y2="{y}" stroke="{INK}" stroke-width="1.4"/>']
    for i in range(5):
        g.append(f'<rect x="{x + i * 40}" y="{y - 4}" width="40" height="8" fill="{INK if i % 2 == 0 else "none"}" stroke="{INK}" stroke-width="1"/>')
    for i, lab in [(0, '0'), (5, '1 km')]:
        g.append(f'<text x="{x + i * 40}" y="{y + 26}" class="lat" font-size="15" text-anchor="{"start" if i == 0 else "end"}">{lab}</text>')
    return '\n'.join(g)


def marker(x, y, lx, ly, label):
    return (f'<line x1="{x}" y1="{y}" x2="{lx}" y2="{ly}" stroke="{INK}" stroke-width=".9"/>'
            f'<circle cx="{x}" cy="{y}" r="7" fill="{SUN}" stroke="{INK}" stroke-width="1.4"/>'
            f'<text x="{lx + (6 if lx >= x else -6)}" y="{ly + 5}" class="kr" font-size="15" text-anchor="{"start" if lx >= x else "end"}">{label}</text>')


def motif(isl, cx, cy, R, r):
    c, g, sd = isl['color'], [], isl['seed']
    if isl['id'] == 'news':
        g.append(f'<clipPath id="land"><path d="{ring(cx, cy, R, r, .93)}"/></clipPath><g clip-path="url(#land)">')
        for y in range(int(cy - R * 1.2), int(cy + R * 1.2), 15):
            x = cx - R * 1.2
            while x < cx + R * 1.2:
                L = 8 + h(x, y, sd) * 18
                g.append(f'<line x1="{x:.0f}" y1="{y}" x2="{x + L:.0f}" y2="{y}" stroke="{INK}" stroke-width="1.6" opacity=".55"/>')
                x += L + 7
        g.append('</g>')
        lx, ly, lr = cx + R * .36, cy - R * .18, 96
        g.append(f'<clipPath id="lens"><circle cx="{lx}" cy="{ly}" r="{lr}"/></clipPath><circle cx="{lx}" cy="{ly}" r="{lr}" fill="{LAND}"/><g clip-path="url(#lens)">')
        for y in range(int(ly - lr), int(ly + lr), 26):
            x = lx - lr
            while x < lx + lr:
                L = 14 + h(x, y, sd + 1) * 30
                g.append(f'<line x1="{x:.0f}" y1="{y}" x2="{x + L:.0f}" y2="{y}" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
                x += L + 12
        g.append(f'<line x1="{lx - 40}" y1="{ly + 13}" x2="{lx + 22}" y2="{ly + 13}" stroke="{c}" stroke-width="5" stroke-linecap="round"/></g>')
        g.append(f'<circle cx="{lx}" cy="{ly}" r="{lr}" fill="none" stroke="{INK}" stroke-width="3"/><circle cx="{lx}" cy="{ly}" r="{lr + 9}" fill="none" stroke="{INK}" stroke-width="1"/>')
        g.append(f'<line x1="{lx + lr * .72}" y1="{ly + lr * .72}" x2="{lx + lr * 1.35}" y2="{ly + lr * 1.35}" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>')
        g.append(marker(lx - 12, ly + 13, cx - R * 1.25, cy - R * 1.08, '어긋난 한 줄'))
    elif isl['id'] == 'footprint':
        p0, p1, p2, p3 = (150, 1230), (380, 1260), (360, cy + R * .2), (cx, cy)
        def bz(t):
            return [(1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c_ + t ** 3 * d for a, b, c_, d in zip(p0, p1, p2, p3)]
        dense = [bz(k / 600) for k in range(601)]
        acc = [0]
        for k in range(1, 601):
            acc.append(acc[-1] + math.dist(dense[k], dense[k - 1]))
        n = 30
        stop = acc[-1] - 150
        for i in range(n):
            target = stop * i / (n - 1)
            k = next(j for j in range(601) if acc[j] >= target)
            k2 = min(600, k + 1)
            x, y = dense[k]
            dx, dy = dense[k2][0] - dense[max(0, k - 1)][0], dense[k2][1] - dense[max(0, k - 1)][1]
            t = i / (n - 1)
            ang = math.degrees(math.atan2(dy, dx))
            side = 1 if i % 2 else -1
            nx, ny = -dy, dx
            L = math.hypot(nx, ny) or 1
            fx, fy = x + side * 9 * nx / L, y + side * 9 * ny / L
            g.append(f'<g transform="translate({fx:.1f} {fy:.1f}) rotate({ang + 90:.1f})"><ellipse rx="5.5" ry="9" fill="{INK}" opacity="{.35 + .6 * t:.2f}"/><circle cy="-13" r="2.6" fill="{INK}" opacity="{.35 + .6 * t:.2f}"/></g>')
        g.append(f'<clipPath id="veil"><circle cx="{cx}" cy="{cy}" r="118"/></clipPath><circle cx="{cx}" cy="{cy}" r="118" fill="{c}"/><g clip-path="url(#veil)">')
        for k in range(-30, 30):
            g.append(f'<line x1="{cx - 140 + k * 9}" y1="{cy - 140}" x2="{cx + 140 + k * 9}" y2="{cy + 140}" stroke="{LAND}" stroke-width="2.2"/>')
        g.append(f'</g><circle cx="{cx}" cy="{cy}" r="118" fill="none" stroke="{INK}" stroke-width="2"/>')
        g.append(marker(p0[0], p0[1], p0[0] + 120, p0[1] - 110, '첫 걸음'))
    elif isl['id'] == 'phishing':
        hx, hy = cx + 70, cy - R * 1.02
        g.append(f'<path d="M{hx} 50 V{hy} q0 70 -46 70 q-38 0 -38 -36" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
        g.append(f'<path d="M{hx - 84} {hy + 34} l-9 -15 m9 15 l15 -8" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>')
        for i, rad in enumerate(range(34, 190, 26)):
            g.append(f'<circle cx="{hx - 46}" cy="{hy + 70}" r="{rad}" fill="none" stroke="{c if i == 2 else INK}" stroke-width="{2 if i == 2 else 1}" stroke-dasharray="3 7" opacity="{.9 - i * .12:.2f}"/>')
        gx, gy = 140, 1020
        for i in range(12):
            x, y = gx + (i % 4) * 40, gy + (i // 4) * 40
            g.append(f'<rect x="{x}" y="{y}" width="28" height="28" fill="{c if i == 6 else "none"}" stroke="{INK}" stroke-width="1.4"/>')
            if i in (1, 4, 9, 11):
                g.append(f'<line x1="{x + 4}" y1="{y + 24}" x2="{x + 24}" y2="{y + 4}" stroke="{INK}" stroke-width="1.4"/>')
        g.append(marker(hx, 120, hx + 150, 150, '드리운 선'))
    else:
        sp = 46
        nodes = {}
        for j in range(-12, 13):
            for i in range(-12, 13):
                x = cx + i * sp + (sp / 2 if j % 2 else 0)
                y = cy + j * sp * .866
                if inside(x, y, cx, cy, R, r, .86):
                    nodes[(i, j)] = (x, y)
        odd = min(nodes, key=lambda k: math.hypot(nodes[k][0] - (cx + R * .3), nodes[k][1] - (cy - R * .25)))
        ox, oy = nodes[odd]
        nodes[odd] = (ox + 14, oy - 10)
        for (i, j), (x, y) in nodes.items():
            for di, dj in [(1, 0), (0 if j % 2 == 0 else 1, 1), (-1 if j % 2 == 0 else 0, 1)]:
                q = nodes.get((i + di, j + dj))
                if q:
                    g.append(f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{q[0]:.1f}" y2="{q[1]:.1f}" stroke="{INK}" stroke-width=".8" opacity=".55"/>')
        for k, (x, y) in nodes.items():
            g.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{3.4 if k == odd else 2.6}" fill="{INK}"/>')
        x, y = nodes[odd]
        for a in range(6):
            t = a * math.pi / 3 + .3
            g.append(f'<line x1="{x}" y1="{y}" x2="{x + 13 * math.cos(t):.1f}" y2="{y + 13 * math.sin(t):.1f}" stroke="{INK}" stroke-width="1.2"/>')
        g.append(f'<circle cx="{x}" cy="{y}" r="30" fill="none" stroke="{INK}" stroke-width="1.2"/>')
        g.append(marker(x + 21, y - 21, x + 200, y - 190, '이상점 1'))
    return '\n'.join(g)


STYLE = f'''<style>
@font-face {{ font-family: Jura; src: url("file://{FONTS}/Jura-Light.ttf"); }}
html, body {{ margin: 0; background: {PAPER}; }}
.lat {{ font-family: Jura, sans-serif; fill: {INK}; letter-spacing: .06em; }}
.kr {{ font-family: "Noto Sans CJK KR", sans-serif; font-weight: 300; fill: {INK}; }}
.krb {{ font-family: "Noto Sans CJK KR", sans-serif; font-weight: 700; fill: {INK}; }}
</style>'''


def card(isl):
    W, H = 1200, 1500
    r = shape(isl['seed'])
    R = 290
    cx, cy = 640 + (isl['seed'] % 5 - 2) * 18, 640
    body = [
        frame(W, H),
        island_svg(cx, cy, R, r, isl['color'], isl['seed'], stipple_box=(58, 58, W - 58, H - 300)),
        motif(isl, cx, cy, R, r),
        f'<line x1="90" y1="{H - 250}" x2="{W - 90}" y2="{H - 250}" stroke="{INK}" stroke-width="1"/>',
        f'<text x="92" y="118" class="kr" font-size="22">군도 색인</text>',
        f'<text x="92" y="150" class="lat" font-size="18">No. {isl["no"]} / 04</text>',
        f'<text x="{W - 92}" y="118" class="lat" font-size="17" text-anchor="end">{isl["coord"]}</text>',
        f'<text x="92" y="{H - 168}" class="kr" font-size="58">{isl["name"]}</text>',
        f'<rect x="92" y="{H - 140}" width="14" height="14" fill="{isl["color"]}"/>',
        f'<text x="118" y="{H - 127}" class="kr" font-size="22">{isl["badge"]}</text>',
        f'<text x="92" y="{H - 92}" class="lat" font-size="15">digital archipelago survey</text>',
        scale_bar(W - 300, H - 140),
    ]
    return f'<!DOCTYPE html><html><head><meta charset="utf-8">{STYLE}</head><body><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="{PAPER}"/>{"".join(body)}</svg></body></html>'


def qr_svg(x, y, size):
    q = qrcode.QRCode(border=0, error_correction=qrcode.constants.ERROR_CORRECT_M)
    q.add_data(SITE)
    q.make()
    m = q.get_matrix()
    n = len(m)
    c = size / n
    rects = ''.join(f'<rect x="{x + j * c:.2f}" y="{y + i * c:.2f}" width="{c + .3:.2f}" height="{c + .3:.2f}"/>' for i, row in enumerate(m) for j, v in enumerate(row) if v)
    return f'<g fill="{INK}">{rects}</g>'


def poster():
    W, H = 1123, 1587
    spots = [(330, 420, 150), (790, 560, 135), (300, 900, 135), (770, 1020, 150)]
    body = [frame(W, H, 40)]
    for isl, (cx, cy, R) in zip(ISLANDS, spots):
        r = shape(isl['seed'])
        body.append(island_svg(cx, cy, R, r, isl['color'], isl['seed'], stipple_box=(cx - R * 1.6, cy - R * 1.6, cx + R * 1.6, cy + R * 1.6)))
        body.append(f'<text x="{cx}" y="{cy + R * 1.22 + 26:.0f}" class="kr" font-size="22" text-anchor="middle">{isl["no"]}  {isl["name"]}</text>')
    route = 'M330 420 C560 420 560 560 790 560 C560 560 520 900 300 900 C520 900 540 1020 770 1020'
    body.append(f'<path d="{route}" fill="none" stroke="{INK}" stroke-width="1.6" stroke-dasharray="1 9" stroke-linecap="round"/>')
    body.append(f'<circle cx="330" cy="420" r="8" fill="{SUN}" stroke="{INK}" stroke-width="1.5"/>')
    body += [
        f'<text x="80" y="140" class="krb" font-size="86">디지털 섬 탐험대</text>',
        f'<text x="84" y="186" class="kr" font-size="24">가짜뉴스, 개인정보, 피싱, AI. 네 섬의 보물지도 조각을 모아 보물 상자를 열어요.</text>',
        f'<line x1="80" y1="1250" x2="{W - 80}" y2="1250" stroke="{INK}" stroke-width="1"/>',
        qr_svg(80, 1290, 210),
        f'<text x="330" y="1340" class="krb" font-size="40">휴대폰으로 스캔해서 출발</text>',
        f'<text x="332" y="1386" class="kr" font-size="22">학교 크롬북이나 PC에서는 아래 주소로 접속하세요.</text>',
        f'<text x="332" y="1430" class="lat" font-size="21">{SITE.replace("https://", "")}</text>',
        f'<text x="332" y="1478" class="kr" font-size="18">학교 수업용 비상업 교육 자료입니다. 모든 체험 사례는 가상 정보입니다.</text>',
        f'<text x="{W - 80}" y="240" class="lat" font-size="15" text-anchor="end">archipelago index  plate 00</text>',
    ]
    return f'<!DOCTYPE html><html><head><meta charset="utf-8">{STYLE}<style>@page {{ size: A3; margin: 0; }}</style></head><body><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="{PAPER}"/>{"".join(body)}</svg></body></html>'


if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    tmp = '/tmp/dl-art'
    os.makedirs(tmp, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
        for isl in ISLANDS:
            f = f'{tmp}/{isl["id"]}.html'
            open(f, 'w').write(card(isl))
            pg = b.new_page(viewport={'width': 1200, 'height': 1500})
            pg.goto('file://' + f)
            pg.wait_for_timeout(400)
            pg.screenshot(path=f'{OUT}/{isl["id"]}.png')
            pg.close()
        f = f'{tmp}/poster.html'
        open(f, 'w').write(poster())
        pg = b.new_page(viewport={'width': 1123, 'height': 1587}, device_scale_factor=2)
        pg.goto('file://' + f)
        pg.wait_for_timeout(400)
        pg.screenshot(path=os.path.join(ROOT, 'assets', 'poster-a3.png'))
        pg.pdf(path=os.path.join(ROOT, 'assets', 'poster-a3.pdf'), format='A3', print_background=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
        b.close()
    print('done')
