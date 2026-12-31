# Dopisuje do modelu Piper czasy glosek: dzwiek + [77,-77,77,T,id...,czas...] w tej samej tablicy wyjsciowej
import struct,sys
def var(b,i):
    r=s=0
    while 1:
        c=b[i];i+=1;r|=(c&127)<<s;s+=7
        if c<128:return r,i
def ev(n):
    o=b''
    while 1:
        if n<128:return o+bytes([n])
        o+=bytes([n&127|128]);n>>=7
def pole(b):
    i=0
    while i<len(b):
        p=i;k,i=var(b,i);w=k&7
        if w==0:v,i=var(b,i)
        elif w==2:n,i=var(b,i);v=b[i:i+n];i+=n
        elif w==5:v=b[i:i+4];i+=4
        else:v=b[i:i+8];i+=8
        yield k>>3,w,v,b[p:i]
L=lambda f,d:ev(f<<3|2)+ev(len(d))+d
V=lambda f,n:ev(f<<3)+ev(n)
def wezel(typ,we,wy,atr=b''):return L(1,b''.join(L(1,x.encode())for x in we)+b''.join(L(2,x.encode())for x in wy)+L(3,('zosia_'+wy[0]).encode())+L(4,typ.encode())+atr)
ai=lambda n,v:L(5,L(1,n.encode())+V(3,v)+V(20,2))
def tens(n,dt,dims,raw):return L(5,b''.join(V(1,d)for d in dims)+V(2,dt)+L(8,n.encode())+L(9,raw))
b=open(sys.argv[1],'rb').read();wy=b'';ile=0
for f,w,v,r in pole(b):
    if f!=7:wy+=r;continue
    g=b''
    for F,_,x,R in pole(v):
        if F==1:
            P=list(pole(x))
            if any(a==2 and c==b'output' for a,_,c,_ in P):ile+=1;R=L(1,b''.join(L(2,b'zosia_dzwiek') if a==2 and c==b'output' else q for a,_,c,q in P))
        g+=R
    g+=wezel('Cast',['input'],['z_id'],ai('to',1))+wezel('Reshape',['z_id','z_ks'],['z_id4'])+wezel('Reshape',['/Ceil_output_0','z_ks'],['z_cz4'])
    g+=wezel('Shape',['z_id4'],['z_sh'])+wezel('Gather',['z_sh','z_3'],['z_T'])+wezel('Cast',['z_T'],['z_Tf'],ai('to',1))+wezel('Reshape',['z_Tf','z_ks'],['z_T4'])
    g+=wezel('Concat',['zosia_dzwiek','z_zn','z_T4','z_id4','z_cz4'],['output'],ai('axis',3))
    g+=tens('z_ks',7,[4],struct.pack('<4q',1,1,1,-1))+tens('z_3',7,[1],struct.pack('<q',3))+tens('z_zn',1,[1,1,1,3],struct.pack('<3f',77,-77,77))
    wy+=L(7,g)
assert ile==1;open(sys.argv[2],'wb').write(wy)
