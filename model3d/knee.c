// Knee model as signed distance functions (cm). x lateral+, y up, z front. Orthographic render or surface sampling.
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float x,y,z;}V;
static V v(float x,float y,float z){V a={x,y,z};return a;}
static V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static float len(V a){return sqrtf(dot(a,a));}
static float smin(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}
static float smax(float a,float b,float k){return -smin(-a,-b,k);}
static float ell(V p,V c,V r){V q=sub(p,c);V a=v(q.x/r.x,q.y/r.y,q.z/r.z),b=v(a.x/r.x,a.y/r.y,a.z/r.z);float k0=len(a),k1=len(b);return k1<1e-5f?-fminf(r.x,fminf(r.y,r.z)):k0*(k0-1)/k1;}
static float cone(V p,V a,V b,float ra,float rb){V pa=sub(p,a),ba=sub(b,a);float h=dot(pa,ba)/dot(ba,ba);h=h<0?0:h>1?1:h;return len(sub(pa,v(ba.x*h,ba.y*h,ba.z*h)))-(ra+(rb-ra)*h);}
static float flat(V p,V a,V b,float ra,float rb,float s){p.z=a.z+(p.z-a.z);V q=p;float cz=a.z+(b.z-a.z)*((p.y-a.y)/(b.y-a.y));q.z=cz+(p.z-cz)*s;return cone(q,a,b,ra,rb)/s;}
static float femur(V p){
 float d=cone(p,v(0.3,26,0.9),v(0,8,0.2),1.35,1.55);
 d=smin(d,cone(p,v(0,9,0.1),v(0,3.6,-.2),1.5,2.7),2.2);
 d=smin(d,ell(p,v(-2.25,1.9,-.9),v(1.75,2.25,3.1)),1.3);
 d=smin(d,ell(p,v(2.25,2.0,-.9),v(1.8,2.2,3.2)),1.3);
 d=smin(d,ell(p,v(-3.5,3.4,-.6),v(1,1.2,1.2)),1.);
 d=smin(d,ell(p,v(3.5,3.3,-.6),v(.95,1.1,1.2)),1.);
 d=smax(d,-cone(p,v(0,-.3,-5),v(0,-.1,1.4),1.25,.75),.7);
 d=smax(d,-cone(p,v(0,6,4.1),v(0,.2,3.2),1.1,1.0),.9);
 return d;}
static float tibia(V p){
 float d=ell(p,v(-1.9,-1.75,-.4),v(2.15,1.0,2.6));
 d=smin(d,ell(p,v(1.9,-1.75,-.4),v(2.15,1.0,2.5)),.8);
 d=smin(d,cone(p,v(0,-2.6,-.3),v(0,-8.5,0),2.7,1.55),1.6);
 d=smin(d,cone(p,v(0,-8,0),v(-.2,-26,-.3),1.5,1.2),1.);
 d=smin(d,ell(p,v(.3,-5.2,1.9),v(.95,1.5,.9)),1.3);
 d=smin(d,cone(p,v(-.45,-1.2,-.4),v(-.4,-.55,-.4),.45,.18),.4);
 d=smin(d,cone(p,v(.45,-1.2,-.4),v(.4,-.6,-.4),.45,.18),.4);
 return d;}
static float fibula(V p){float d=ell(p,v(3.55,-3.9,-1.7),v(.95,1.2,1.05));return smin(d,cone(p,v(3.6,-5,-1.6),v(3.3,-26,-1.2),.62,.58),.9);}
static float patella(V p){float d=ell(p,v(0,3.4,3.75),v(2.05,1.9,1.0));return smin(d,ell(p,v(0,2.1,3.75),v(1.1,1.5,.75)),1.1);}
static float menisc(V p){float d=1e9;for(int s=-1;s<=1;s+=2){V q=sub(p,v(2.15*s,-.55,-.4));float r=sqrtf(q.x*q.x*1.25f+q.z*q.z*.62f)-1.55f;float e=sqrtf(r*r+q.y*q.y)-.42f;d=fminf(d,e);}return d*.75f;}
static float ligs(V p){
 float d=flat(p,v(0,1.2,3.75),v(.3,-5.1,2.95),.95,.75,2.2);
 d=fminf(d,flat(p,v(0,13,2.6),v(0,4.9,4.0),1.35,1.35,2.2));
 d=fminf(d,cone(p,v(-4.15,3.2,-.4),v(-2.6,-6.2,.5),.5,.45));
 d=fminf(d,cone(p,v(4.15,3.1,-.5),v(3.85,-3.3,-1.5),.38,.32));
 return d;}
static float muscle(V p,int*m){
 float a[9];
 a[0]=smin(ell(p,v(.2,17,3.6),v(2.1,9.5,1.7)),cone(p,v(.2,20,3.3),v(.3,30,3.2),1.9,2.2),1);
 a[1]=smin(ell(p,v(-3.1,8.2,2.0),v(1.9,4.6,2.0)),cone(p,v(-3.2,11,1.6),v(-3.4,30,1.),1.8,2.4),1.4);
 a[2]=smin(ell(p,v(3.3,12.5,1.8),v(1.95,6.2,2.1)),cone(p,v(3.6,14,1.4),v(3.6,30,1.),1.9,2.6),1.4);
 a[3]=cone(p,v(-4.6,2,-2.4),v(-4.4,30,-2.6),1.0,2.4);
 a[4]=cone(p,v(4.3,1,-2.6),v(4.2,30,-2.6),.9,2.4);
 a[5]=smin(ell(p,v(-2.9,-10.5,-2.5),v(2.5,7.6,2.6)),cone(p,v(-2.6,-3,-2.6),v(-1.6,-26,-2.2),1.3,1.2),1.);
 a[6]=smin(ell(p,v(3.0,-9.5,-2.7),v(2.3,6.8,2.5)),cone(p,v(2.6,-3,-2.6),v(1.6,-26,-2.2),1.2,1.1),1.);
 a[7]=smin(ell(p,v(2.3,-11.5,.6),v(1.6,7.5,1.5)),cone(p,v(2.2,-14,.5),v(.9,-26,.7),1.2,.8),1.);
 a[8]=cone(p,v(3.9,-5,-.8),v(3.4,-26,-.8),.9,1.2);
 int k=0;for(int i=1;i<9;i++)if(a[i]<a[k])k=i;*m=k;return a[k];}
static float skin(V p){int m;
 float d=cone(p,v(0,30,0),v(0,9,0),7.4,5.7);
 d=smin(d,cone(p,v(0,9,0),v(0,1,.1),5.5,4.75),3);
 d=smin(d,cone(p,v(0,1,.1),v(0,-4,-.3),4.6,4.5),3);
 d=smin(d,ell(p,v(0,-10.5,-1.2),v(5.3,8.8,5.2)),3.5);
 d=smin(d,cone(p,v(0,-10,-.8),v(0,-28,-.8),4.4,3.0),3);
 d=smin(d,ell(p,v(0,3.3,4.3),v(2.4,2.5,1.15)),1.8);
 d=smin(d,ell(p,v(-3.3,7.6,2.4),v(2.1,3.7,2.4)),2.2);
 d=smin(d,flat(p,v(0,1.,4.1),v(.3,-5.2,3.6),1.,.9,1.6),1.4);
 d=smax(d,-ell(p,v(-2.9,1.6,5.9),v(1.2,2.2,1.0)),1.6);
 d=smax(d,-ell(p,v(2.9,1.6,5.9),v(1.2,2.2,1.0)),1.6);
 return d;}
static float fcart(V p){float c=smin(p.y-1.3f-.25f*fabsf(p.z),smax(1.2f-p.z,p.y-4.6f,2.5f),1.6f);return smax(femur(p)-.2f,c,.5f);}
static float tcart(V p){return smax(smax(tibia(p)-.17f,-(p.y+1.45f),.25f),.62f-fabsf(p.x),.3f);}
static float cruc(V p){float a=cone(p,v(1.05,1.5,-2.0),v(-.25,-1.15,.75),.4,.52),b=cone(p,v(-1.0,1.1,-.4),v(.1,-2.0,-2.7),.48,.42);return fminf(a,b);}
static float one(V p,int k){int m;switch(k){case 1:return femur(p);case 2:return fminf(tibia(p),fibula(p));case 3:return patella(p);case 4:return menisc(p);case 5:return ligs(p);case 6:return fcart(p);case 7:return tcart(p);case 8:return cruc(p);case 9:return muscle(p,&m);case 10:return skin(p);}return 1;}
static int MASK; // 1 femur 2 tib 4 fib 8 pat 16 menisc 32 lig 64 muscle 128 skin
static float map(V p,int*id){float b=1e9,d;*id=0;int m;
#define T(bit,f,i) if(MASK&bit){d=f;if(d<b){b=d;*id=i;}}
 T(1,femur(p),1)T(2,tibia(p),2)T(4,fibula(p),3)T(8,patella(p),4)T(16,menisc(p),5)T(32,ligs(p),6)
 if(MASK&64){d=muscle(p,&m);if(d<b){b=d;*id=10+m;}}
 T(128,skin(p),20)
 return b;}
static V rot(V p,float a){float c=cosf(a),s=sinf(a);return v(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
static V nrm(V p){int i;float e=.02f;V n=v(map(v(p.x+e,p.y,p.z),&i)-map(v(p.x-e,p.y,p.z),&i),map(v(p.x,p.y+e,p.z),&i)-map(v(p.x,p.y-e,p.z),&i),map(v(p.x,p.y,p.z+e),&i)-map(v(p.x,p.y,p.z-e),&i));float l=len(n)+1e-9f;return v(n.x/l,n.y/l,n.z/l);}
int main(int c,char**a){
 if(!strcmp(a[1],"grid")){int k=atoi(a[2]);float h=atof(a[3]),b[6];for(int i=0;i<6;i++)b[i]=atof(a[4+i]);int nx=(b[1]-b[0])/h+1,ny=(b[3]-b[2])/h+1,nz=(b[5]-b[4])/h+1;float*o=malloc(4l*nx*ny*nz);long q=0;
  for(int i=0;i<nx;i++)for(int j=0;j<ny;j++)for(int l=0;l<nz;l++)o[q++]=one(v(b[0]+i*h,b[2]+j*h,b[4]+l*h),k);printf("%d %d %d",nx,ny,nz);FILE*f=fopen(a[10],"wb");fwrite(o,4,q,f);fclose(f);return 0;}
 MASK=atoi(a[2]);
 if(!strcmp(a[1],"render")){ // render mask yawdeg W H halfwidth ycentre out
  float yaw=atof(a[3])*M_PI/180;int W=atoi(a[4]),H=atoi(a[5]);float hw=atof(a[6]),yc=atof(a[7]);
  float*o=calloc(W*H*5,4);
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){float x=(i+.5f-W/2.f)/(W/2.f)*hw,y=yc-(j+.5f-H/2.f)/(W/2.f)*hw,t=0;int id;float*q=o+(j*W+i)*5;
   for(int k=0;k<220&&t<28;k++){V p=rot(v(x,y,14-t),yaw);float d=map(p,&id);if(d<.004f){V n=nrm(p);n=rot(n,-yaw);q[0]=14-t;q[1]=n.x;q[2]=n.y;q[3]=n.z;q[4]=id;break;}t+=d*.75f;}}
  FILE*f=fopen(a[8],"wb");fwrite(o,4,W*H*5,f);fclose(f);
 }else{ // sample mask n ymin ymax out
  int n=atoi(a[3]);float y0=atof(a[4]),y1=atof(a[5]);FILE*f=fopen(a[6],"wb");srand(7);
  for(int i=0;i<n;){V p=v(rand()/(float)RAND_MAX*12-6,y0+rand()/(float)RAND_MAX*(y1-y0),rand()/(float)RAND_MAX*12-6);int id;float d=map(p,&id);if(fabsf(d)>.5f)continue;
   for(int k=0;k<25;k++){V g=nrm(p);d=map(p,&id);p=v(p.x-g.x*d*.8f,p.y-g.y*d*.8f,p.z-g.z*d*.8f);}
   if(fabsf(map(p,&id))>.02f||p.y<y0||p.y>y1)continue;V g=nrm(p);float r[7]={p.x,p.y,p.z,(float)id,g.x,g.y,g.z};fwrite(r,4,7,f);i++;}
  fclose(f);}
}
