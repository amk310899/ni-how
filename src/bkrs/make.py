# Готовит данные БКРС для приложения: статьи для слов приложения, краткий словарь HSK 5–7, значения иероглифов
import sys; sys.path.insert(0,'/home/claude/bk')
import pickle,json,re,glob
from clean import *
D=pickle.load(open('/home/claude/bk/bkrs.pkl','rb'))
W=json.load(open('/home/claude/app/words.json',encoding='utf8'))
def entry(hz,depth=0):
    if hz not in D: return None
    senses,exs=split_entry(D[hz][1])
    m=re.match(r'^(?:см\.|то же, что|вм\.)\s*([\u4e00-\u9fff]+)\s*$',' '.join(senses))
    if m and depth<2 and m.group(1)!=hz:
        r=entry(m.group(1),depth+1)
        if r: return r
    return senses,exs
app={}; own=set(w[0] for w in W)
for hz,py,ru,th,lv,f in W:
    e=entry(hz)
    if not e: continue
    senses,exs=e
    ex=[[a,b[:70]] for a,b in exs if 2<=len(a)<=16 and hz in a and len(b)>=3][:2]
    m=short(senses,240)
    if m: app[hz]=[m]+([ex] if ex else [])
extra=[]
for f in sorted(glob.glob('/home/claude/data/complete-hsk-vocabulary/wordlists/exclusive/newest/[0-9].json')):
    lv=int(f.split('/')[-1][0])
    for w in json.load(open(f)):
        hz=w['simplified']
        if hz in own: continue
        e=entry(hz)
        if not e: continue
        m=short(e[0],90)
        if not m: continue
        ps=[x['transcriptions']['pinyin'] for x in w['forms']]; low=[x for x in ps if x[0].islower()] or ps
        bp=re.split(r'[,;]',D[hz][0])[0].strip() if hz in D else ''
        if bp.lower().replace(' ','').replace("'",'')!=low[0].lower().replace(' ','').replace("'",''): bp=low[0].replace(' ','') if len(hz)<=4 else low[0]
        extra.append([hz,bp,m,lv,w.get('frequency',99999)])
chars={}
for c in sorted({c for w in W for c in w[0]}):
    if c in app: continue
    e=entry(c)
    if e:
        m=short(e[0],110)
        if m: chars[c]=m
out={'app':app,'extra':extra,'chars':chars}
s=json.dumps(out,ensure_ascii=False,separators=(',',':'))
open('/home/claude/app/bkrs.json','w',encoding='utf8').write(s)
print('app',len(app),'extra',len(extra),'chars',len(chars),'bytes',len(s.encode()))
for k in ['香蕉','和','把','小孩儿','帮助']: print(k,app.get(k))
print(extra[:3]); print(list(chars.items())[:3])
