from cut import *
from html import escape
from pathlib import Path
def record():
 a={q['id']:q['text'] for d in (prior,p) for q in json.load(open(d/'audio/cast.json'))['lines']}
 a.update(smoke='AND SINCE WHEN DO YOU SMOKE?',wave2='You even waved at me.',sigh='Jesus Christ, Mom…',wait='Wait…',mijo='Mijo…',crazy='I thought she was crazy…',until='until something whistled back.')
 captions=[(16,95,'hook'),(96,149,'crazy'),(150,211,'until'),(218,284,'shift'),(357,418,'window'),(420,486,'rule'),(510,575,'closer'),(911,959,'funny'),(1659,1686,'otra'),(1686,1743,'telling'),(1753,1799,'smoke'),(1800,1858,'sigh'),(1872,1899,'wait'),(1900,1964,'ask'),(1969,2002,'guy2'),(2004,2063,'lamp'),(2071,2103,'mijo'),(2107,2153,'thought'),(2161,2217,'wave2')]
 lines=[[i,j,a[k]] for i,j,k in captions]
 def stamp(k):
    t=round(k*1000/30)
    return f'00:{t//60000:02}:{t//1000%60:02},{t%1000:03}'
 (dest/'SignalCut.srt').write_text('\n\n'.join(f'{k+1}\n{stamp(i)} --> {stamp(j)}\n{s}' for k,(i,j,s) in enumerate(lines))+'\n',encoding='utf8')
 (p/'captions/dialogue.json').write_text(json.dumps(lines,indent=2))
 chunks=[]
 for d in [prior,p]:
    for k in (['how','jesus','notme','there'] if d==prior else ['smoke','sigh','ask','thought','wave2']):
        name='performance' if d==prior else 'signal'
        samples=sf.read(d/f'audio/auditions/{name}/{k}.wav')[0]
        chunks.extend([samples*.49/np.max(abs(samples)),np.zeros(9820)])
    if d==prior:chunks.append(np.zeros(35000))
 sf.write(dest/'Reads.wav',np.hstack(chunks),48000)
 return lines
def layout():
 lines=record()
 source=(prior/'room.html').read_text('utf-8-sig')
 html=source[:source.index('<header>')].replace('5.2','5.3').replace('#e7b978','#f1b878')
 html+="""
<style>
main{gap:6%;padding:2em 0;grid-template-columns:minmax(250px,1fr) 1.1fr}
h1{font-size:clamp(44px,5.1vw,73px)}
button{padding:.74em 1em}
button span{white-space:nowrap}
video{border:0;height:min(76vh,815px)}
.player{border-radius:6px;overflow:hidden;background:#020506;border:1px solid #3a484a;box-shadow:0 19px 48px #0007}
.caption{padding:1.2em .1em 0;font-size:11px}
#note{min-height:2em;margin:.87em 0;font-size:.93em}
small{letter-spacing:.12em}
.strip{height:auto;max-height:none;width:100%;border-radius:3px;margin-top:1rem}
video::cue{font-size:80%;background:#04090cce;color:#fff}
@media(max-width:730px){main{display:block}h1{font-size:41px}video{height:54vh}button{padding:.74em .3em}}
</style>
<header><div>Night studies &nbsp; / &nbsp; 05.3</div><nav><a href="#screen">Screen</a><a href="#tests">Compare</a><a href="#listen">Listen</a><a href="#notes">Notes</a></nav></header>
<main id=screen><div><div class=player><video id=film controls playsinline preload="metadata" poster="SignalCut.jpg" src="SignalCut.mp4"></video></div>
<div class=caption><span id=tag>Cut 01 / 2,445 f</span><label><input type=checkbox id=cc> Dialogue</label><label><input type=checkbox id=repeat> Loop</label></div></div>
<div><small>Psychological horror &nbsp; / &nbsp; Review cut</small>
<h1>Never Whistle<br><i>at Night</i></h1>
<p>My mom always told me never to whistle at night.<br>I thought she was crazy…</p>
<button aria-pressed=true><b>01</b> The story cut <span>1:21.5</span></button>
<button><b>02</b> Coming home <span>0:19.7</span></button>
<button><b>03</b> Front camera <span>0:08</span></button>
<button><b>04</b> The landing <span>0:19</span></button>
<button><b>05</b> Under the light <span>0:07.5</span></button>
<p id=note>Start with the uninterrupted cut. Headphones recommended.</p>
<small id=format>360 × 640 &nbsp; • &nbsp; 30 fps &nbsp; • &nbsp; Stereo</small>
</div></main>
<section id=tests><small>Watch after the film</small><h2>Who’s behind him?</h2>
<p>From left to right &nbsp; / &nbsp; 5.2 original &nbsp; · &nbsp; A &nbsp; Damp hair &nbsp; · &nbsp; B &nbsp; Incomplete Noah</p>
<video class=strip src="Three.mp4" poster="Designs.jpg" controls loop playsinline preload=metadata></video>
<p>The three cameras share the same four seconds. B appears in the story cut.</p>
<details><summary>Faces and gesture &nbsp; / &nbsp; full-size comparison</summary><a href="Designs.jpg"><img src="Designs.jpg" alt="Three versions at frame 1561"></a></details>
<details><summary>Character acting &nbsp; / &nbsp; 5.2 on the left of each pair</summary><a href="Acting.jpg"><img src="Acting.jpg" alt="Before and after, four pairs"></a></details>
<details><summary>Two ignitions &nbsp; / &nbsp; same hand movement, 20 frames apart</summary><a href="Signal.jpg"><img src="Signal.jpg" alt="Balcony versus streetlight"></a></details></section>
<section id=listen><small>Listening tests</small><h2>Distance and delivery</h2>
<div class=grid><div><small>Stereo · reply to knocks</small><audio controls preload=metadata src="Wide.wav"></audio></div>
<div><small>Mono phone simulation · same passage</small><audio controls preload=metadata src="Ear.wav"></audio></div></div>
<p>Listen for the answer moving from the room to his ear. The simulation sums both channels and limits frequencies to 310–5,100 Hz.</p>
<small>Dry voice takes · 5.2 then 5.3</small><audio controls preload=metadata src="Reads.wav"></audio>
<p>Same provisional D voices. Listen for the change in how Noah answers his mother and the hesitation in her last line.</p></section>
<section id=notes><small>Creative approval pending</small><h2>Review notes</h2>@@NOTES@@</section>
<footer>Private preview &nbsp; / &nbsp; 5.3<a href="#screen">Back to screen ↑</a></footer>
<script>
const lines=@@LINES@@,video=document.querySelector('#film'),btn=[...document.querySelectorAll('button')],media=[...document.querySelectorAll('video,audio')]
const cuts=['SignalCut','Hook','Mirror','Landing','Copy'],start=[0,0,1410,1650,2220],count=[2445,590,240,570,225]
let current=0,track=video.addTextTrack("captions","Dialogue","en")
function setCues(){
 track.mode="hidden"
 while(track.cues.length)track.removeCue(track.cues[0])
 for(let [a,b,t] of lines){
   if(a<start[current]||b>start[current]+count[current])continue
   let cue=new VTTCue((a-start[current])/30,(b-start[current])/30,t)
   cue.line=-4;track.addCue(cue)
 }
 track.mode=document.querySelector('#cc').checked?'showing':'hidden'
}
document.querySelector('#cc').onchange=setCues
video.onloadedmetadata=setCues
setCues()
document.querySelector('#repeat').onchange=e=>video.loop=e.target.checked
media.forEach(m=>m.onplay=()=>media.forEach(a=>{if(a!==m)a.pause()}))
btn.forEach((b,i)=>b.onclick=()=>{
 current=i;btn.forEach(c=>c.setAttribute("aria-pressed",c===b))
 video.poster=cuts[i]+".jpg";video.src=cuts[i]+".mp4"
 document.querySelector('#tag').textContent='Cut 0'+(i+1)+' / '+count[i].toLocaleString('en-US')+' f'
 document.querySelector('#format').textContent=(i?'540 × 960':'360 × 640')+'   •   30 fps   •   Stereo'
 document.querySelector('#note').textContent=['Start with the uninterrupted cut. Headphones recommended.','Does their private signal read without dialogue?','When do you notice the second face?','Does the relief last just long enough?','Do you know where the real Noah is?'][i]
 if(innerWidth<731)video.scrollIntoView({block:'center'})
 video.play().catch(()=>{})
})
</script></html>"""
 import markdown
 notes=markdown.markdown((p/'PROGRESS.md').read_text('utf-8-sig'),extensions=['tables'])
 (dest/'INDEX.html').write_text(html.replace('@@LINES@@',json.dumps(lines)).replace('@@NOTES@@','<article>'+notes+'</article>'),encoding='utf8')
if __name__=='__main__':layout()
