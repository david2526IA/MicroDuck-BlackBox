"""Rebuild local model and synthetic movie. Run from repository root."""
import base64, json, os, subprocess, sys
from pathlib import Path
os.environ.setdefault('MUJOCO_GL','egl')
import fast_simplification as fs
import mujoco as mj
import numpy as np

m=mj.MjModel.from_xml_path(sys.argv[1])
d=mj.MjData(m)
def encode(a,fmt):
    return base64.b64encode(a.astype(fmt).tobytes()).decode()
parts=[]
for i in np.where((m.geom_group==2)&(m.geom_dataid>=0))[0]:
    j=m.geom_dataid[i]
    a,b=m.mesh_vertadr[j],m.mesh_faceadr[j]
    v=m.mesh_vert[a:a+m.mesh_vertnum[j]]
    f=m.mesh_face[b:b+m.mesh_facenum[j]]
    if len(f)>400 and m.mesh(j).name not in ('top_head_shell','face_part','bottom_head_shell'):
        v,f=fs.simplify(v.copy(),f.copy(),target_count=max(400,len(f)//6))
    parts.append([int(m.geom_bodyid[i]),m.geom_pos[i].tolist(),m.geom_quat[i].tolist(),
                  m.mat_rgba[m.geom_matid[i],:3].tolist(),encode(v,'<f4'),encode(f,'<u4')])
body=[]
for i in range(1,m.nbody):
    j=m.body_jntadr[i]
    assert i==1 or (np.allclose(m.jnt_pos[j],0) and m.jnt_type[j]==mj.mjtJoint.mjJNT_HINGE)
    body.append([int(m.body_parentid[i]),m.body_pos[i].tolist(),m.body_quat[i].tolist(),m.joint(j).name,m.jnt_axis[j].tolist()])
Path('assets/model.js').write_text('// Pollen Robotics, simplified meshes CC BY-NC-SA 4.0. See LICENSE-MODELS.md\nconst duckModel='+json.dumps([body,parts],separators=(',',':')))
js="""const code=require('fs').readFileSync('BlackBox.html','utf8').split('<script>')[1].split('</script>')[0];console.log(new Function(code+';return example()')())"""
rows=[json.loads(line)['params'] for line in subprocess.check_output(['node','-e',js]).splitlines()]
cam=mj.MjvCamera()
cam.lookat[:]=[.025,0,.125]
cam.distance=.435
cam.azimuth=137
cam.elevation=-12
cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','576x432','-r','25','-i','-','-vcodec','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','assets/demo.mp4']
with mj.Renderer(m,height=432,width=576) as renderer,subprocess.Popen(cmd,stdin=subprocess.PIPE) as video:
    for s in rows[::2]:
        d.qpos[7:]=s['joints']
        angle=np.arctan2(s['safety']['gravity'][0],-s['safety']['gravity'][2])
        d.qpos[3:7]=[np.cos(angle/2),0,np.sin(angle/2),0]
        d.qpos[2]=.12
        mj.mj_forward(m,d)
        if abs(s['t']-7.64)<1e-6:
            Path('tools/reference.json').write_text(json.dumps(d.xpos[1:].tolist()))
        if d.ncon:
            d.qpos[2]-=min(c.dist for c in d.contact)
            mj.mj_forward(m,d)
        renderer.update_scene(d,camera=cam)
        video.stdin.write(renderer.render().tobytes())
    video.stdin.close()
    assert video.wait()==0
