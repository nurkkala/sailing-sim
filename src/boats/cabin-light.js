import * as T from 'three'

// Bake a small occupancy grid in hull coordinates once, when the cabin opens.
// Sampling progressively coarser levels gives soft contact shadows without
// a shadow pass per lamp. A moving hull and camera need no new bake.
export function cabinShade(sole){
 const w=128,h=80,d=320
 const voxels=new Uint8Array(w*h*d)
 sole.updateWorldMatrix(true,true)
 const local=sole.matrixWorld.clone().invert(),matrix=new T.Matrix4()
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 const materials=new Set()
 // Sweep parallel lines over each triangle. All coordinates are now in cells.
 function triangle(){
  const n=Math.ceil(Math.max(a.distanceTo(b),a.distanceTo(c)))||1
  const m=Math.ceil(b.distanceTo(c))||1
  for(let i=0;i<=n;i++){
   const t=i/n,k=Math.ceil(t*m)||1
   const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t
   const dx=(c.x-b.x)*t/k,dy=(c.y-b.y)*t/k,dz=(c.z-b.z)*t/k
   for(let j=0;j<=k;j++){
    const u=Math.floor(x+dx*j),v=Math.floor(y+dy*j),r=Math.floor(z+dz*j)
    voxels[u+w*(v+h*r)]=255
   }
  }
 }
 for(const mesh of sole.children){
  if(!mesh.isMesh||!mesh.material.isMeshStandardMaterial)continue
  mesh.castShadow=mesh.receiveShadow=true
  materials.add(mesh.material)
  matrix.multiplyMatrices(local,mesh.matrixWorld)
  const {index,attributes:{position}}=mesh.geometry
  const read=(p,i)=>p.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(matrix)
   .multiplyScalar(32).add(origin)
  for(let i=0;i<(index||position).count;i+=3){
   read(a,i);read(b,i+1);read(c,i+2);triangle()
  }
 }
 const grid=new T.Data3DTexture(voxels,w,h,d)
 grid.format=T.RedFormat
 grid.generateMipmaps=true
 grid.minFilter=T.LinearMipmapLinearFilter
 grid.magFilter=T.LinearFilter
 grid.needsUpdate=true
 for(const m of materials)m.onBeforeCompile=shader=>{
  shader.uniforms.toSole={value:local}
  shader.uniforms.fittings={value:grid}
  const varying='varying vec3 cabinPos, cabinNormal;\n'
  shader.vertexShader=varying+'uniform mat4 toSole;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   mat4 frame=toSole*modelMatrix;
   cabinPos=(frame*vec4(position,1.)).xyz;
   cabinNormal=mat3(frame)*normal;`)
  shader.fragmentShader=varying+'uniform highp sampler3D fittings;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`
   #include <aomap_fragment>
   vec3 size=vec3(textureSize(fittings,0));
   vec3 cell=cabinPos*32.+vec3(64.,8.,160.);
   vec3 n=normalize(cabinNormal)*(gl_FrontFacing?1.:-1.);
   float nearWall=textureLod(fittings,(cell+n*2.4)/size,1.45).r;
   float join=textureLod(fittings,(cell+n*5.1)/size,2.55).r;
   float shade=textureLod(fittings,(cell+n*7.8+vec3(0.,3.,0.))/size,3.2).r;
   float light=exp(-1.25*nearWall-1.65*join-2.16*shade);
   reflectedLight.indirectDiffuse*=light;
   reflectedLight.indirectSpecular*=light;
   reflectedLight.directDiffuse*=mix(.23,1.,light);`)
 }
 return ()=>local.copy(sole.matrixWorld).invert()
}
const origin=new T.Vector3(64,8,160)
