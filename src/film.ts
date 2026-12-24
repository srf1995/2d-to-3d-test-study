export const film = `
varying vec2 v;
uniform sampler2D city,mirror;
uniform float night,t,aspect,horizon,sunX;
uniform vec2 px;
float hash(vec2 p){
vec3 p3=fract(p.xyx*.1031);
p3+=dot(p3,p3.yzx+33.33);
return fract((p3.x+p3.y)*p3.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float cloud(vec2 p){float f=0.,a=.54;for(int i=0;i<6;i++){f+=n(p)*a;p=p*2.09+13.2;a*=.5;}return f;}
vec3 sky(vec2 uv){
float h=max(0.,uv.y-horizon);
vec2 q=vec2((uv.x-sunX)*aspect,h-.245);
float d=length(q);
vec3 a=mix(vec3(1.,.57,.35),vec3(.99,.51,.52),smoothstep(.09,.36,h));
a=mix(a,vec3(.19,.26,.52),smoothstep(.3,.85,h));
a+=vec3(.46,.36,.15)*exp(-d*5.);
vec3 c=mix(a,mix(vec3(.52,.28,.48),vec3(.025,.065,.20),smoothstep(.0,.56,h)),night);
float f=cloud(vec2(q.x*3.+sin(t*.261799)*.05,h*13.)+cloud(q*4.)*.67);
c=mix(c,mix(vec3(1.,.72,.56)-h*.41,vec3(.21,.23,.48),night),smoothstep(.48,.68,f)*.64);
c+=vec3(.26,.13,.07)*smoothstep(.46,.52,f)*(1.-smoothstep(.52,.56,f))*(1.-night);
c=mix(c,mix(vec3(1.,.97,.74),vec3(.92,.94,1.),night),1.-smoothstep(.064-night*.032,.066-night*.032,d));
c+=night*step(.997,hash(floor(uv*vec2(540.,320.))))*smoothstep(.23,.6,h)*.6;
for(int i=0;i<7;i++){
float k=float(i);
vec2 bird=q-vec2(-.16+k*.041+.065*sin(t*.2618),.16+.045*sin(k*4.)+.013*cos(t*.5236+k));
float wing=abs(bird.x);
float line=abs(bird.y-wing*(.55+.33*sin(t*3.14159+k)) + wing*wing*22.);
c=mix(c,vec3(.16,.105,.19),.92*(1.-smoothstep(.0006,.002,line))*(1.-smoothstep(.009,.021,wing)));}
return c;}
vec3 river(){
float h=horizon-v.y;
vec2 p=vec2(v.x*aspect*36.,v.y*225.)/(.65+h*2.);
vec2 flow=vec2(sin(t*.261799),cos(t*.261799))*4.;
float f=n(p+flow)-.5+.55*(n(p*2.-flow)-.5);
vec2 uv=v+vec2(f*.044,f*.135)*(.25+h*4.);
vec4 m=texture2D(mirror,uv);
vec3 base=mix(vec3(.31,.27,.44),vec3(.035,.085,.21),night);
vec3 c=mix(sky(vec2(uv.x,horizon+h)),m.rgb,m.a);
c=mix(c,base,.28+h*1.08-f*.23);
float shine=abs(v.x-sunX+f*.16);
c+=vec3(1.,.65,.28)*exp(-shine*25.)*smoothstep(.08,.36,f)*1.8;
return c+f*.126;}
void main(){
vec4 a=texture2D(city,v);
vec3 c=v.y<horizon?river():sky(v);
c=mix(c,a.rgb,a.a);
vec3 glow=vec3(0.);
float edge=0.;
for(int i=0;i<8;i++){
float angle=float(i)*.785398;
vec2 offset=px*vec2(cos(angle),sin(angle));
vec4 nearColor=texture2D(city,v+offset);
edge=max(edge,length(a.rgb-nearColor.rgb));
glow+=max(vec3(0.),texture2D(city,v+offset*5.).rgb-.63);}
c+=glow*.115*night;
c*=1.-.19*smoothstep(.33,.86,edge)*a.a*(1.-night);
c*=1.-.35*dot(v-.5,v-.5);
c+=(hash(gl_FragCoord.xy)-.5)*.042;
gl_FragColor=vec4(c,1.);}
`;
