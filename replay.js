function createDuck(){
 const T=THREE,canvas=$('duck'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.005,5)
 camera.up.set(0,0,1)
 renderer.setPixelRatio(Math.min(1.75,devicePixelRatio))
 scene.add(new T.HemisphereLight(0xffffff,0xacc4df,1.65))
 for(const [x,y,z,p] of [[2,-3,4,2.1],[-2,2,1,1.4]]){
  const light=new T.DirectionalLight(0xffffff,p);light.position.set(x,y,z);scene.add(light)
 }
 const [tree,parts]=duckModel,bodies=[scene],hinges=[]
 for(const [parent,p,q,name,axis] of tree){
  const body=new T.Group()
  body.position.fromArray(p);body.quaternion.set(...q.slice(1),q[0])
  bodies[parent].add(body);bodies.push(body)
  if(parent)hinges.push({body,rest:body.quaternion.clone(),axis:new T.Vector3(...axis),j:names.indexOf(name)})
 }
 if(hinges.length!==15||hinges.some(h=>h.j<0))throw Error('Modelo incompatible')
 function decode(str,Type){return new Type(Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer)}
 for(const [id,p,q,color,v,f] of parts){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(decode(v,Float32Array),3))
  geo.setIndex(new T.BufferAttribute(decode(f,Uint32Array),1))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:new T.Color(...color).convertSRGBToLinear(),flatShading:true,roughness:.65}))
  mesh.position.fromArray(p);mesh.quaternion.set(...q.slice(1),q[0])
  bodies[id].add(mesh)
 }
 const root=bodies[1],center=new T.Vector3(.025,0,.125)
 let az=-.8,el=.23,dist=.49,drag
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
  camera.position.set(Math.cos(az)*Math.cos(el),Math.sin(az)*Math.cos(el),Math.sin(el)).multiplyScalar(dist).add(center)
  camera.lookAt(center);renderer.render(scene,camera)
 }
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointermove=e=>{
  if(!drag)return
  az-=(e.clientX-drag[0])*.012;el=Math.max(-1.48,Math.min(1.48,el+(e.clientY-drag[1])*.012))
  drag=[e.clientX,e.clientY];draw()
 }
 canvas.onwheel=e=>{e.preventDefault();dist=Math.max(.2,Math.min(.95,dist+e.deltaY*.0004));draw()}
 $('reset').onclick=()=>{az=-.8;el=.23;dist=.49;draw()}
 function render(r){
  const g=r.safety.gravity
  root.quaternion.identity()
  if(g)root.quaternion.setFromUnitVectors(new T.Vector3(...g).normalize(),new T.Vector3(0,0,-1))
  for(const {body,rest,axis,j} of hinges){
   body.quaternion.copy(rest).multiply(new T.Quaternion().setFromAxisAngle(axis,r[$('pose').value][j]))
  }
  $('imu').textContent=g?'Inclinación por gravedad · Sin desplazamiento':'Tronco fijo · Sin gravedad válida'
  draw()
 }
 return {render,bodies}
}
let duck
function initReplay(){
 try{duck=createDuck()}catch(e){$('imu').textContent='3D no disponible. Comprueba WebGL y la carpeta assets.';console.warn(e)}
 $('pose').onchange=()=>duck?.render(rows[pos])
}
const movie=$('movie')
let url,offset=0,aligning=false
function setMovie(file){
 movie.pause()
 if(url)URL.revokeObjectURL(url)
 url=null;offset=0;aligning=false
 $('offset').value='0';$('trim').hidden=true
 movie.removeAttribute('src')
 if(file){url=file===true?'assets/demo.mp4':URL.createObjectURL(file);movie.src=url}
 movie.load()
 $('videoNote').textContent=url?'Cargando vídeo…':'Abre el vídeo de tu móvil para comparar.'
 $('align').disabled=true
 $('remove').hidden=!url
 $('cover').hidden=!!url
 if(!url)$('cover').textContent='Sin vídeo'
}
function syncMovie(t,force=false){
 if(!url||!finite(movie.duration)||aligning||movie.error)return
 const target=t+offset
 const inside=target>=0&&target<movie.duration
 $('cover').hidden=inside
 $('cover').textContent='Fuera del intervalo del vídeo'
 $('videoNote').textContent='Vídeo '+target.toFixed(3)+' s · Desfase '+offset.toFixed(3)+' s'
 if(!inside){movie.pause();return}
 // One clock drives both views. Native video playback can run ahead of
 // WebGL on a slow GPU. Seek to each displayed sample instead.
 if(force||Math.abs(movie.currentTime-target)>.0005)movie.currentTime=target
}
movie.onloadedmetadata=()=>{
 if(!url)return
 if(!finite(movie.duration)){ $('videoNote').textContent='Duración desconocida. Prueba con MP4 H.264.';return }
 $('align').disabled=false;$('vt').max=Math.max(0,movie.duration-.001)
 syncMovie(rows[pos].t,true)
}
movie.onerror=()=>{
 if(!url)return
 $('videoNote').textContent='Vídeo incompatible. Prueba con MP4 H.264.'
 $('cover').hidden=false;$('cover').textContent='Sin imagen';$('align').disabled=true
}
$('videoFile').onchange=e=>{const f=e.target.files[0];if(f){pause();setMovie(f)}e.target.value=''}
$('remove').onclick=()=>{pause();setMovie(null)}
$('addVideo').onclick=()=>$('videoFile').click()
$('offset').onchange=e=>{
 pause();offset=finite(e.target.valueAsNumber)?e.target.valueAsNumber:0
 e.target.value=offset;syncMovie(rows[pos].t,true)
}
function preview(t){
 movie.currentTime=Math.max(0,Math.min(+$('vt').max,t))
 $('vt').value=movie.currentTime
 $('videoNote').textContent='Vídeo '+movie.currentTime.toFixed(3)+' s · Registro '+rows[pos].t.toFixed(3)+' s'
}
$('align').onclick=()=>{
 pause();aligning=true;$('trim').hidden=false;$('cover').hidden=true
 preview(rows[pos].t+offset)
}
$('vt').oninput=e=>preview(+e.target.value)
$('prev').onclick=()=>preview(movie.currentTime-.04)
$('next').onclick=()=>preview(movie.currentTime+.04)
function finishAlign(save){
 if(save)offset=+(movie.currentTime-rows[pos].t).toFixed(4)
 $('offset').value=offset;aligning=false;$('trim').hidden=true;syncMovie(rows[pos].t,true)
}
$('match').onclick=()=>finishAlign(true)
$('cancel').onclick=()=>finishAlign(false)
