from edit import *
from PIL import ImageFont,ImageOps
def font(size,face='segoeui'):return ImageFont.truetype('C:/Windows/Fonts/'+face+'.ttf',size)
def plate(filename,title,sub,labels,rows,tw,th):
    pad=44;gap=12
    h=206+len(rows)*(th+46)+22
    w=2*pad+len(labels)*(tw+gap)-gap
    page=Image.new('RGB',(w,h),'#10141e')
    d=ImageDraw.Draw(page)
    def line(x,y,txt,col='#f5e8d4',size=26,face='segoeui'):
        d.text((x,y),txt,col,font(size,face))
    line(pad,22,'NEVER WHISTLE AT NIGHT     /     05.4     +     CAMERA TESTS','#8ec7c4',18,'consolab')
    line(pad,48,title,'#fff0da',44,'georgiab')
    line(pad,113,sub,'#c5c5ce',23)
    for i,label in enumerate(labels):
        line(pad+i*(tw+gap),164,label,'#f8ad81',23,'segoeuib')
    for j,(caption,imgs) in enumerate(rows):
        y=206+j*(th+46)
        for i,path in enumerate(imgs):
            im=Image.open(path).convert('RGB')
            x=pad+i*(tw+gap)
            page.paste(ImageOps.fit(im,(tw,th),method=Image.Resampling.LANCZOS,centering=(.5,.39)),(x,y))
        line(pad,y+th+5,caption,'#b7c6ce',19)
    page.save(dest/(filename+'.jpg'),quality=94,subsampling=0)

def current(f):return [work/k/f'{f}.png' for k in 'ABC']
def old(f):return prior/'.cache/Landing'/f'{1650+f+(7 if f<343 else 54)}.png'
labels=['5.3   /   Reference','A   /   Natural light','B   /   Rebuilt faces','C   /   Ink and sodium']
for role,subtitle,ids in [('Noah','Watch the smile vanish as he decides to ask the question.',[(194,'01   A small laugh escapes.'),(260,'02   His gaze fixes on Mom.')]),('Mom','The same glasses, the same light direction, a different read of the eyes.',[(108,'01   She catches the smell of smoke.'),(437,'02   She remembers the other boy.')])]:
    plate(role,role,subtitle,labels,[(s,[old(i)]+current(i)) for i,s in ids],386,516)
plate('Light','Light and contact','Each column uses the same camera, timing and hand poses.',labels[1:],[(s,current(i)) for i,s in [(32,'01   Flame spill on the fingers and sleeve.'),(76,'02   The grip, the chain and the warm edge of the doorway.')]],432,668)
plate('Design-B','How much do we show?','Keep the finger readable. Let the curls give him away on a second viewing.', ['5.3   /   Design B','5.4   /   Design B'],[(s,[prior/'.cache/Mirror'/f'{1450+i}.png',work/'Mirror'/f'{690+i}.png']) for i,s in [(60,'01   Exposure settles on the second face.'),(139,'02   The whistle comes from just over his shoulder.')]],546,754)
for key,i in [('A-acting',261),('B-acting',261),('C-acting',261),('Transition',647)]:
    folder=key[0] if key!='Transition' else 'Call'
    Image.open(work/folder/f'{i}.png').convert('RGB').save(dest/(key+'.jpg'),quality=86)
