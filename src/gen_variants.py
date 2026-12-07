# Раскраски персонажей: перекрашивает базовые SVG из chars.js по таблицам цветов. Запуск: python3 gen_variants.py (повторный запуск безопасен)
import json,re
P='/home/claude/app/chars.js'
s=open(P,encoding='utf8').read()
m=re.search(r'const CHARS=(\[.*?\]);\n',s,re.S)
base=[c for c in json.loads(m.group(1)) if '-' not in c['id']]
def dragon(b1,b2,tail,feet,arms,snout,dark,fin,flame='#f08a3c'):
    return {'#58c6ae':b1,'#2f927f':b2,'#3fae9a':tail,'#3a9f8c':feet,'#46b5a0':arms,'#7fd9c3':snout,'#226b5d':dark,'#1d5a4e':dark,'#1f6457':dark,'#ef7f45':fin,'#f08a3c':flame}
V={'':[('brown','Бурая панда','棕熊猫',300,{'#1e1b19':'#6b4526','#1f1c1a':'#6d4727','#27231f':'#75502e','#2a2623':'#7a5431','#3d3835':'#8a6440','#544c47':'#9c7650','#6d645e':'#b08a62','#ffffff':'#fdf6ea','#e3ded7':'#e6d8c2','#fcfbf9':'#fbf3e6'})],
 'tiger':[('white','Белый тигр','白虎',600,{'#f6a64a':'#ffffff','#dd7f24':'#d5dae1','#e98a2c':'#e3e7ec','#f09a3c':'#eef0f4','#8a5a1f':'#3f79ad','#fff3e0':'#f6d9dd'})],
 'rabbit':[('grey','Серый заяц','灰兔',450,{'#ffffff':'#bdb8b4','#dcd8d2':'#8f8a86','#efebe6':'#a8a39f','#f7f4f0':'#b5b0ac','#fbf9f6':'#b5b0ac','#f3f0ec':'#d8d4d0','#d9d3cb':'#807a76','#d6d0c8':'#807a76'}),
           ('black','Чёрный заяц','黑兔',450,{'#ffffff':'#55505a','#dcd8d2':'#2b2830','#efebe6':'#3a3640','#f7f4f0':'#45404b','#fbf9f6':'#45404b','#f3f0ec':'#6a6570','#d9d3cb':'#211e26','#d6d0c8':'#211e26','#7a6e66':'#16141a'})],
 'crane':[('grey','Серый журавль','灰鹤',450,{'#ffffff':'#bfc4cb','#d9d5cf':'#8a9099','#eceae6':'#a2a8b0','#cfc9c1':'#7c828b','#d6d0c8':'#7c828b'})],
 'dragon':[('blue','Синий дракон','青龙',1000,dragon('#3558b0','#16275e','#294694','#223c83','#2f4fa4','#6f8fdc','#0f1a40','#e2b13c','#e2b13c')),
           ('white','Белый дракон','白龙',1000,dragon('#ffffff','#cfd6e0','#e3e8ef','#dde3ea','#eef1f5','#f6f8fb','#6c7684','#7fb8e6','#7fb8e6')),
           ('black','Чёрный дракон','黑龙',1200,dragon('#4b4b58','#1b1b23','#34343f','#2b2b35','#3d3d49','#6f6f7e','#0c0c10','#e2b13c','#e2b13c')),
           ('red','Красный дракон','红龙',1500,dragon('#e4483c','#a51c1c','#c92f2c','#b82826','#d43a33','#f27f6e','#5e0d0d','#f2c14a','#f6a13c'))]}
out=[]
for c in base:
    out.append(c)
    for vid,t,zh,p,cm in V.get(c['id'],[]):
        svg=re.sub(r'#[0-9a-fA-F]{6}\b',lambda x:cm.get(x.group(0).lower(),x.group(0)),c['svg'])
        for g in set(re.findall(r'id=\\?"(\w+)\\?"',c['svg'])): svg=re.sub(r'\b'+g+r'\b',g+vid,svg)  # id градиентов должны быть уникальны на странице
        missing=[k for k in cm if k not in c['svg'].lower()]; assert not missing,(vid,missing)
        out.append({'id':(c['id'] or 'panda')+'-'+vid,'t':t,'zh':zh,'p':p,'svg':svg})
ids=[c['id'] for c in out]; assert len(ids)==len(set(ids))
open(P,'w',encoding='utf8').write(s[:m.start(1)]+json.dumps(out,ensure_ascii=False)+s[m.end(1):])
print(len(out),'персонажей:',' '.join(f"{c['id'] or 'panda'}={c['p']}" for c in out))
