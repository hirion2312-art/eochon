import json, struct, sys
P=[];N=[];I=[]
faces=[((1,0,0),(0,1,0),(0,0,1)),((-1,0,0),(0,1,0),(0,0,-1)),((0,1,0),(0,0,1),(1,0,0)),((0,-1,0),(0,0,-1),(1,0,0)),((0,0,1),(1,0,0),(0,1,0)),((0,0,-1),(-1,0,0),(0,1,0))]
for n,u,v in faces:
    b=len(P)
    for su,sv in [(-1,-1),(1,-1),(1,1),(-1,1)]:
        P.append([.5*(n[i]+su*u[i]+sv*v[i]) for i in range(3)]); N.append(list(n))
    I+=[b,b+1,b+2,b,b+2,b+3]
pb=b''.join(struct.pack('<3f',*p) for p in P); nb=b''.join(struct.pack('<3f',*n) for n in N); ib=b''.join(struct.pack('<H',i) for i in I); ib+=b'\0'*((4-len(ib)%4)%4)
binb=pb+nb+ib
g={"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],"meshes":[{"primitives":[{"attributes":{"POSITION":0,"NORMAL":1},"indices":2,"material":0}]}],
 "materials":[{"pbrMetallicRoughness":{"baseColorFactor":[.95,.55,.2,1],"metallicFactor":0,"roughnessFactor":.8}}],"buffers":[{"byteLength":len(binb)}],
 "bufferViews":[{"buffer":0,"byteOffset":0,"byteLength":len(pb)},{"buffer":0,"byteOffset":len(pb),"byteLength":len(nb)},{"buffer":0,"byteOffset":len(pb)+len(nb),"byteLength":len(I)*2}],
 "accessors":[{"bufferView":0,"componentType":5126,"count":len(P),"type":"VEC3","min":[-.5,-.5,-.5],"max":[.5,.5,.5]},{"bufferView":1,"componentType":5126,"count":len(N),"type":"VEC3"},{"bufferView":2,"componentType":5123,"count":len(I),"type":"SCALAR"}]}
js=json.dumps(g).encode(); js+=b' '*((4-len(js)%4)%4)
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(binb))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(binb),0x004E4942)+binb
open(sys.argv[1],'wb').write(out)
