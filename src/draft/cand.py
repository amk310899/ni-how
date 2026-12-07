# Эскизы персонажей-кандидатов (на согласование, в приложение не входят). Запуск: python3 draft/cand.py -> /tmp/cand.png
import sys; sys.path.insert(0,'/home/claude/app')
from chars_src import SH,eyes,mouth,blush
C={}
C['Лиса 狐狸']=f'''{SH}<path d="M88 110q24 2 22-22q-2-10-10-12q6 14-4 22q-6 4-12 4z" fill="#e8732c"/><path d="M100 76q8 2 10 12q-6-2-9-8z" fill="#fff6ea"/>
<ellipse cx="34" cy="111" rx="16" ry="11" fill="#3a2a22" transform="rotate(-14 34 111)"/><ellipse cx="86" cy="111" rx="16" ry="11" fill="#3a2a22" transform="rotate(14 86 111)"/>
<ellipse cx="60" cy="91" rx="29" ry="28" fill="#ee7f33"/><path d="M44 78q16 8 32 0q4 22-16 34q-20-12-16-34z" fill="#fff6ea"/>
<ellipse cx="39" cy="95" rx="6.5" ry="13" fill="#e8732c" transform="rotate(14 39 95)"/><ellipse cx="81" cy="95" rx="6.5" ry="13" fill="#e8732c" transform="rotate(-14 81 95)"/><ellipse cx="41" cy="105" rx="5" ry="4" fill="#3a2a22"/><ellipse cx="79" cy="105" rx="5" ry="4" fill="#3a2a22"/>
<path d="M24 36L27 6L47 22Z" fill="#e8732c"/><path d="M96 36L93 6L73 22Z" fill="#e8732c"/><path d="M28.5 28L30 13L40 22Z" fill="#3a2a22"/><path d="M91.5 28L90 13L80 22Z" fill="#3a2a22"/>
<path d="M60 20Q92 20 96 44Q98 54 60 74Q22 54 24 44Q28 20 60 20Z" fill="#ee7f33"/><path d="M27 47Q44 46 52 56Q56 62 60 74Q30 62 27 47ZM93 47Q76 46 68 56Q64 62 60 74Q90 62 93 47Z" fill="#fff6ea"/>
{eyes(46,74,44,3.4,"#a9651c")}<ellipse cx="60" cy="62" rx="3.6" ry="2.6" fill="#231815"/><path d="M60 64.6q-3 3-5.6 1M60 64.6q3 3 5.6 1" fill="none" stroke="#3a3532" stroke-width="1.2" stroke-linecap="round"/>{blush(55,.3)}'''
C['Золотая обезьяна 金丝猴']=f'''{SH}<path d="M88 106q20 6 22-16q1-12-8-12" fill="none" stroke="#d98a2b" stroke-width="7" stroke-linecap="round"/>
<ellipse cx="34" cy="111" rx="16" ry="11" fill="#c9761f" transform="rotate(-14 34 111)"/><ellipse cx="86" cy="111" rx="16" ry="11" fill="#c9761f" transform="rotate(14 86 111)"/><ellipse cx="26" cy="114" rx="6" ry="4.4" fill="#f3d9b8"/><ellipse cx="94" cy="114" rx="6" ry="4.4" fill="#f3d9b8"/>
<ellipse cx="60" cy="91" rx="30" ry="28" fill="#e39a35"/><ellipse cx="60" cy="97" rx="17" ry="18" fill="#f6dfa8"/>
<ellipse cx="38" cy="94" rx="6.5" ry="13" fill="#d98a2b" transform="rotate(16 38 94)"/><ellipse cx="82" cy="94" rx="6.5" ry="13" fill="#d98a2b" transform="rotate(-16 82 94)"/><ellipse cx="40.5" cy="104" rx="5" ry="4" fill="#f3d9b8"/><ellipse cx="79.5" cy="104" rx="5" ry="4" fill="#f3d9b8"/>
<circle cx="27" cy="46" r="8" fill="#d98a2b"/><circle cx="93" cy="46" r="8" fill="#d98a2b"/><circle cx="27" cy="46" r="4.4" fill="#f3d9b8"/><circle cx="93" cy="46" r="4.4" fill="#f3d9b8"/>
<ellipse cx="60" cy="45" rx="33" ry="28" fill="#e39a35"/><path d="M60 26Q84 26 84 48Q84 68 60 68Q36 68 36 48Q36 26 60 26Z" fill="#9fc3e8"/><path d="M60 30Q80 30 80 48Q80 64 60 64Q40 64 40 48Q40 30 60 30Z" fill="#f3e3cf"/>
{eyes(49,71,45,3.3,"#5a3a1c")}<ellipse cx="57.6" cy="53" rx="1" ry="1.6" fill="#7a5a4c"/><ellipse cx="62.4" cy="53" rx="1" ry="1.6" fill="#7a5a4c"/><path d="M53 58q7 5 14 0" fill="none" stroke="#3a3532" stroke-width="1.3" stroke-linecap="round"/>{blush(54,.35)}'''
C['Лев-танцор 舞狮']=f'''{SH}<ellipse cx="34" cy="111" rx="16" ry="11" fill="#d6392b" transform="rotate(-14 34 111)"/><ellipse cx="86" cy="111" rx="16" ry="11" fill="#d6392b" transform="rotate(14 86 111)"/><path d="M20 113h14M86 113h14" stroke="#f2c94c" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="60" cy="92" rx="29" ry="27" fill="#e4483c"/><path d="M40 80q20 10 40 0M38 92q22 10 44 0M41 104q19 8 38 0" fill="none" stroke="#f2c94c" stroke-width="2.4" stroke-linecap="round"/>
<ellipse cx="38" cy="95" rx="6.5" ry="12" fill="#d6392b" transform="rotate(16 38 95)"/><ellipse cx="82" cy="95" rx="6.5" ry="12" fill="#d6392b" transform="rotate(-16 82 95)"/><circle cx="41" cy="105" r="4.6" fill="#fff6ea"/><circle cx="79" cy="105" r="4.6" fill="#fff6ea"/>
<circle cx="30" cy="24" r="9" fill="#f2c94c"/><circle cx="90" cy="24" r="9" fill="#f2c94c"/><circle cx="30" cy="24" r="4.6" fill="#e4483c"/><circle cx="90" cy="24" r="4.6" fill="#e4483c"/>
<ellipse cx="60" cy="46" rx="35" ry="29" fill="#fff6ea"/><ellipse cx="60" cy="44" rx="30" ry="24" fill="#e4483c"/>
<circle cx="60" cy="21" r="5.4" fill="#f2c94c" stroke="#a87b12" stroke-width="1"/><path d="M38 33q8-6 15-2M82 33q-8-6-15-2" fill="none" stroke="#fff6ea" stroke-width="4" stroke-linecap="round"/>
<circle cx="46" cy="43" r="7" fill="#fff"/><circle cx="74" cy="43" r="7" fill="#fff"/>{eyes(46,74,43.6,3.6,"#2f8a62")}
<ellipse cx="60" cy="54" rx="6" ry="4" fill="#f2c94c"/><path d="M42 60Q60 76 78 60Q60 66 42 60Z" fill="#fff6ea" stroke="#f2c94c" stroke-width="1.4"/><path d="M48 62.4l1.6 3 1.6-2.6M68.800 62.8l1.6 2.600 1.600-3" fill="none" stroke="#e4483c" stroke-width="1"/>'''
C['Карп кои 锦鲤']=f'''{SH}<path d="M60 112Q40 122 30 110Q46 108 52 98ZM60 112Q80 122 90 110Q74 108 68 98Z" fill="#f08a3c"/>
<path d="M30 80Q14 70 12 88Q20 88 30 92ZM90 80Q106 70 108 88Q100 88 90 92Z" fill="#f6a65a"/>
<path d="M60 14Q96 26 92 70Q88 102 60 112Q32 102 28 70Q24 26 60 14Z" fill="#fff6ea"/>
<path d="M60 14Q84 22 90 44Q72 52 56 40Q46 30 60 14Z" fill="#f08a3c"/><path d="M30 62Q44 58 50 72Q46 88 32 86Q27 74 30 62Z" fill="#e4483c"/><path d="M74 78Q88 76 90 86Q84 100 70 104Q66 90 74 78Z" fill="#f08a3c"/>
<path d="M46 96q6 4 12 0M58 86q6 4 12 0M50 76q-2 0 0 0" fill="none" stroke="#e8d3bd" stroke-width="1.2" stroke-linecap="round"/>
{eyes(46,74,46,3.6,"#2a2a2a")}<ellipse cx="60" cy="60" rx="5" ry="3.6" fill="#f4a6b4"/><ellipse cx="60" cy="60" rx="2.4" ry="1.6" fill="#b8546a"/>
<path d="M50 62q-8 4-9 12M70 62q8 4 9 12" fill="none" stroke="#f08a3c" stroke-width="1.6" stroke-linecap="round"/>{blush(56,.35)}'''
h='<body style="margin:0;background:#182331;display:flex">'+''.join(f'<div style="background:{"#182331" if k%2==0 else "#eef1f7"};color:{"#eef2f7" if k%2==0 else "#16212e"};font:16px Arial;text-align:center;padding-bottom:10px"><svg viewBox="0 0 120 130" width="300">{v}</svg><br>{t}</div>' for k,(t,v) in enumerate(C.items()))+'</body>'
open('/tmp/cand.html','w',encoding='utf8').write(h)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=b.new_page(viewport={'width':1200,'height':360}); pg.goto('file:///tmp/cand.html'); pg.screenshot(path='/tmp/cand.png'); b.close()
