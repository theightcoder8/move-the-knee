# Builds vendor/knee-meshes.js from knee.c. First: gcc -O3 -ffast-math knee.c -o knee -lm  (needs numpy, scipy, scikit-image, fast-simplification)
import subprocess,numpy as np,base64,json
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
import fast_simplification as fs
P=dict(femur=(1,.17,(-6,6,-3,24,-6,6),.5),tibia=(2,.17,(-6,6,-24,1,-6,5),.5),patella=(3,.13,(-3,3,-1,7,2,6),.3),meniscus=(4,.1,(-5,5,-1.6,.6,-4,4),.4),ligament=(5,.15,(-6,6,-8,15,-4,6),.5),
 cartF=(6,.12,(-6,6,-2,6,-6,5),.45),cartT=(7,.12,(-6,6,-3,1,-5,5),.4),cruciate=(8,.09,(-3,3,-4,3,-5,3),.4),muscle=(9,.24,(-9,9,-24,24,-9,8),.35),skin=(10,.32,(-10,10,-24,24,-10,10),.2))
out={};tot=0
for n,(k,h,b,red) in P.items():
    d=subprocess.check_output(['./knee','grid',str(k),str(h),*map(str,b),'g.f']).decode().split(); g=np.fromfile('g.f',np.float32).reshape([int(x) for x in d])
    v,f,_,_=marching_cubes(g,0); v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_reduction=red)
    gr=np.gradient(g); N=np.stack([map_coordinates(q,v.T,order=1) for q in gr],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    w=v*h+np.array([b[0],b[2],b[4]])
    # make sure faces wind outward
    fn=np.cross(w[f[:,1]]-w[f[:,0]],w[f[:,2]]-w[f[:,0]]); 
    if (np.einsum('ij,ij->i',fn,N[f[:,0]])>0).mean()<.5: f=f[:,::-1]
    B=lambda a:base64.b64encode(a.tobytes()).decode()
    big=len(w)>65535
    out[n]=dict(p=B(np.round(w*1000).astype(np.int16)),n=B(np.round(N*127).astype(np.int8)),i=B(f.astype(np.uint32 if big else np.uint16)),big=int(big)); tot+=len(f); print(n,len(w),len(f))
open('../vendor/knee-meshes.js','w').write('/* Surfaces of the modelled knee (simplified, made with code): positions in 1/1000 cm, normals, triangles, base64. */\nvar KNEE_MESH='+json.dumps(out,separators=(',',':'))+';\n'); print('triangles',tot)
