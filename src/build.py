import json
words = json.load(open('/home/claude/app/words.json', encoding='utf8'))
tm = {}
for line in open('/home/claude/app/themes.txt', encoding='utf8'):
    c, ws = line.strip().split('|')
    for x in ws.split(): tm[x] = c
for w in words: w[3] = tm.get(w[0], w[3])
known = {w[0]: w for w in words}
patch = dict(l.strip().split('|') for l in open('/home/claude/app/ru_patch.txt', encoding='utf8') if l.strip())
used = set()
fix = {}
for l in open('/home/claude/app/fix.txt', encoding='utf8'):
    if l.strip():
        a, b, c = l.strip().split('|'); fix[a] = (b, c)
fixed = set()
sents, bad = [], []
import itertools
for line in itertools.chain(open('/home/claude/app/sent.txt', encoding='utf8'), open('/home/claude/app/sent2.txt', encoding='utf8'), open('/home/claude/app/sent4.txt', encoding='utf8'), open('/home/claude/app/sent5.txt', encoding='utf8'), open('/home/claude/app/sent6.txt', encoding='utf8')):
    line = line.strip()
    if not line: continue
    zh, ru = line.split('|')
    if zh in fix: fixed.add(zh); zh, ru = fix[zh]
    elif zh in patch: ru = patch[zh]; used.add(zh)
    toks = zh.split()
    miss = [t for t in toks if t not in known]
    if miss: bad.append((zh, miss)); continue
    sents.append([toks, ru])
print('fixes not applied:', set(fix)-fixed)
print(len(sents), 'sentences; bad:', bad, 'unused patches:', set(patch)-used)
from collections import Counter
print(Counter(max(known[t][4] for t in s[0]) for s in sents))
cov = set()
for s in sents:
    m = max(known[t][4] for t in s[0])
    cov |= {t for t in s[0] if known[t][4] >= m}
print('uncovered:', ' '.join(w[0] for w in words if w[0] not in cov))
print('words covered by sentences:', len(cov), 'of', len(words))
dlg, cur, dbad = [], None, []
for line in open('/home/claude/app/dialogs.txt', encoding='utf8'):
    line = line.strip()
    if not line: continue
    if line[0] == '@':
        _, th, title = line.split(' ', 2); cur = {'id': 'd%d' % len(dlg), 'th': th, 't': title, 'l': []}; dlg.append(cur)
    else:
        sp, rest = line.split(':', 1); zh, ru = rest.split('|'); toks = zh.split()
        dbad += [t for t in toks if t not in known]
        cur['l'].append([sp, toks, ru])
for d in dlg: d['lv'] = max(known[t][4] for l in d['l'] for t in l[1] if t in known)
gr, gbad = [], []
for line in open('/home/claude/app/grammar.txt', encoding='utf8'):
    if not line.strip(): continue
    k, title, rule, zh, ru = line.strip().split('|'); ks = k.split(','); toks = zh.split()
    gbad += [t for t in toks + ks if t not in known]
    gr.append({'k': ks, 't': title, 'r': rule, 'zh': toks, 'ru': ru, 'lv': min(known[x][4] for x in ks if x in known)})
g2 = {}
for line in open('/home/claude/app/grammar2.txt', encoding='utf8'):
    if not line.strip(): continue
    k, f, pts, err, exs = line.strip().split('|'); g2[k] = (f, pts.split(';'), err, [e.split('=') for e in exs.split(';')])
for i, g in enumerate(gr):
    g['id'] = 'g%d' % i
    f, pts, err, exs = g2.pop(g['k'][0])
    g['f'], g['p'], g['e'] = f, pts, err
    g['x'] = [[g['zh'], g['ru']]]
    for zh, ru in exs:
        toks = zh.split(); gbad += [t for t in toks if t not in known]
        if toks != g['zh']: g['x'].append([toks, ru])
    del g['zh'], g['ru']
# «когда изучать» и пара «неверно > верно» для старых правил
for line in open('/home/claude/app/grammar3.txt', encoding='utf8'):
    if not line.strip(): continue
    k, when, pair = line.rstrip('\n').split('|'); g = next(x for x in gr if ','.join(x['k']) == k)
    w, r = pair.split('>'); g['w'] = when; g['wr'] = [w.split(), r.split()]
    gbad += [t for t in w.split() + r.split() if t not in known]
# уровень рамок по программе HSK 2026: по самому простому слову рамки он выходит заниженным
LV4 = {'是…的': 2, '一…也不': 2, '不…了': 2, '多长时间': 2, '没有…那么': 2, '红的': 2, '看起来': 3, '一…就': 3, '好好': 3, '挂': 3, '谁都': 4, '一天比一天': 4}
# новые правила целиком в одной строке; ключ может быть рамкой (是…的), но хотя бы один ключ — слово словаря
for line in open('/home/claude/app/grammar4.txt', encoding='utf8'):
    if not line.strip(): continue
    k, title, rule, f, pts, err, when, pair, exs = line.rstrip('\n').split('|'); ks = k.split(',')
    kn = [x for x in ks if x in known]
    if not kn: gbad.append(('no known key', k)); continue
    w, r = pair.split('>'); X = [[e.split('=')[0].split(), e.split('=')[1]] for e in exs.split(';')]
    gbad += [t for t in w.split() + r.split() + [t for x in X for t in x[0]] if t not in known]
    gr.append({'k': ks, 't': title, 'r': rule, 'lv': LV4.get(ks[0]) or min(known[x][4] for x in kn), 'id': 'g%d' % len(gr), 'f': f, 'p': pts.split(';'), 'e': err, 'x': X, 'w': when, 'wr': [w.split(), r.split()]})
assert len({g['id'] for g in gr}) == len(gr) and len({','.join(g['k']) for g in gr}) == len(gr)
gr.sort(key=lambda g: g['lv'])  # порядок изучения: по уровням, внутри уровня как в файлах; id остаются прежними
print('grammar2 unused', list(g2), 'examples', sum(len(g['x']) for g in gr))
sim, sbad = [], []
for i, line in enumerate(l for l in open('/home/claude/app/sim.txt', encoding='utf8') if l.strip()):
    k, title, pts, exs = line.strip().split('|'); ks = k.split()
    P = [x.split(': ', 1) for x in pts.split(';')]
    X = [[e.split('=')[0].split(), e.split('=')[1]] for e in exs.split(';')]
    sbad += [t for t in ks if t not in known] + [t for x in X for t in x[0] if t not in known] + [x[0] for x in P if x[0] not in ks] + [k2 for k2 in ks if k2 not in [x[0] for x in P]]
    sim.append({'id': 's%d' % i, 'k': ks, 't': title, 'p': P, 'x': X, 'lv': max(known[x][4] for x in ks if x in known)})
print('sim', len(sim), 'bad', sbad)
print('dialogs', len(dlg), Counter(d['lv'] for d in dlg), 'bad', dbad, '| grammar', len(gr), Counter(g['lv'] for g in gr), 'bad', gbad)
import subprocess; subprocess.run(['python3','/home/claude/app/gen_chars.py'],check=True); subprocess.run(['python3','/home/claude/app/gen_ap.py'],check=True)
t = open('/home/claude/app/template.html', encoding='utf8').read()
js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
out = t.replace('__WORDS__', js(words)).replace('__SENTS__', js(sents))
st, sbad = [], []
for line in open('/home/claude/app/stories.txt', encoding='utf8'):
    line = line.strip()
    if not line: continue
    if line[0] == '@':
        _, lv, title = line.split(' ', 2); cur = {'id': 's%d' % len(st), 'lv': int(lv), 't': title, 'l': [], 'q': []}; st.append(cur)
    elif line[0] == '?':
        cur['q'].append(line[1:].split('|'))
    else:
        zh, ru = line.split('|'); toks = zh.split()
        sbad += [t for t in toks if t not in known or known[t][4] > cur['lv']]
        cur['l'].append([toks, ru])
assert not sbad, sbad
assert all(len(q) == 4 for s in st for q in s['q'])
cy = [l.rstrip('\n').split('|') for l in open('/home/claude/app/chengyu.txt', encoding='utf8') if l.strip()]
assert all(len(c) == 6 for c in cy) and len({c[0] for c in cy}) == len(cy)
print('stories', len(st), '| chengyu', len(cy))
out = out.replace('__STORY__', js(st)).replace('__CY__', js(cy)).replace('__SIM__', js(sim)).replace('__DLG__', js(dlg)).replace('__GR__', js(gr))
# ap.js идёт в ранний скрипт: данные нужны уже при первом построении словаря
out = out.replace('//__CHARSJS__', open('/home/claude/app/chars.js', encoding='utf8').read()+open('/home/claude/app/ap.js', encoding='utf8').read())
out = out.replace('/*__GAMECSS__*/', open('/home/claude/app/game.css', encoding='utf8').read()).replace('//__GAMEJS__', open('/home/claude/app/decor.js', encoding='utf8').read()+open('/home/claude/app/game.js', encoding='utf8').read())
out = out.replace('__BK__', open('/home/claude/app/bkrs.json', encoding='utf8').read())
out = out.replace('__CHARS__', open('/home/claude/app/chars.json', encoding='utf8').read()).replace('__HANZI__', open('/home/claude/app/hanzi.json', encoding='utf8').read()).replace('__MW__', open('/home/claude/app/mw.json', encoding='utf8').read()).replace('__WRT__', open('/home/claude/app/writing.json', encoding='utf8').read()).replace('__STROKES__', open('/home/claude/app/strokes.json', encoding='utf8').read())
out = out.replace('__HW__', open('/home/claude/hw/node_modules/hanzi-writer/dist/hanzi-writer.min.js', encoding='utf8').read())
ver, vdate = open('/home/claude/app/VERSION').read().split()
out = out.replace('__VER__', ver).replace('__VDATE__', vdate)
open('/home/claude/app/index.html', 'w', encoding='utf8').write(out)
import glob, os
for f in glob.glob('/home/claude/app/hsk-trainer*.html'): os.remove(f)
open('/home/claude/app/hsk-trainer-v%s.html' % ver, 'w', encoding='utf8').write(out)
print('version', ver, vdate)
print(len(out.encode('utf8')), 'bytes')
