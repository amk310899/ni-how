# Собирает данные раздела личных тренировок: уроки, слова не из основного словаря, грамматика с примерами.
# Проверяет, что каждое слово примера есть в словаре.
import json,re,sys
D='/home/claude/app/'
W={w[0] for w in json.load(open(D+'words.json',encoding='utf8'))}
ex=[l.strip().split('=') for l in open(D+'ap_words.txt',encoding='utf8') if l.strip()]
assert all(len(x)==3 for x in ex)
known=W|{x[0] for x in ex}
les=json.load(open(D+'draft/ap_lessons.json',encoding='utf8'))
G={};cur=None;bad=[]
for l in open(D+'ap_gram.txt',encoding='utf8'):
    l=l.strip()
    if not l: continue
    p=l.split('|')
    if len(p)==5:
        cur={'t':p[1],'m':p[2],'k':[k for k in p[3].split(',') if k],'r':p[4],'x':[]}; G.setdefault(int(p[0]),[]).append(cur)
    else:
        assert len(p)==2,l
        z=p[0].split(); bad+=[(t,l) for t in z if t not in known]; cur['x'].append([z,p[1]])
        assert all(k in z for k in cur['k']) or len(cur['x'])>2,('нет ключа',l)
if bad: print('НЕИЗВЕСТНЫЕ СЛОВА:',bad); sys.exit(1)
L=[]
for x in les:
    if x['sec']=='h4g': continue
    ws=[re.split('……',w)[0] for w in x['items']]
    miss=[w for w in ws if w not in known]; assert not miss,miss
    h4=x['sec']=='h4w'
    L.append({'id':('h4-' if h4 else 'h3-')+str(x['n']),'g':'HSK 4' if h4 else 'HSK 3','n':x['n'],'t':x['t'],'w':list(dict.fromkeys(ws)),'gr':G.get(x['n'],[]) if h4 else []})
assert sum(len(l['gr']) for l in L)==50
title=[1061, 1095, 1074, 1082, 1087, 1095, 1081, 1077, 1085, 1087, 39, 1075, 1084, 1096, 39, 1047, 1080, 1081, 1084, 1084, 1087, 1082, 1079, 1095, 1087, 1087]  # заголовок раздела, записан кодами: имя в открытом виде в публичный репозиторий не кладём
open(D+'ap.js','w',encoding='utf8').write('/* личные тренировки: уроки по учебнику, слова и структуры */\nconst AP='+json.dumps({'title':title,'w':ex,'L':L},ensure_ascii=False,separators=(',',':'))+';\n')
print('уроков',len(L),'слов вне словаря',len(ex),'структур',sum(len(l['gr']) for l in L))
