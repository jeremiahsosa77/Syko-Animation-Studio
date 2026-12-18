"""Freeze the exact C pose from the studio stage in world coordinates."""
from edit import *
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with ThreadingHTTPServer(('127.0.0.1',0),Quiet) as server, sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu'])
 page=browser.new_page()
 page.goto(f'http://127.0.0.1:{server.server_port}/tools/stage.html')
 page.evaluate('opts=>window.loadScene(opts)',dict(base='/'+p.as_posix()+'/',scene=proj.scenes[4],size=[540,960],fps=30,look={'probe':True}))
 page.evaluate('i=>window.film.renderFrame(i)',2010)
 data=page.evaluate("""()=>{
 const {world,eye}=window.subject
 world.updateMatrixWorld(true)
 let v=[],c=[],tri=[],l=[]
 world.focus.actors.traverseVisible(o=>{
 if(!o.isMesh||o.material.transparent)return
 let g=o.geometry,p=g.attributes.position,a=g.attributes.color,pt=eye.position.clone(),s=v.length/3,m=o.material.color
 for(let i=0;i<p.count;i++){
 o.getVertexPosition(i,pt).applyMatrix4(o.matrixWorld)
 v.push(pt.x,pt.y,pt.z)
 c.push(m.r*(a?a.getX(i):1),m.g*(a?a.getY(i):1),m.b*(a?a.getZ(i):1),1)
 }
 for(let i=0;i<(g.index?g.index.count:p.count);i++)tri.push(s+(g.index?g.index.getX(i):i))
 })
 world.traverseVisible(o=>{if(o.isPointLight)l.push([o.getWorldPosition(eye.position.clone()).toArray(),o.color.toArray(),o.intensity])})
 return JSON.stringify({cam:eye.matrixWorld.toArray(),fov:eye.fov,v,c,tri,l})
 }""")
 (work/'probe.json').write_text(data)
 print(len(data));browser.close();server.shutdown()
