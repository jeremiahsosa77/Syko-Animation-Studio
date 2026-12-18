from room import *
sys.path.insert(0,str(p))
from check import guard
from playwright.sync_api import sync_playwright
import zipfile,tempfile
files=['INDEX.html','SignalCut.srt','Three.mp4','Designs.jpg','Signal.jpg','Acting.jpg','Reads.wav','Wide.wav','Ear.wav']
for key in ['SignalCut','Hook','Mirror','Landing','Copy']:
 files.extend([key+'.mp4',key+'.jpg'])
def inspect(folder):
 with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(viewport=dict(width=1230,height=820))
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.context.set_offline(True)
    page.goto((folder/'INDEX.html').resolve().as_uri())
    page.wait_for_function('Array.from(document.images).every(i=>i.naturalWidth>0)&&Array.from(document.querySelectorAll("video,audio")).every(v=>v.duration>2)')
    page.screenshot(path=str(work/'screen.png'))
    page.locator('#cc').check()
    for i,n in enumerate([2445,590,240,570,225]):
        page.locator('button').nth(i).click()
        page.wait_for_function("document.querySelector('#film').currentTime>.05")
        a=page.evaluate("()=>{const v=document.querySelector('#film');v.pause();return [v.videoWidth,v.videoHeight,Math.round(v.duration*30),v.textTracks[0].cues.length]}")
        print(a)
        assert a[:3]==([360,640,n] if not i else [540,960,n])
        if i<2 or i==3:assert a[-1]>0
    page.set_viewport_size(dict(width=390,height=844))
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors,errors
    browser.close()
if __name__=='__main__':
 layout();guard()
 room=dest/'room'
 room.mkdir(exist_ok=True)
 for f in files:shutil.copyfile(dest/f,room/f)
 for f in ['licenses.json','PROGRESS.md']:shutil.copyfile(p/f,room/f)
 z=Path('REVIEW-PHASE5.3.zip')
 temp=work/z.name
 with zipfile.ZipFile(temp,'w',zipfile.ZIP_DEFLATED,compresslevel=2) as pack:
    for f in room.iterdir():pack.write(f,f.name)
 with tempfile.TemporaryDirectory(dir=work) as td,zipfile.ZipFile(temp) as pack:
    assert not pack.testzip()
    pack.extractall(td);inspect(Path(td))
    print(len(pack.namelist()),temp.stat().st_size)
 with z.open('xb') as target,temp.open('rb') as src:shutil.copyfileobj(src,target)
