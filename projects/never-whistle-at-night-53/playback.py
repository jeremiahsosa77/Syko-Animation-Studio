"""Local real-time Chrome playback. Capture a time-ordered visual log and decoder counters."""

from edit import dest as out, work

media = out
out = work
import sys
import base64
import json
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--enable-gpu"])
    page = browser.new_page()
    page.route(
        "http://review.local/**",
        lambda route: route.fulfill(
            body="<video muted playsinline></video>", content_type="text/html"
        ),
    )
    for name in sys.argv[1:]:
        path = media / (name + ".mp4")
        page.goto("http://review.local/")
        page.evaluate(
            """async data=>{
   const v=document.querySelector('video')
   v.src=URL.createObjectURL(await (await fetch('data:video/mp4;base64,'+data)).blob())
   await new Promise(resolve=>v.oncanplaythrough=resolve)
  }""",
            base64.b64encode(path.read_bytes()).decode(),
        )
        page.evaluate("""async ()=>{
    let v=document.querySelector('video')
    v.muted=false;
    const a=window.audio=new AudioContext()
    await a.resume()
    const src=a.createMediaElementSource(v),an=a.createAnalyser(),sink=a.createGain()
    sink.gain.value=0
    src.connect(an).connect(sink).connect(a.destination)
    const buf=new Float32Array(an.fftSize)
    window.peaks=[]
    v.ontimeupdate=()=>{an.getFloatTimeDomainData(buf);peaks.push(Math.max(...buf))}
    let w=90,h=160
    window.montage=[];window.seq=[];window.finished=false
    const tick=(t,m)=>{
      let i=Math.round(m.mediaTime*30),k=Math.floor(i/60)
      if(!montage[k]){
       let c=montage[k]=document.createElement("canvas")
       c.width=w*10;c.height=h*6
      }
      montage[k].getContext('2d').drawImage(v,w*(i%10),h*(Math.floor(i/10)%6),w,h)
      seq.push(i)
      if(!v.ended)v.requestVideoFrameCallback(tick)
    }
    v.requestVideoFrameCallback(tick)
    v.onended=()=>window.finished=true
    await v.play()
   }""")
        page.wait_for_function("finished", timeout=100000)
        info = page.evaluate("""()=>{
    let v=document.querySelector('video'),q=v.getVideoPlaybackQuality()
    return {duration:v.duration,total:q.totalVideoFrames,drops:q.droppedVideoFrames,peak:Math.max(...peaks),observed:seq}
  }""")
        (out / (name + "-played.json")).write_text(json.dumps(info))
        print(
            name, info["total"], info["drops"], len(set(info["observed"])), flush=True
        )
        for i in range(page.evaluate("montage.length")):
            data = page.evaluate(
                "i=>montage[i].toDataURL('image/jpeg',.84).split(',')[1]", i
            )
            (out / f"{name}-{i}.jpg").write_bytes(base64.b64decode(data))
    browser.close()
