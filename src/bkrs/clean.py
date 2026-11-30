import re
def strip_tags(s):
    s=re.sub(r'\[ref\](.*?)\[/ref\]',r'\1',s)
    s=re.sub(r'\[/?(?:m\d?|b|i|p|c[^\]]*|\*|ex|e|trn|!trs|com|lang[^\]]*|sub|sup|u|s|\'|t)\]','',s)
    s=s.replace('\\[','[').replace('\\]',']')
    return re.sub(r'\s+',' ',s).strip()
def split_entry(body):
    """возвращает (значения без примеров, список примеров (zh, ru))"""
    exs=[]
    for m in re.finditer(r'\[ex\](.*?)\[/ex\]',body):
        e=strip_tags(m.group(1))
        mm=re.match(r'^([^А-Яа-яЁё]*?[一-鿿][^А-Яа-яЁё]*?)\s+([А-Яа-яЁё\(\[«"\-—].*)$',e)
        if mm: exs.append((mm.group(1).strip(' ,;'),mm.group(2).strip()))
    body=re.sub(r'\[m\d?\]\s*-{3,}\s*\[/m\]','[m1]¦[/m]',body)
    if not body.lstrip().startswith('[m'):   # статья без разметки значений: текст до первого блока тоже значение
        i=body.find('[m'); head=body if i<0 else body[:i]; body='[m1]'+head+'[/m]'+('' if i<0 else body[i:])
    body=re.sub(r'\[/m\]([^\[]+?)(?=\[m|$)',lambda m:'[/m][m1]'+m.group(1)+'[/m]',body)
    b=re.sub(r'\[m\d\]\[\*\].*?\[/\*\]\[/m\]','',body)
    b=re.sub(r'\[ex\].*?\[/ex\]','',b)
    senses=[strip_tags(x) for x in re.findall(r'\[m\d?\](.*?)\[/m\]',b)]
    senses=[x for x in senses if x and x!='¦']
    return senses,exs
def short(senses,limit):
    lab=lambda x:len(x)<48 and re.match(r'^(?:[IVX]+\b|[А-Г]\b)',x) and not re.search(r'\d\)',x)
    real=[x for x in senses if not lab(x)]
    senses=real or senses
    out=''
    for s in senses:
        if out and len(out)+len(s)+2>limit: break
        out=(out+' ' if out else '')+s
    if len(out)>limit: out=out[:limit-1].rsplit(' ',1)[0]+'…'
    return out
