from pathlib import Path
import json,hashlib
p=Path(__file__).parent
old=p.parent/'never-whistle-at-night-51'
def put(n,v):(p/n).write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
voices=json.loads((old/'reads.json').read_bytes())['voices']
lines=[]
def say(k,s,t,v=1,**kw):
 lines.append(dict(id=k,speaker=s+'D',text=t,speed=v,accent='en-us',**kw))
say('late','Noah','My mom always told me never to whistle after dark.',1.084)
say('doubt','Noah',"I thought it was just another one of her superstitions.",1.11)
say('until','Noah','Until last night.',.922)
say('shift','Noah',"I'd just finished a twelve hour shift.",1.06)
say('alone','Noah','All I wanted was a cigarette and five minutes of peace.',1.103)
say('window','Mom','Mijo, I can see you from my kitchen.',1.078)
say('phone','Mom',"Don't start that whistling again.",1.073)
say('tired','Noah','Mom, seriously?',1.014)
say('rule','Mom',"If something answers you, don't whistle back.",1.065)
say('closer','Mom','Every time you answer, it gets closer.',1.057)
say('taunt','Noah','Real funny, asshole.',.98)
say('otra','Mom','¿Estás loco?',1.082)
say('tell','Mom','What did I tell you about whistling?',1.054)
say('jesus','Noah','Jesus Christ, Mom!',1.066)
say('smoke','Mom','And since when do you smoke?',1.038)
say('wait','Noah','Wait. You heard that guy whistling back too?',1.047)
say('guy','Mom','What guy?',.95)
say('name','Mom','Noah...',.913)
say('truth','Mom','I thought that was you standing under the streetlight.',.99)
say('funny','Noah','Real funny. Asshole.',.955)
say('how','Mom','And since WHEN do you smoke!',1.02)
say('notme','Noah','Wait, you heard that guy whistling back, too?',1.067)
say('there','Mom','I thought that was you... standing under the streetlight.',.943)
import sys
sys.path.insert(0,'tools')
import studio,english,voices as vox
for line in lines:
 if line['id']=='otra':line['phones']='ɛstˈɑs lˈoko?'
 if line['id']=='window':line['phones']='mˈiho, '+english.phones(dict(text="I can see you from my kitchen.",accent='en-us'),legacy=False)
 ph=line.get('phones') or english.phones(line,legacy=False)
 bad=set(ph)-set(vox.vocab)
 if bad:print(line['id'],ascii(ph),bad)
put('audio/cast.json',dict(voices={k:voices[k] for k in ['NoahD','MomD']},lines=lines))
put('project.json',dict(title='Never Whistle at Night | Performance studies 5.2',stage='preview',width=1080,height=1920,fps=30,frames=2250))
lic=json.loads((old/'licenses.json').read_bytes())
lic['assets/face.json']=dict(credit="MakeHuman Community",source="https://github.com/makehumancommunity/mpfb2/tree/232321450cb8f1090efb30dd70465c6749dc94d6/src/mpfb/data/targets/expression/units/caucasian",license="CC0 1.0 bundled asset data",approved=False,sha256=hashlib.sha256((p/'assets/face.json').read_bytes()).hexdigest())
put('licenses.json',lic)
put('captions/events.json',[])
timeline=[]
for name,start,end in [('Entry',0,590),('A',590,905),('Reply',905,1410),('B',1410,1650),('C',1650,2070),('D',2070,2250)]:
 scene=dict(id=name,start=start,end=end)
 if len(name)==1:
    scene['assets']=list(lic)
    (p/f'scenes/{name}.js').write_text('export {create} from "../shared/studies.js";\n')
 else:scene['planned']=True
 timeline.append(scene)
put('timeline.json',timeline)
