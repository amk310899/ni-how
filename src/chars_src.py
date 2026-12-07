# Персонажи: рисунки 120x130 с палитрами (раскраски = тот же рисунок с другими цветами). Запуск: python3 chars_src.py -> chars.js
# Части тела помечены классами c-body / c-head / c-ear / c-eye / c-tail / c-arm: по ним идут анимации в game.css.
# <!--H--> и <!--N--> отмечают, куда game.js вставляет головной убор/очки и шарф, чтобы они двигались вместе с телом.
import json
SH='<ellipse cx="60" cy="124" rx="40" ry="4.5" fill="#000" opacity=".14"/>'
def eye(x,y,r,iris):
    return (f'<g class="c-eye"><circle cx="{x}" cy="{y}" r="{r}" fill="{iris}"/><circle cx="{x}" cy="{y}" r="{r*.64:.2f}" fill="#0d0a09"/>'
            f'<circle cx="{x+r*.36:.2f}" cy="{y-r*.4:.2f}" r="{r*.3:.2f}" fill="#fff"/><circle cx="{x-r*.38:.2f}" cy="{y+r*.42:.2f}" r="{r*.14:.2f}" fill="#fff" opacity=".7"/>'
            f'<path d="M{x-r:.2f} {y-r*.3:.2f}q{r} {-r*.95:.2f} {2*r} 0" fill="none" stroke="#0d0a09" stroke-width=".8" stroke-linecap="round" opacity=".6"/></g>')
def eyes(x1,x2,y,r,iris): return eye(x1,y,r,iris)+eye(x2,y,r,iris)
def mouth(y,c='#3a3532'):
    return f'<path d="M60 {y}v2.3M60 {y+2.3}q-3.2 3.4-6.4.9M60 {y+2.3}q3.2 3.4 6.4.9" fill="none" stroke="{c}" stroke-width="1.3" stroke-linecap="round"/>'
def blush(y,o=.4):
    return f'<ellipse cx="39.5" cy="{y}" rx="4.6" ry="2.6" fill="#f4a6b4" opacity="{o}"/><ellipse cx="80.5" cy="{y}" rx="4.6" ry="2.6" fill="#f4a6b4" opacity="{o}"/>'
def tuft(x,y,c,flip=1,w=1.1):  # прядки меха: короткие штрихи веером
    return f'<path d="M{x} {y}l{-3*flip} 2.2M{x+.6*flip} {y+2.6}l{-3.4*flip} 1.2M{x+.8*flip} {y+5.2}l{-3.2*flip} .2" stroke="{c}" stroke-width="{w}" stroke-linecap="round" fill="none"/>'
def cheeks(y,c,dx=33):  # мех на щеках с обеих сторон головы
    return tuft(60-dx,y,c,1)+tuft(60+dx,y,c,-1)
def chest(y,c):
    return f'<path d="M52 {y}l1.6 3 1.6-3M57.4 {y+1.6}l1.6 3 1.6-3M62.8 {y}l1.6 3 1.6-3" stroke="{c}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
def claws(c):
    return f'<path d="M19.5 117l-1.6 3M24.5 119l-.6 3.2M29.5 119l.6 3.2M100.5 117l1.6 3M95.5 119l.6 3.2M90.5 119l-.6 3.2" stroke="{c}" stroke-width="1.5" stroke-linecap="round"/>'

def panda(p,i):
    K,K2,PAD,W,W2,LN,IR=p
    return f'''<defs><radialGradient id="pdH{i}" cx=".5" cy=".38" r=".68"><stop offset=".58" stop-color="{W}"/><stop offset="1" stop-color="{W2}"/></radialGradient><radialGradient id="pdB{i}" cx=".5" cy=".3" r=".75"><stop offset=".5" stop-color="{W}"/><stop offset="1" stop-color="{W2}"/></radialGradient><radialGradient id="pdK{i}" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="{K2}"/><stop offset=".7" stop-color="{K}"/></radialGradient></defs>{SH}
<g class="c-body"><ellipse cx="33" cy="109" rx="17.5" ry="13" fill="url(#pdK{i})" transform="rotate(-18 33 109)"/><ellipse cx="87" cy="109" rx="17.5" ry="13" fill="url(#pdK{i})" transform="rotate(18 87 109)"/>
<ellipse cx="25.5" cy="113.5" rx="6.2" ry="5" fill="{PAD}"/><circle cx="19" cy="107" r="2.1" fill="{PAD}"/><circle cx="24" cy="104.6" r="2.1" fill="{PAD}"/><circle cx="29.6" cy="105" r="2.1" fill="{PAD}"/>
<ellipse cx="94.5" cy="113.5" rx="6.2" ry="5" fill="{PAD}"/><circle cx="101" cy="107" r="2.1" fill="{PAD}"/><circle cx="96" cy="104.6" r="2.1" fill="{PAD}"/><circle cx="90.4" cy="105" r="2.1" fill="{PAD}"/>
<ellipse cx="60" cy="90" rx="33" ry="30" fill="url(#pdB{i})"/>
<path d="M26 80Q60 58 94 80Q98 94 88 105Q81 110 77 101Q80 88 60 84Q40 88 43 101Q39 110 32 105Q22 94 26 80Z" fill="{K}"/>
<path d="M31 78Q60 62 89 78" fill="none" stroke="{K2}" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>{tuft(28,86,K2,1,1)}{tuft(92,86,K2,-1,1)}
<ellipse cx="60" cy="101" rx="15" ry="12.5" fill="{W}" opacity=".55"/>{chest(96,LN)}<path d="M55 106l1.4 2.6 1.4-2.6M61 107l1.4 2.6 1.4-2.6" stroke="{LN}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" fill="none"/><!--N--></g>
<g class="c-prop"><path d="M85 114L99 56" stroke="#5aa868" stroke-width="4.2" stroke-linecap="round"/><path d="M86.4 108L99.6 54" stroke="#8fd39b" stroke-width="1" stroke-linecap="round" opacity=".7"/><path d="M88.3 100l4 1M91.3 87.5l4 1M94.3 75l4 1" stroke="#3f8650" stroke-width="1.4" stroke-linecap="round"/>
<path d="M99 57q3-14 14-16q-1 11-14 16zM98.5 61q11-7 19-1q-9 5-19 1zM96 72q10-3 15 4q-9 2-15-4z" fill="#6cbd79"/><path d="M99 57q7-9 13-15M98.5 61q10-2 18-.5M96 72q8 0 14 3.6" stroke="#3f8650" stroke-width=".8" fill="none"/></g>
<ellipse cx="86.5" cy="100" rx="7.5" ry="6.4" fill="{K}"/><path d="M82.5 97.5q1.5-2.6 4-2.8M86.6 96q2 .2 3.6 1.8" stroke="{K2}" stroke-width="1" fill="none" stroke-linecap="round"/>
<g class="c-head"><g class="c-ear"><circle cx="34.5" cy="22.5" r="11.5" fill="url(#pdK{i})"/><circle cx="34.5" cy="23.5" r="5.2" fill="{K2}"/></g><g class="c-ear"><circle cx="85.5" cy="22.5" r="11.5" fill="url(#pdK{i})"/><circle cx="85.5" cy="23.5" r="5.2" fill="{K2}"/></g>
<ellipse cx="60" cy="46" rx="33.5" ry="28.5" fill="url(#pdH{i})" stroke="{LN}" stroke-width=".8"/>{cheeks(50,LN,33.5)}<path d="M55 18.6l1.8 3 1.8-3.4 1.8 3.4 1.8-3" fill="none" stroke="{LN}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
<ellipse cx="46.2" cy="47" rx="7" ry="9.6" fill="{K}" transform="rotate(32 46.2 47)"/><ellipse cx="73.8" cy="47" rx="7" ry="9.6" fill="{K}" transform="rotate(-32 73.8 47)"/>
{eyes(47.6,72.4,45.6,3.1,IR)}
<ellipse cx="60" cy="58" rx="11.5" ry="8.6" fill="{W}"/>
<path d="M55.4 53.6q4.6-2.3 9.2 0q.6 3.5-4.6 4.7q-5.2-1.2-4.6-4.7z" fill="{K}"/><ellipse cx="59" cy="54.3" rx="1.7" ry=".7" fill="#fff" opacity=".35"/>
{mouth(58.3)}{blush(58.5,.38)}<!--H--></g>'''

def redpanda(i):
    return f'''<defs><radialGradient id="rpB{i}" cx=".5" cy=".3" r=".75"><stop offset=".4" stop-color="#d9773a"/><stop offset="1" stop-color="#a94d1f"/></radialGradient><radialGradient id="rpH{i}" cx=".5" cy=".4" r=".7"><stop offset=".5" stop-color="#e08845"/><stop offset="1" stop-color="#bd5d27"/></radialGradient></defs>{SH}
<g class="c-tail"><g transform="rotate(28 98 96)"><ellipse cx="98" cy="96" rx="12.5" ry="28" fill="#cf6a30"/><ellipse cx="98" cy="76" rx="10.5" ry="3.4" fill="#8f3d17"/><ellipse cx="98" cy="88" rx="12.3" ry="3.6" fill="#8f3d17"/><ellipse cx="98" cy="100" rx="12.4" ry="3.6" fill="#8f3d17"/><ellipse cx="98" cy="112" rx="10.8" ry="3.4" fill="#8f3d17"/><ellipse cx="98" cy="121" rx="6" ry="3.4" fill="#5a2610"/><path d="M107 84l3 1M108 95l3 .4M107 106l3-.4M88 82l-3 1M87.6 94l-3 .4" stroke="#e59456" stroke-width="1" stroke-linecap="round"/></g></g>
<g class="c-body"><ellipse cx="33" cy="109" rx="17" ry="12.5" fill="#3b2219" transform="rotate(-18 33 109)"/><ellipse cx="87" cy="109" rx="17" ry="12.5" fill="#3b2219" transform="rotate(18 87 109)"/>
<ellipse cx="25.5" cy="113.5" rx="6" ry="4.8" fill="#7a5a4c"/><ellipse cx="94.5" cy="113.5" rx="6" ry="4.8" fill="#7a5a4c"/><circle cx="19.4" cy="107.4" r="1.9" fill="#7a5a4c"/><circle cx="24" cy="105.2" r="1.9" fill="#7a5a4c"/><circle cx="29.2" cy="105.6" r="1.9" fill="#7a5a4c"/><circle cx="100.6" cy="107.4" r="1.9" fill="#7a5a4c"/><circle cx="96" cy="105.2" r="1.9" fill="#7a5a4c"/><circle cx="90.8" cy="105.6" r="1.9" fill="#7a5a4c"/>
<ellipse cx="60" cy="90" rx="32" ry="29.5" fill="url(#rpB{i})"/>{tuft(29,84,"#e59456",1)}{tuft(91,84,"#e59456",-1)}<ellipse cx="60" cy="98" rx="17" ry="16" fill="#3b2219"/>{chest(90,"#5c382b")}
<g class="c-arm"><ellipse cx="37" cy="92" rx="7" ry="14" fill="#3b2219" transform="rotate(18 37 92)"/></g><g class="c-arm"><ellipse cx="83" cy="92" rx="7" ry="14" fill="#3b2219" transform="rotate(-18 83 92)"/></g><path d="M38 103.6l-.6 2.6M41 104l.2 2.6M82 103.6l.6 2.6M79 104l-.2 2.6" stroke="#7a5a4c" stroke-width="1.1" stroke-linecap="round"/><!--N--></g>
<g class="c-head"><g class="c-ear"><path d="M22 30q2-20 20-14q4 10-6 20z" fill="#c9652e"/><path d="M26 29q2-12 12-9q2 6-4 12z" fill="#fff3e3"/><path d="M27.5 27l2-4M31 28.5l1.6-5M34.5 28.5l.6-4.4" stroke="#e8d3bd" stroke-width=".9" stroke-linecap="round"/></g><g class="c-ear"><path d="M98 30q-2-20-20-14q-4 10 6 20z" fill="#c9652e"/><path d="M94 29q-2-12-12-9q-2 6 4 12z" fill="#fff3e3"/><path d="M92.5 27l-2-4M89 28.5l-1.6-5M85.5 28.5l-.6-4.4" stroke="#e8d3bd" stroke-width=".9" stroke-linecap="round"/></g>
<ellipse cx="60" cy="47" rx="34" ry="27.5" fill="url(#rpH{i})"/>{cheeks(50,"#f0a36a",34)}
<ellipse cx="39" cy="55" rx="12.5" ry="9" fill="#fff3e3"/><ellipse cx="81" cy="55" rx="12.5" ry="9" fill="#fff3e3"/>{tuft(28,53,"#fff3e3",1,1.3)}{tuft(92,53,"#fff3e3",-1,1.3)}<ellipse cx="46.5" cy="35.5" rx="4.6" ry="2.8" fill="#fff3e3" transform="rotate(-14 46.5 35.5)"/><ellipse cx="73.5" cy="35.5" rx="4.6" ry="2.8" fill="#fff3e3" transform="rotate(14 73.5 35.5)"/>
<path d="M46 49q-3 8-9 12M74 49q3 8 9 12" fill="none" stroke="#9a4319" stroke-width="3.2" stroke-linecap="round"/>
<ellipse cx="60" cy="57.5" rx="11.5" ry="8.8" fill="#fffaf2"/>{eyes(47,73,45.5,3.3,"#6b3a1c")}
<path d="M55.6 53.4q4.4-2.2 8.8 0q.5 3.4-4.4 4.6q-4.9-1.2-4.4-4.6z" fill="#231815"/><ellipse cx="59" cy="54.1" rx="1.6" ry=".7" fill="#fff" opacity=".35"/>{mouth(58)}
<path d="M50 59.6l-8 .4M50 61.8l-7 2.4M70 59.6l8 .4M70 61.8l7 2.4" stroke="#d9c7b3" stroke-width=".7" stroke-linecap="round"/>{blush(60,.3)}<!--H--></g>'''

def tiger(p,i):
    O1,O2,O,O3,IR,EAR,ST=p
    return f'''<defs><radialGradient id="tgB{i}" cx=".5" cy=".3" r=".75"><stop offset=".4" stop-color="{O1}"/><stop offset="1" stop-color="{O2}"/></radialGradient></defs>{SH}
<g class="c-tail"><path d="M88 108q22 4 20-16q-1-10-9-10" fill="none" stroke="{O}" stroke-width="8" stroke-linecap="round"/><path d="M95 108.5l1.6-7M103.5 105l4.6 3M108 95l6 0M105 86l5-3" stroke="{ST}" stroke-width="2.6" stroke-linecap="round"/><path d="M99 82q-3.4.6-3.6 4" fill="none" stroke="{ST}" stroke-width="7" stroke-linecap="round"/></g>
<g class="c-body"><ellipse cx="33" cy="109" rx="17" ry="12.5" fill="{O}" transform="rotate(-18 33 109)"/><ellipse cx="87" cy="109" rx="17" ry="12.5" fill="{O}" transform="rotate(18 87 109)"/>
<ellipse cx="25.5" cy="113.5" rx="6" ry="4.8" fill="#fff3e0"/><ellipse cx="94.5" cy="113.5" rx="6" ry="4.8" fill="#fff3e0"/><path d="M23 111.5v4M26.5 111.2v4.4M98 111.5v4M94.5 111.2v4.4" stroke="#e6cfae" stroke-width=".9" stroke-linecap="round"/><path d="M36 100q5 2 8 7M40 97.5q4 1.6 6.4 5.4M84 100q-5 2-8 7M80 97.5q-4 1.6-6.4 5.4" stroke="{ST}" stroke-width="2.2" stroke-linecap="round" fill="none"/>
<ellipse cx="60" cy="90" rx="32" ry="29.5" fill="url(#tgB{i})"/><ellipse cx="60" cy="97" rx="18" ry="19" fill="#fff6e8"/>{chest(84,"#e6cfae")}{chest(92,"#e6cfae")}
<path d="M30 80q5 1 8 4M29 90q5 0 8 2M31 99q4-.6 7 .8M90 80q-5 1-8 4M91 90q-5 0-8 2M89 99q-4-.6-7 .8M42 67q3 2 4 5M78 67q-3 2-4 5" stroke="{ST}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
<g class="c-arm"><ellipse cx="38" cy="94" rx="7" ry="13" fill="{O3}" transform="rotate(16 38 94)"/><ellipse cx="40.5" cy="104" rx="5.5" ry="4.2" fill="#fff3e0"/><path d="M33.4 90l5 1.4M33 95l5 1" stroke="{ST}" stroke-width="1.8" stroke-linecap="round"/></g><g class="c-arm"><ellipse cx="82" cy="94" rx="7" ry="13" fill="{O3}" transform="rotate(-16 82 94)"/><ellipse cx="79.5" cy="104" rx="5.5" ry="4.2" fill="#fff3e0"/><path d="M86.6 90l-5 1.4M87 95l-5 1" stroke="{ST}" stroke-width="1.8" stroke-linecap="round"/></g><!--N--></g>
<g class="c-head"><g class="c-ear"><circle cx="33" cy="24" r="11" fill="{O}"/><circle cx="33" cy="25" r="6" fill="{EAR}"/><path d="M26 17q3-3 7-3.4" stroke="{ST}" stroke-width="2.2" stroke-linecap="round" fill="none"/></g><g class="c-ear"><circle cx="87" cy="24" r="11" fill="{O}"/><circle cx="87" cy="25" r="6" fill="{EAR}"/><path d="M94 17q-3-3-7-3.4" stroke="{ST}" stroke-width="2.2" stroke-linecap="round" fill="none"/></g>
<ellipse cx="60" cy="47" rx="34" ry="28" fill="url(#tgB{i})"/>{cheeks(52,"#fff6e8",34)}
<ellipse cx="42" cy="57" rx="12" ry="8.5" fill="#fff6e8"/><ellipse cx="78" cy="57" rx="12" ry="8.5" fill="#fff6e8"/><ellipse cx="60" cy="58" rx="12" ry="9" fill="#fffaf2"/><ellipse cx="47" cy="41" rx="6" ry="3" fill="#fff6e8" opacity=".8"/><ellipse cx="73" cy="41" rx="6" ry="3" fill="#fff6e8" opacity=".8"/>
<path d="M53 25h14M54.5 30h11M53 35h14M60 24v12" stroke="{ST}" stroke-width="2.3" stroke-linecap="round"/>
<path d="M27 46q6 0 9 3M27.5 54q5-1 8 1M30 38q5 1 7 4M93 46q-6 0-9 3M92.5 54q-5-1-8 1M90 38q-5 1-7 4" stroke="{ST}" stroke-width="2.3" stroke-linecap="round" fill="none"/>
{eyes(47,73,46,3.5,IR)}<path d="M56 54q4-2 8 0q.4 3-4 4.2q-4.4-1.2-4-4.2z" fill="#e98a8a"/><ellipse cx="59.2" cy="54.6" rx="1.4" ry=".6" fill="#fff" opacity=".5"/>{mouth(58.2)}
<path d="M46 58.6h.1M44 61h.1M48 61.4h.1M74 58.6h.1M76 61h.1M72 61.4h.1" stroke="{ST}" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>
<path d="M50 60l-10 0M50 62.5l-9 3M70 60l10 0M70 62.5l9 3" stroke="#b9a48f" stroke-width=".8" stroke-linecap="round"/>{blush(62,.3)}<!--H--></g>'''

def dragon(p,i):
    B1,B2,TL,FT,AR,SN,DK,FIN,FL=p
    sc=''.join(f'<path d="M{x} {y}q3 3.4 6 0" fill="none" stroke="{B2}" stroke-width="1" stroke-linecap="round" opacity=".55"/>' for x,y in [(33,84),(31,93),(34,101),(81,84),(83,93),(80,101),(38,76),(76,76),(48,28),(66,28),(40,33),(74,33),(57,31)])
    return f'''<defs><radialGradient id="drB{i}" cx=".5" cy=".3" r=".75"><stop offset=".4" stop-color="{B1}"/><stop offset="1" stop-color="{B2}"/></radialGradient></defs>{SH}
<g class="c-tail"><path d="M86 106q26 6 24-18q-2-12-12-8" fill="none" stroke="{TL}" stroke-width="9" stroke-linecap="round"/><path d="M96 109q10 0 12-9" fill="none" stroke="#f8e2a0" stroke-width="2.6" stroke-linecap="round" opacity=".8"/><path d="M103 105.5l3.6 4.6 1-5.6M108.6 98l5 2.6-1.6-5.4M109.4 89l5-.4-3.6-3.6" fill="{FIN}"/>
<path d="M97 80q-2-10 6-14q-1 6 4 8q-5 0-4 8z" fill="{FL}"/><path d="M99 79q0-6 4-9q0 4 3 6q-4 0-3 5z" fill="#f6cf5a"/></g>
<g class="c-body"><ellipse cx="33" cy="110" rx="16" ry="12" fill="{FT}" transform="rotate(-18 33 110)"/><ellipse cx="87" cy="110" rx="16" ry="12" fill="{FT}" transform="rotate(18 87 110)"/>
<path d="M20 116l-3 4M25 118l-1 4M30 118l1 4M100 116l3 4M95 118l1 4M90 118l-1 4" stroke="#f6e7b0" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="60" cy="90" rx="31" ry="29.5" fill="url(#drB{i})"/><ellipse cx="60" cy="96" rx="17" ry="20" fill="#f8e2a0"/><path d="M45 86h30M44 93h32M44.5 100h31M47 107h26" stroke="#e3c06c" stroke-width="1.4" stroke-linecap="round"/><path d="M47 82.5q13-5 26 0" fill="none" stroke="#fff3c9" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
<g class="c-arm"><ellipse cx="37" cy="92" rx="6.5" ry="12" fill="{AR}" transform="rotate(20 37 92)"/><path d="M37.6 102.6l-1 3M40.4 103l0 3M43 102.4l1 2.8" stroke="#f6e7b0" stroke-width="1.5" stroke-linecap="round"/></g><g class="c-arm"><ellipse cx="83" cy="92" rx="6.5" ry="12" fill="{AR}" transform="rotate(-20 83 92)"/><path d="M82.4 102.6l1 3M79.6 103l0 3M77 102.4l-1 2.8" stroke="#f6e7b0" stroke-width="1.5" stroke-linecap="round"/></g><!--N--></g>
<g class="c-head"><g class="c-ear"><path d="M27 40q-12-2-13-14q8 2 10 7q-1-8 4-12q5 8 3 17z" fill="{FIN}"/><path d="M26 37q-6-3-8.6-8M28 35q-.6-6 1-10" stroke="#fff" stroke-width=".8" fill="none" opacity=".45" stroke-linecap="round"/></g><g class="c-ear"><path d="M93 40q12-2 13-14q-8 2-10 7q1-8-4-12q-5 8-3 17z" fill="{FIN}"/><path d="M94 37q6-3 8.6-8M92 35q.6-6-1-10" stroke="#fff" stroke-width=".8" fill="none" opacity=".45" stroke-linecap="round"/></g>
<path d="M42 22q-4-10-1-17q4 6 4 11q3-5 8-6q-1 8-5 13z" fill="#ecc970"/><path d="M78 22q4-10 1-17q-4 6-4 11q-3-5-8-6q1 8 5 13z" fill="#ecc970"/><path d="M42.4 18q-2-6-.6-10M77.6 18q2-6 .6-10" stroke="#b8923a" stroke-width=".9" fill="none" stroke-linecap="round"/>
<ellipse cx="60" cy="46" rx="33" ry="27" fill="url(#drB{i})"/>{sc}<path d="M52 21q8-5 16 0q-3 4-8 4q-5 0-8-4z" fill="{FIN}"/>
<path d="M39 37.5q7-4.6 13-1M81 37.5q-7-4.6-13-1" fill="none" stroke="{DK}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
<ellipse cx="60" cy="58" rx="17" ry="11" fill="{SN}"/><ellipse cx="60" cy="54.6" rx="11" ry="4" fill="#fff" opacity=".18"/><ellipse cx="54" cy="55" rx="1.6" ry="1.1" fill="{DK}"/><ellipse cx="66" cy="55" rx="1.6" ry="1.1" fill="{DK}"/>
<g class="c-whisk"><path d="M44 58q-12-2-16 8q-1 4 2 6M76 58q12-2 16 8q1 4-2 6" fill="none" stroke="#ecc970" stroke-width="1.6" stroke-linecap="round"/></g>
{eyes(46,74,43.5,3.9,"#e9b93a" if DK!="#6c7684" else "#5aa3dc")}<path d="M52 62q8 6 16 0" fill="none" stroke="{DK}" stroke-width="1.5" stroke-linecap="round"/><path d="M56 64.2l1.3 2.4 1.3-2.4M62.7 64.2l-1.3 2.4-1.3-2.4" fill="#fff"/>{blush(55,.35)}<!--H--></g>'''

def rabbit(p,i):
    W,W2,FT,AR,EA,TL,LN,IR=p
    return f'''<defs><radialGradient id="rbB{i}" cx=".5" cy=".3" r=".75"><stop offset=".5" stop-color="{W}"/><stop offset="1" stop-color="{W2}"/></radialGradient></defs>{SH}
<g class="c-tail"><circle cx="92" cy="108" r="9" fill="{TL}"/><circle cx="95" cy="105" r="5" fill="#fff" opacity=".8"/><path d="M99 111l2.6 1.4M100.4 106.4l2.8-.2M97 114l1.6 2.2" stroke="{LN}" stroke-width=".9" stroke-linecap="round"/></g>
<g class="c-body"><ellipse cx="36" cy="112" rx="18" ry="10" fill="{FT}" transform="rotate(-8 36 112)"/><ellipse cx="84" cy="112" rx="18" ry="10" fill="{FT}" transform="rotate(8 84 112)"/><path d="M21 112v5M25.4 113v5M29.8 113.4v4.6M99 112v5M94.6 113v5M90.2 113.4v4.6" stroke="{LN}" stroke-width="1" stroke-linecap="round"/>
<ellipse cx="60" cy="92" rx="30" ry="28" fill="url(#rbB{i})"/>{tuft(31,88,LN,1)}{tuft(89,88,LN,-1)}{chest(98,LN)}{chest(105,LN)}
<g class="c-arm"><ellipse cx="40" cy="94" rx="6.5" ry="12" fill="{AR}" stroke="{LN}" stroke-width=".7" transform="rotate(16 40 94)"/></g><g class="c-arm"><ellipse cx="80" cy="94" rx="6.5" ry="12" fill="{AR}" stroke="{LN}" stroke-width=".7" transform="rotate(-16 80 94)"/></g><path d="M41 103l-.4 2.6M43.6 103.2l.2 2.6M79 103l.4 2.6M76.4 103.2l-.2 2.6" stroke="{LN}" stroke-width="1" stroke-linecap="round"/>
<path d="M44 76q16 12 32 0" fill="none" stroke="#c0392b" stroke-width="1.6"/><circle cx="60" cy="88" r="6.5" fill="#57b98a" stroke="#2f8a62" stroke-width="1.2"/><circle cx="60" cy="88" r="2.2" fill="#eaf7f0"/><path d="M56 85.4q2-2.4 5.4-2" stroke="#c9f0dd" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M60 82v-3" stroke="#c0392b" stroke-width="1.6"/><!--N--></g>
<g class="c-head"><g class="c-ear"><ellipse cx="45" cy="18" rx="8" ry="22" fill="{EA}" stroke="{LN}" stroke-width=".8" transform="rotate(-10 45 18)"/><ellipse cx="45" cy="19" rx="4" ry="16" fill="#f7b8c4" transform="rotate(-10 45 19)"/><path d="M44 8q-1.6 10 1.4 22" stroke="#e99aab" stroke-width=".8" fill="none" stroke-linecap="round"/></g><g class="c-ear"><ellipse cx="75" cy="18" rx="8" ry="22" fill="{EA}" stroke="{LN}" stroke-width=".8" transform="rotate(10 75 18)"/><ellipse cx="75" cy="19" rx="4" ry="16" fill="#f7b8c4" transform="rotate(10 75 19)"/><path d="M76 8q1.6 10-1.4 22" stroke="#e99aab" stroke-width=".8" fill="none" stroke-linecap="round"/></g>
<ellipse cx="60" cy="52" rx="31" ry="26" fill="url(#rbB{i})" stroke="{LN}" stroke-width=".8"/>{cheeks(56,LN,31)}<path d="M55.6 27l1.8 3 1.8-3.4 1.8 3.4 1.8-3" fill="none" stroke="{LN}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
<ellipse cx="53" cy="62" rx="8" ry="6.2" fill="#fff"/><ellipse cx="67" cy="62" rx="8" ry="6.2" fill="#fff"/>
{eyes(46,74,50,3.7,IR)}<path d="M57 57.5q3-1.6 6 0q.2 2.4-3 3.2q-3.2-.8-3-3.2z" fill="#ef8fa3"/>{mouth(60.6,"#8a7f77")}<path d="M58.4 64.4v2.4h3.2v-2.4" fill="#fff" stroke="#cfc8bf" stroke-width=".5"/>
<path d="M47 62l-10-1M47 64.5l-9 3M73 62l10-1M73 64.5l9 3" stroke="#cfc8bf" stroke-width=".8" stroke-linecap="round"/>{blush(60,.5)}<!--H--></g>'''

def crane(p,i):
    W,W2,W3,LN=p; K='#262220'
    neck='M84 27C73 43 95 60 75 77'
    return f'''<defs><radialGradient id="crB{i}" cx=".55" cy=".3" r=".8"><stop offset=".45" stop-color="{W}"/><stop offset="1" stop-color="{W2}"/></radialGradient></defs>{SH}
<g class="c-body"><path d="M56 97L55 119M55 119l-7 2.6M55 119l1 4M55 119l7 1.6" fill="none" stroke="#4a4441" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="55.6" cy="108" r="1.9" fill="#4a4441"/>
<g class="c-arm"><path d="M66 96L69 106L61 112M61 112l-4-.6M61 112l-2.6 2.6" fill="none" stroke="#4a4441" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="69" cy="106" r="1.9" fill="#4a4441"/></g>
<g class="c-tail"><path d="M36 76Q16 80 9 101Q18 96 23 97Q20 103 21 110Q30 100 42 93Z" fill="{K}"/><path d="M30 82Q20 88 15 97M34 86Q27 92 24 101" fill="none" stroke="#4a4441" stroke-width="1" stroke-linecap="round"/></g>
<ellipse cx="55" cy="83" rx="27" ry="17.5" fill="url(#crB{i})" stroke="{LN}" stroke-width=".8" transform="rotate(-9 55 83)"/>
<path d="M72 78Q52 70 31 82Q40 92 60 91Q70 88 72 78Z" fill="{W3}" stroke="{LN}" stroke-width=".7"/><path d="M66 80Q52 76 38 83M62 84.6Q51 82 42 87M56 88.4Q50 87.4 46 89.6" fill="none" stroke="{LN}" stroke-width="1" stroke-linecap="round"/>
<path d="M70 92l1.4 2.6 1.4-2.6M64.6 95l1.4 2.6 1.4-2.6" stroke="{LN}" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><!--N--></g>
<g class="c-head"><path d="{neck}" fill="none" stroke="{LN}" stroke-width="10.6" stroke-linecap="round"/><path d="{neck}" fill="none" stroke="{W}" stroke-width="9.4" stroke-linecap="round"/>
<path d="{neck}" pathLength="100" stroke-dasharray="56 100" fill="none" stroke="{K}" stroke-width="6.6" stroke-linecap="butt"/><path d="M80.2 58.4q3.4 2.2 6.4-.4l-2.6 5.6z" fill="{K}"/>
<path d="M92 22.4L113 26.6L92 28.4Z" fill="#c9a85a"/><path d="M92 25.6L111 26.6" stroke="#8f7636" stroke-width=".8"/><path d="M92 22.4L113 26.6" stroke="#e6cf8f" stroke-width=".7"/>
<circle cx="86" cy="24" r="8.6" fill="{K}"/><path d="M79.6 18.6Q76.6 24 79 31Q84 30.6 85.4 26Q85 20.6 79.6 18.6Z" fill="{W}"/>
<path d="M80.4 18Q86 11.6 93 17.6Q86.6 15.6 80.4 18Z" fill="#d6392b"/><ellipse cx="86.6" cy="16.4" rx="6.4" ry="3" fill="#d6392b" transform="rotate(4 86.6 16.4)"/><path d="M83 15.6h.1M86 14.8h.1M89 15.6h.1M87.6 17.2h.1M84.6 17.4h.1" stroke="#f08a7c" stroke-width=".9" stroke-linecap="round"/>
{eye(88.6,23.4,2.3,"#c98a2c")}<!--H--></g>'''

A_SIT=lambda hy,ey,d,ny=72:{'h':[60,hy,1],'f':[60,ey,d],'n':[60,ny,1]}
PANDA=dict(a=A_SIT(18,45.6,12.4,71))
BASE=[
 ('','Панда','熊猫',0,lambda i:panda(('#24201e','#3d3835','#6d645e','#ffffff','#e3ded7','#cfc8bf','#5a4636'),i),A_SIT(18.5,45.6,12.4,71),
   [('brown','Бурая панда','棕熊猫',300,lambda i:panda(('#6b4526','#8a6440','#b08a62','#fdf6ea','#e6d8c2','#d8c9b0','#4a3020'),i))]),
 ('redpanda','Малая панда','小熊猫',400,redpanda,A_SIT(20.5,45.5,13,72),[]),
 ('tiger','Тигрёнок','小老虎',400,lambda i:tiger(('#f6a64a','#dd7f24','#e98a2c','#f09a3c','#c9952c','#fff3e0','#3a2a22'),i),A_SIT(20,46,13,72),
   [('white','Белый тигр','白虎',600,lambda i:tiger(('#ffffff','#d5dae1','#e3e7ec','#eef0f4','#5b9bd0','#f6d9dd','#3a3340'),i))]),
 ('rabbit','Нефритовый заяц','玉兔',400,lambda i:rabbit(('#ffffff','#dcd8d2','#efebe6','#f7f4f0','#fbf9f6','#f3f0ec','#d6d0c8','#8a3b46'),i),{'h':[60,27.5,.92],'f':[60,50,14],'n':[60,73,.9]},
   [('grey','Серый заяц','灰兔',450,lambda i:rabbit(('#bdb8b4','#8f8a86','#a8a39f','#b5b0ac','#b5b0ac','#d8d4d0','#807a76','#4a3a2c'),i)),
    ('black','Чёрный заяц','黑兔',450,lambda i:rabbit(('#55505a','#2b2830','#3a3640','#45404b','#45404b','#6a6570','#211e26','#3b2a1c'),i))]),
 ('crane','Журавль','仙鹤',400,lambda i:crane(('#ffffff','#d9d5cf','#eceae6','#cfc9c1'),i),{'h':[86,13.4,.36],'f':None,'n':[78,72,.36]},
   [('grey','Серый журавль','灰鹤',450,lambda i:crane(('#c3c8cf','#8a9099','#a2a8b0','#7c828b'),i))]),
 ('dragon','Дракончик','小龙',800,lambda i:dragon(('#58c6ae','#2f927f','#3fae9a','#3a9f8c','#46b5a0','#7fd9c3','#1d5a4e','#ef7f45','#f08a3c'),i),A_SIT(19.5,43.5,14,72),
   [('blue','Синий дракон','青龙',1000,lambda i:dragon(('#3558b0','#16275e','#294694','#223c83','#2f4fa4','#6f8fdc','#0f1a40','#e2b13c','#e2b13c'),i)),
    ('white','Белый дракон','白龙',1000,lambda i:dragon(('#ffffff','#cfd6e0','#e3e8ef','#dde3ea','#eef1f5','#f6f8fb','#6c7684','#7fb8e6','#7fb8e6'),i)),
    ('black','Чёрный дракон','黑龙',1200,lambda i:dragon(('#4b4b58','#1b1b23','#34343f','#2b2b35','#3d3d49','#6f6f7e','#0c0c10','#e2b13c','#e2b13c'),i)),
    ('red','Красный дракон','红龙',1500,lambda i:dragon(('#e4483c','#a51c1c','#c92f2c','#b82826','#d43a33','#f27f6e','#5e0d0d','#f2c14a','#f6a13c'),i))]),
]
out=[]
for bid,t,zh,p,fn,a,vs in BASE:
    out.append({'id':bid,'t':t,'zh':zh,'p':p,'k':bid or 'panda','a':a,'svg':fn('')})
    for vid,vt,vzh,vp,vfn in vs: out.append({'id':(bid or 'panda')+'-'+vid,'t':vt,'zh':vzh,'p':vp,'k':bid or 'panda','a':a,'svg':vfn(vid)})
ids=[c['id'] for c in out]; assert len(ids)==len(set(ids))
for c in out: assert '<!--H-->' in c['svg'] and '<!--N-->' in c['svg'], c['id']
js='// персонажи: создаётся chars_src.py\nconst CHARS='+json.dumps(out,ensure_ascii=False)+";\nconst PANDA=CHARS[0].svg;\n(function(){try{const s=JSON.parse(localStorage.getItem('hsk-trainer-v1')||'{}'),c=CHARS.find(x=>x.id===s.char)||CHARS[0],el=document.querySelector('.bootpanda');if(el)el.innerHTML=c.svg}catch(e){}})();\n"
open('/home/claude/app/chars.js','w',encoding='utf8').write(js)
print(len(out),'персонажей')
