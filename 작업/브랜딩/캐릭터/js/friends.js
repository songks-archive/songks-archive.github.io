// 캐릭터 페이지 표지: 네 캐릭터가 숨 쉬고, 눈을 깜박이고, 손을 흔듭니다
(() => {
const items = [...document.querySelectorAll("#fr-names > li")];
const hover = [0, 0, 0, 0]; // 마우스를 올린 캐릭터는 1
const boost = [0, 0, 0, 0]; // 더 크게 움직이는 정도. 0에서 1까지 천천히 바뀝니다

// ========== 이름 ==========
items.forEach((li, i) => {
    const b = li.querySelector(".fr-name");
    b.addEventListener("pointerenter", () => (hover[i] = 1));
    b.addEventListener("pointerleave", () => (hover[i] = 0));
    b.addEventListener("focus", () => (hover[i] = b.matches(":focus-visible") ? 1 : hover[i]));
    b.addEventListener("blur", () => (hover[i] = 0));
});

// ========== 브랜딩 기획서: 펼치면 그 자리로 내려가고, 접으면 그림으로 돌아옵니다 ==========
const plan = document.getElementById("brief");
const glide = (top) => scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
plan.addEventListener("shown.bs.collapse", () => glide(plan.getBoundingClientRect().top + scrollY - document.querySelector(".sh").offsetHeight));
plan.addEventListener("hide.bs.collapse", () => glide(0));

// ========== 움직이는 그림 (WebGL). 안 되는 기기에서는 멈춘 그림이 보입니다 ==========
const still = document.getElementById("fr-still");
const cv = document.getElementById("fr-gl");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const g=cv.getContext('webgl2',{alpha:false,antialias:false});
if(!g){cv.remove();return;}
const VS=`#version 300 es
in vec2 a;out vec2 s;void main(){s=a*.5+.5;s.y=1.-s.y;gl_Position=vec4(a,0,1);}`;
// 좌표는 모두 원본 장면(2720x1530)의 픽셀 기준
const FS=`#version 300 es
precision highp float;in vec2 s;out vec4 o;uniform sampler2D T;uniform vec4 V;uniform float t;uniform float h[4];uniform float bl[4];
const vec2 Z=vec2(2720.,1530.);
float M(vec2 p,vec2 c,vec2 r,float f){return 1.-smoothstep(.8,f,length((p-c)/r));}
vec2 R(vec2 p,vec2 c,float a){vec2 d=p-c;float C=cos(a),S=sin(a);return vec2(C*d.x+S*d.y,C*d.y-S*d.x)-d;}
vec2 body(vec2 p,vec2 c,vec2 r,float base,float a){float m=M(p,c,r,1.35);float k=min(p.y-base,0.);return vec2((p.x-c.x)*a*.45,-k*a)*m;}
vec3 eye(vec3 col,vec2 p,vec2 c,vec2 r,float b){
 vec2 q=(p-c)/r;if(b<.01||abs(q.x)>=1.)return col;
 float e=sqrt(1.-q.x*q.x),top=c.y-r.y*e,bot=c.y+r.y*e;
 float shut=c.y+r.y*.5*e;float up=mix(top,shut,b),lo=mix(bot,shut,b);
 if(p.y<top-1.||p.y>bot+1.)return col;
 vec3 lid=p.y<shut?texture(T,vec2(p.x,top-4.-(p.y-top)*.3)/Z).rgb:texture(T,vec2(p.x,bot+4.+(bot-p.y)*.3)/Z).rgb;
 float cover=max(1.-smoothstep(up-1.5,up+1.5,p.y),smoothstep(lo-1.5,lo+1.5,p.y));
 col=mix(col,lid,cover);
 float line=(1.-smoothstep(1.6,3.6,abs(p.y-up)))*smoothstep(.1,.4,b)*smoothstep(0.,.35,e);
 return mix(col,vec3(.09,.06,.05),line);}
void main(){
 vec2 p=(V.xy+s*V.zw)*Z,d=vec2(0);
 float A=1.+h[0]*1.3,B=1.+h[1]*1.3,C=1.+h[2]*1.3,D=1.+h[3]*1.3;
 // 숨쉬기
 d+=body(p,vec2(590,980),vec2(290,360),1290.,.011*A*sin(t*1.75));
 d+=body(p,vec2(1090,850),vec2(250,370),1180.,.012*B*sin(t*2.1+1.3));
 d+=body(p,vec2(1650,880),vec2(255,360),1200.,.011*C*sin(t*1.5+2.4));
 d+=body(p,vec2(2170,960),vec2(310,370),1300.,.012*D*sin(t*1.95+3.9));
 // 고개
 d+=R(p,vec2(580,930),.020*A*sin(t*1.05))*M(p,vec2(530,720),vec2(245,255),1.4);
 d+=R(p,vec2(1080,830),.024*B*sin(t*1.3+.8))*M(p,vec2(1070,600),vec2(240,240),1.4);
 d+=R(p,vec2(1630,890),.018*C*sin(t*.9+2.))*M(p,vec2(1640,660),vec2(225,235),1.4);
 d+=R(p,vec2(2180,920),.021*D*sin(t*1.15+3.1))*M(p,vec2(2185,680),vec2(265,240),1.4);
 // 손 흔들기, 꼬리, 새싹
 d+=R(p,vec2(1275,830),(.055+.05*h[1])*sin(t*4.2))*M(p,vec2(1372,680),vec2(72,85),1.75);
 d+=R(p,vec2(1780,1130),.045*C*sin(t*1.6))*M(p,vec2(1865,985),vec2(95,160),1.5);
 d+=R(p,vec2(2360,1200),.055*D*sin(t*2.+1.))*M(p,vec2(2465,1075),vec2(75,130),1.6);
 d+=R(p,vec2(960,1110),.030*B*sin(t*1.8+2.))*M(p,vec2(860,1060),vec2(80,80),1.5);
 d+=R(p,vec2(527,545),.07*A*sin(t*2.3+.6))*M(p,vec2(510,485),vec2(80,55),1.7);
 // 바람에 흔들리는 잎과 물결
 float w=(1.-smoothstep(250.,900.,p.x))*(1.-smoothstep(250.,760.,p.y));
 d+=vec2(7.*sin(t*.9+p.y*.004)+3.*sin(t*1.7+p.x*.012),3.*sin(t*1.2+p.x*.009))*w;
 float wa=smoothstep(2390.,2470.,p.x)*smoothstep(905.,935.,p.y)*(1.-smoothstep(985.,1030.,p.y));
 d+=vec2(4.*sin(t*2.+p.y*.13),1.5*sin(t*2.6+p.x*.05))*wa;
 p+=d;
 vec3 c=texture(T,p/Z).rgb;
 c=eye(c,p,vec2(521.5,745.6),vec2(29,30),bl[0]);c=eye(c,p,vec2(672.2,709.4),vec2(24,26),bl[0]);
 c=eye(c,p,vec2(1037.3,654.3),vec2(29,28),bl[1]);c=eye(c,p,vec2(1181.5,620.2),vec2(27,27),bl[1]);
 c=eye(c,p,vec2(2043.4,701.7),vec2(35,38),bl[3]);c=eye(c,p,vec2(2218.8,729.8),vec2(43,39),bl[3]);
 o=vec4(c,1);}`;
const P=g.createProgram();
for(const[k,c]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const x=g.createShader(k);g.shaderSource(x,c);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS)){console.error(g.getShaderInfoLog(x));cv.remove();return}g.attachShader(P,x)}
g.linkProgram(P);g.useProgram(P);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
const a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
const U=n=>g.getUniformLocation(P,n),uV=U('V'),ut=U('t'),uh=U('h'),ub=U('bl');
const period=[4.3,3.7,5,4.9],off=[1.1,2.6,0,.2];
const blink=(t,i)=>{const x=(t+off[i])%period[i];return x<.26?Math.sin(Math.PI*x/.26)**.7:0};
let last=0,time=0,run=0,seen=false;
function draw(){
 const W=cv.clientWidth,H=cv.clientHeight,k=Math.min(devicePixelRatio||1,1.75),w=Math.round(W*k),h=Math.round(H*k);
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 g.viewport(0,0,w,h);
 const r=(w/h)/(2720/1530),vw=Math.min(1,r),vh=Math.min(1,1/r);
 g.uniform4f(uV,(1-vw)*.5,(1-vh)*.6,vw,vh);g.uniform1f(ut,time);
 g.uniform1fv(uh,boost);g.uniform1fv(ub,[0,1,2,3].map(i=>blink(time,i)));
 g.drawArrays(g.TRIANGLES,0,3)}
function loop(n){
 const dt=Math.min(.05,(n-last)/1000||0);last=n;
 for(let i=0;i<4;i++){const on=hover[i];boost[i]+=(on-boost[i])*(1-Math.exp(-dt*5))}
 if(!calm.matches)time+=dt;
 if(seen)draw();
 run=seen?requestAnimationFrame(loop):0}

// 화면에 보일 때만 그립니다
const watch = new IntersectionObserver(([box]) => {
    seen = box.isIntersecting;
    if (seen && !run) run = requestAnimationFrame(loop);
});

const paint = new Image();
paint.src = window.IMG_DATA ? IMG_DATA.scene : still.src;
paint.decode().then(() => {
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, paint);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    watch.observe(cv);
}).catch(() => cv.remove());
cv.addEventListener("webglcontextlost", () => cv.remove());
})();
