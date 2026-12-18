from edit import *
import zipfile,tempfile
from playwright.sync_api import sync_playwright
folder=dest/'room'
folder.mkdir(exist_ok=True)
items=['Noah.jpg','Mom.jpg','Design-B.jpg','Light.jpg','Kokoro.wav','Kitten.wav','Supertonic.wav']
for key in ['A-acting','B-acting','C-acting','Transition']:
    items.extend([key+'.mp4',key+'.jpg'])
for file in items:shutil.copyfile(dest/file,folder/file)
for src,name in [('room.html','INDEX.html'),('PROGRESS.md','REVIEW.txt'),('SOURCES.md','SOURCES.md')]:
    shutil.copyfile(p/src,folder/name)
    items.append(name)
def inspect(root):
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        page=b.new_page(viewport={'width':1280,'height':910})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.context.set_offline(True)
        page.goto((root/'INDEX.html').resolve().as_uri())
        page.set_default_timeout(6000)
        page.wait_for_function("Array.from(document.images).every(i=>i.naturalWidth>0)&&Array.from(document.querySelectorAll('video,audio')).every(v=>v.duration>2)")
        page.screenshot(path=str(work/'room.png'))
        page.get_by_role('button',name='Question').click()
        for i in [0,1,2,3]:
            page.locator('#pick button').nth(i).click()
            page.wait_for_function('v.readyState>=2&&!v.seeking')
            a=page.evaluate('[v.videoWidth,v.videoHeight,Math.round(v.duration*30),Math.floor(v.currentTime*30)]')
            print(a)
            assert a==[540,960,557,211] if i<3 else a==[540,960,473,0]
        page.get_by_role('button',name='Photo',exact=True).click()
        page.wait_for_function('v.currentTime>7')
        page.set_viewport_size({'width':375,'height':800})
        assert page.evaluate('document.documentElement.scrollWidth<=375')
        assert not errors,errors
        b.close()
scratch=work/'REVIEW-PHASE5.4.zip'
with zipfile.ZipFile(scratch,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as z:
    for name in items:z.write(folder/name,name)
with tempfile.TemporaryDirectory(dir=work) as tmp:
    with zipfile.ZipFile(scratch) as z:
        assert z.testzip() is None
        z.extractall(tmp)
    inspect(Path(tmp))
out=Path(scratch.name)
if not out.exists():
    with scratch.open('rb') as src,out.open('xb') as target:shutil.copyfileobj(src,target)
else:assert out.read_bytes()==scratch.read_bytes()
print(out.resolve(),out.stat().st_size,len(items))
