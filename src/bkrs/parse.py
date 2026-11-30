# Разбор базы БКРС (формат DSL) в словарь {слово: (пиньинь, текст)}; база читается только как данные
import re,sys,json,pickle
src=sys.argv[1]; out=sys.argv[2]
D={}
with open(src,encoding='utf-8-sig',errors='replace') as f:
    block=[]
    for line in f:
        line=line.rstrip('\n').rstrip('\r')
        if line.startswith('#'): continue
        if not line.strip():
            if len(block)>=3: D[block[0].strip()]=(block[1].strip(),' '.join(x.strip() for x in block[2:]))
            block=[]
        else: block.append(line)
    if len(block)>=3: D[block[0].strip()]=(block[1].strip(),' '.join(x.strip() for x in block[2:]))
pickle.dump(D,open(out,'wb'))
print('entries',len(D))
