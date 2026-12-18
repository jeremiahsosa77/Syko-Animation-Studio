from checks import *
import markdown,zipfile
from playwright.sync_api import sync_playwright
room=dest/'room'
room.mkdir(exist_ok=True)
def copy(f,alias=None):shutil.copyfile(f,room/(alias or f.name))
def room_build():
 template=(p/'room.html').read_text('utf-8-sig')
 for f in ['A','Mirror','Threshold','D']:copy(dest/(f+'.mp4'))
 for f in ['timeline.json','licenses.json']:copy(p/f)
 copy(prev/'credits.json','inherited-credits.json')
 copy(p/'audio/cast.json')
 audio=''
 for file,label in [('Entry','Home from work · before A'),('Answer','The reply · after A'),('Voices','Four paired readings · D voices'),('Distance','Whistle · distance test')]:
    copy(dest/(file+'.wav'))
    audio+=f'<div><small>{label}</small><audio controls preload="metadata" src="{file}.wav"></audio></div>'
 sheets=''
 for file,title in [('Compare','5.1 and 5.2 · four pairs'),('Boards','Shot contact sheet · A through D'),('Noah','Noah · directed poses'),('Mother','Mom · performance frames'),('Hybrid','Three.js and Cycles · frame 2010')]:
    copy(dest/(file+'.jpg'))
    sheets+=f'<details><summary>{title}</summary><a href="{file}.jpg"><img src="{file}.jpg" alt="{title}"></a></details>'
 stills=''
 for f in sorted(dest.glob('Still-*.jpg'),key=lambda f:int(f.stem.split('-')[1])):
    assert Image.open(f).size==(1080,1920)
    copy(f)
    stills+=f'<a href="{f.name}"><small>Frame {f.stem[6:]}</small><img src="{f.name}" alt="{f.stem}"></a>'
 docs=''
 for f,label in [('SCREENPLAY','Screenplay'),('STORYBOARD','Storyboard, route and timing'),('QA','What holds up and what breaks'),('RESEARCH','References and rights'),('PROGRESS','Progress and decisions')]:
    copy(p/(f+'.md'))
    html=markdown.markdown((p/(f+'.md')).read_text('utf-8-sig'),extensions=['tables'])
    docs+=f'<details><summary>{label}</summary><article>{html}</article></details>'
 docs+='<p>Source records &nbsp; '+ ' · '.join(f'<a href="{f}.json">{f}</a>' for f in ['timeline','cast','licenses','inherited-credits'])+'</p>'
 (room/'INDEX.html').write_text(template.replace('@@audio@@',audio).replace('@@stills@@',stills).replace('@@docs@@',docs),encoding='utf8')
def test(folder):
 with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.context.set_offline(True)
    page.goto((folder/'INDEX.html').resolve().as_uri())
    page.wait_for_function('Array.from(document.images).every(i=>i.naturalWidth>0)')
    for a in page.locator('a').all():
        link=a.get_attribute('href')
        if not link.startswith(('http','#','mailto:')):assert (folder/link).exists(),link
    for size in [(1280,855),(390,844)]:
        page.set_viewport_size(dict(zip(['width','height'],size)))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if size[0]>700:page.screenshot(path=str(work/'room.png'))
    for i,n in enumerate([315,240,420,180]):
        page.locator('button').nth(i).click()
        page.wait_for_function("document.querySelector('video').currentTime>.1")
        meta=page.evaluate("()=>{let v=document.querySelector('video');v.pause();return [v.videoWidth,v.videoHeight,Math.round(v.duration*30)]}")
        print(meta);assert meta==[540,960,n]
    page.wait_for_function("Array.from(document.querySelectorAll('audio')).every(a=>a.duration>10)")
    assert not errors,errors
    browser.close()
def pack():
 room_build()
 integrity()
 z=Path('REVIEW-PHASE5.2.zip')
 tmp=work/z.name
 with zipfile.ZipFile(tmp,'w',zipfile.ZIP_DEFLATED,compresslevel=4) as out:
    for f in room.iterdir():out.write(f,f.name)
 import tempfile
 with tempfile.TemporaryDirectory(dir=work) as folder,zipfile.ZipFile(tmp) as check:
    assert check.testzip() is None
    check.extractall(folder)
    test(Path(folder))
    print(len(check.namelist()),tmp.stat().st_size)
 with z.open('xb') as target,tmp.open('rb') as src:shutil.copyfileobj(src,target)
if __name__=='__main__':pack()
