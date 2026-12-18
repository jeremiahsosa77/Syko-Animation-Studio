from edit import *
if __name__=='__main__':
 for name in sys.argv[1:]:
    proj.config['look']={'direction':name}
    start,end={'Call':(510,690),'Mirror':(690,870)}.get(name,(0,510))
    save(name,start,end,540)
    if name in ('A','B','C'):save(name,870,917,540)
