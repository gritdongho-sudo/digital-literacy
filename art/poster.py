# 교실 포스터(A3 한 장). 글꼴: npm pack @fontsource/jua pretendard 후 /tmp/fonts 에 풀어서 사용
import base64, io, os, sys
import qrcode, qrcode.image.svg
from PIL import Image
ROOT='/home/claude/digital-literacy'; URL='https://gritdongho-sudo.github.io/digital-literacy/'
F='/tmp/fonts'
def b64f(p): return base64.b64encode(open(p,'rb').read()).decode()
def card(id):
    im=Image.open(f'{ROOT}/assets/cards/{id}.webp').convert('RGB').resize((480,600)); buf=io.BytesIO(); im.save(buf,'JPEG',quality=88)
    return 'data:image/jpeg;base64,'+base64.b64encode(buf.getvalue()).decode()
qr=qrcode.make(URL, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=1).to_string(encoding='unicode'); qr=qr[qr.index('<svg'):]
isl=[('news','가짜뉴스 탐정','정보 판별력','출처, 날짜, 근거로 가짜뉴스를 가려내요','#2f55e0'),('footprint','디지털 발자국 찾기','개인정보 보호력','내 정보가 새는 길을 찾아 막아요','#0e8a5f'),
     ('phishing','수상한 문자함','사이버 안전 대응력','스미싱과 사칭에 속지 않고 대처해요','#d6284a'),('ai','AI 조수와 과제','AI 활용 윤리','AI의 답을 검증하고 저작권을 지켜요','#7b45e0')]
cards=''.join(f'<figure class="c c{i}" style="--c:{c}"><img src="{card(id)}" alt=""><figcaption><em>{k}</em><b>{t}</b><span>{s}</span></figcaption></figure>' for i,(id,t,k,s,c) in enumerate(isl))
html=f'''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>
@font-face {{ font-family:Jua; src:url(data:font/woff2;base64,{b64f(F+'/fontsource-jua-5.3.1/files/jua-korean-400-normal.woff2')}) format('woff2'); }}
@font-face {{ font-family:Jua; src:url(data:font/woff2;base64,{b64f(F+'/fontsource-jua-5.3.1/files/jua-latin-400-normal.woff2')}) format('woff2'); unicode-range:U+0000-00FF; }}
@font-face {{ font-family:P; font-weight:500; src:url(data:font/woff2;base64,{b64f(F+'/pretendard-1.3.9/dist/web/static/woff2/Pretendard-SemiBold.woff2')}); }}
@font-face {{ font-family:P; font-weight:800; src:url(data:font/woff2;base64,{b64f(F+'/pretendard-1.3.9/dist/web/static/woff2/Pretendard-ExtraBold.woff2')}); }}
@page {{ size:297mm 420mm; margin:0; }}
* {{ box-sizing:border-box; margin:0; }}
html,body {{ width:297mm; height:420mm; }}
body {{ font-family:P, sans-serif; color:#1f1b4d; -webkit-print-color-adjust:exact; print-color-adjust:exact; word-break:keep-all; }}
.page {{ position:relative; width:297mm; height:420mm; overflow:hidden; background:#cdeefc; background-image:radial-gradient(rgba(31,27,77,.08) 1.6px, transparent 1.7px); background-size:24px 24px; }}
.top {{ position:relative; background:#1f1b4d; color:#fff; padding:15mm 18mm 24mm; text-align:center; }}
.top::before {{ content:""; position:absolute; inset:0; background:radial-gradient(circle at 88% 18%, rgba(255,210,63,.3), transparent 38%), radial-gradient(circle at 8% 95%, rgba(91,108,255,.5), transparent 45%); }}
.top > * {{ position:relative; }}
.tag {{ display:inline-block; background:#ffd23f; color:#1f1b4d; border:3px solid #fff; border-radius:999px; padding:2.2mm 8mm; font-weight:800; font-size:7.5mm; }}
h1 {{ font-family:Jua; font-weight:400; font-size:30mm; line-height:1.02; margin:7mm 0 5mm; text-shadow:0 2.4mm 0 #0d0a2e; letter-spacing:-.5mm; }}
h1 em {{ font-style:normal; color:#ffd23f; }}
.lead {{ font-size:8.6mm; font-weight:800; line-height:1.35; }}
.lead b {{ color:#ffd23f; }}
.wave {{ position:absolute; left:0; bottom:-1px; width:100%; height:16mm; }}
.map {{ position:relative; width:250mm; margin:5mm auto 0; display:grid; grid-template-columns:1fr 1fr; gap:8mm 14mm; }}
.c {{ position:relative; background:#fffdf6; border:1.2mm solid #1f1b4d; border-radius:6mm; box-shadow:0 2.4mm 0 #1f1b4d; overflow:hidden; display:grid; grid-template-columns:44% 1fr; align-items:center; }}
.c0 {{ rotate:-2deg; }} .c1 {{ rotate:2deg; }} .c2 {{ rotate:1.5deg; }} .c3 {{ rotate:-1.5deg; }}
.c img {{ width:100%; height:54mm; object-fit:cover; border-right:1.2mm solid #1f1b4d; }}
.c figcaption {{ padding:0 5mm; }}
.c b {{ display:block; font-family:Jua; font-weight:400; font-size:8.4mm; line-height:1.1; color:var(--c); }}
.c em {{ display:inline-block; font-style:normal; background:var(--c); color:#fff; font-size:4.4mm; font-weight:800; padding:.8mm 3mm; border-radius:999px; margin-bottom:2mm; }}
.c span {{ display:block; margin-top:2mm; font-size:4.6mm; font-weight:800; line-height:1.35; }}
.goal {{ text-align:center; margin-top:4mm; }}
.goal h2 {{ font-family:Jua; font-weight:400; font-size:11mm; line-height:1.15; }}
.goal h2 b {{ font-weight:400; background:linear-gradient(transparent 55%, #ffd23f 55%); padding:0 1mm; }}
.goal p {{ font-size:5mm; font-weight:800; margin-top:1.5mm; opacity:.85; }}
.x {{ position:absolute; left:50%; top:50%; translate:-50% -50%; width:34mm; height:34mm; border-radius:50%; background:#ffd23f; border:1.4mm solid #1f1b4d; box-shadow:0 2mm 0 #1f1b4d; display:grid; place-items:center; font-family:Jua; font-size:21mm; color:#d6284a; z-index:2; line-height:1; padding-top:2mm; }}
.steps {{ display:flex; justify-content:center; align-items:center; gap:2.5mm; margin:8mm auto 0; width:262mm; }}
.steps div {{ flex:1; text-align:center; background:#fff; border:.9mm solid #1f1b4d; border-radius:4mm; padding:3mm 1mm; box-shadow:0 1.4mm 0 #1f1b4d; }}
.steps div:last-child {{ background:#ffd23f; }}
.steps b {{ display:block; font-family:Jua; font-weight:400; font-size:7mm; line-height:1.1; }}
.steps small {{ font-size:4.1mm; font-weight:500; }}
.steps i {{ font-style:normal; font-family:Jua; font-size:7mm; color:#d6284a; flex:0 0 auto; }}
.chips {{ display:flex; justify-content:center; gap:3mm; margin-top:6mm; }}
.chips span {{ background:#1f1b4d; color:#fff; border-radius:999px; padding:2mm 6mm; font-size:5.2mm; font-weight:800; }}
.chips span b {{ color:#ffd23f; }}
.bottom {{ position:absolute; left:0; right:0; bottom:0; background:#1f1b4d; color:#fff; padding:10mm 18mm 11mm; display:grid; grid-template-columns:auto 1fr; gap:12mm; align-items:center; }}
.qr {{ background:#fff; padding:4mm; border-radius:6mm; border:2mm solid #ffd23f; width:76mm; }}
.qr svg {{ display:block; width:100%; height:auto; }}
.bottom h2 {{ font-family:Jua; font-weight:400; font-size:15mm; line-height:1.1; color:#ffd23f; }}
.bottom p {{ font-size:5.6mm; margin-top:3mm; font-weight:500; }}
.url {{ display:inline-block; margin-top:4mm; background:#fff; color:#1f1b4d; border-radius:3mm; padding:2mm 4mm; font-size:5.2mm; font-weight:800; }}
.small {{ font-size:4mm !important; opacity:.8; margin-top:4mm !important; }}
</style></head><body><div class="page">
<header class="top">
  <span class="tag">창의적 체험활동 1시간 완성</span>
  <h1>디지털 섬 <em>탐험대</em></h1>
  <p class="lead">섬 4곳을 탐험하고 <b>보물지도 조각</b>을 모아<br>숨겨진 <b>보물 상자</b>를 열어라!</p>
  <svg class="wave" viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0 30 Q75 0 150 30 T300 30 T450 30 T600 30 T750 30 T900 30 T1050 30 T1200 30 V60 H0 Z" fill="#cdeefc"/></svg>
</header>
<div class="goal"><h2>게임하며 키우는 <b>디지털 리터러시 4가지 역량</b></h2><p>섬 하나를 깰 때마다 역량 하나가 자라요</p></div>
<div class="map">{cards}<div class="x">X</div></div>
<div class="steps">
  <div><b>섬 탐험</b><small>게임 4판</small></div><i>&gt;</i>
  <div><b>조각 모으기</b><small>지도 + 힌트 단어</small></div><i>&gt;</i>
  <div><b>지도 퍼즐</b><small>뱃길 잇고 X 찾기</small></div><i>&gt;</i>
  <div><b>비밀 주문</b><small>보물 상자 열기</small></div><i>&gt;</i>
  <div><b>보물 증서</b><small>이수증 받기</small></div>
</div>
<div class="chips"><span><b>초등 중등 고등</b> 맞춤</span><span>휴대폰, 태블릿, PC</span><span>설치, 회원가입 없음</span></div>
<footer class="bottom">
  <div class="qr">{qr}</div>
  <div>
    <h2>휴대폰 카메라로 찍고<br>바로 출발!</h2>
    <p>크롬북이나 PC에서는 아래 주소로 들어오세요.</p>
    <span class="url">{URL.replace('https://','')}</span>
    <p class="small">학교 수업용 비상업 교육 자료입니다. 모든 체험 사례는 가상 정보입니다. 문의 jown14@gmail.com</p>
  </div>
</footer>
</div></body></html>'''
open('poster.html','w').write(html)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1123,'height':1587}, device_scale_factor=2)
    pg.goto('file://'+os.path.abspath('poster.html')); pg.wait_for_timeout(600)
    print('fonts', pg.evaluate("document.fonts.check('20px Jua')"), 'overflow', pg.evaluate("[document.documentElement.scrollHeight, document.querySelector('.steps').getBoundingClientRect().bottom, document.querySelector('.chips').getBoundingClientRect().bottom, document.querySelector('.bottom').getBoundingClientRect().top]"))
    pg.screenshot(path='poster-a3.png')
    pg.pdf(path='poster-a3.pdf', width='297mm', height='420mm', print_background=True, prefer_css_page_size=True)
    b.close()
from pypdf import PdfReader
print('pages', len(PdfReader('poster-a3.pdf').pages))
