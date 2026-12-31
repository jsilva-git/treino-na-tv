{
/* ---------- desenho do boneco (3D simples: x = frente, y = baixo, z = lado direito) ---------- */
const TO=46,UA=25,FA=23,TH=33,SH=32,FT=11,GR=188,SZ=14,HZ=8;
const rad=d=>d*Math.PI/180;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mix=(a,b,u)=>add(a,mul(sub(b,a),u));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(a[0],a[1],a[2])||1));
/* a = ângulo no plano lateral (0 baixo, 90 frente, 180 cima, 270 trás); b = abertura para fora do corpo */
const dir=(a,b,s)=>[Math.sin(rad(a))*Math.cos(rad(b)),Math.cos(rad(a))*Math.cos(rad(b)),s*Math.sin(rad(b))];
const BASE={t:0,tw:0,ua1:0,fa1:4,ua2:0,fa2:4,ub1:8,fb1:0,ub2:8,fb2:0,th1:0,sh1:0,th2:0,sh2:0,tb1:0,sb1:0,tb2:0,sb2:0,fd1:0,fd2:0,ro:0,pl:1,ax:120,gy:184,dy:0,hx:120,hy:120,hz:0,sp:0,hd:0};
const P=o=>Object.assign({},BASE,o);
const F=(o,h,m,c)=>[P(o),h,m,c||''];
const ARM=(u,f,ub=6,fb=0)=>({ua1:u,fa1:f,ua2:u,fa2:f,ub1:ub,ub2:ub,fb1:fb,fb2:fb});
const LEG=(t,s,tb=0,sb=0)=>({th1:t,sh1:s,th2:t,sh2:s,tb1:tb,tb2:tb,sb1:sb,sb2:sb});
/* alvos: H = mão no referencial do tronco [frente, abaixo do ombro, lado]; W = mão no espaço; K = tornozelo no espaço */
const HANDS=(f,d,z)=>({H1:[f,d,z],H2:[f,d,-z]}),WALL=(x,y,z)=>({W1:[x,y,z],W2:[x,y,-z]}),FEET=(x,y,z)=>({K1:[x,y,z],K2:[x,y,-z]});
const swap=o=>{const r={};for(const k in o)r[/[12]$/.test(k)?k.slice(0,-1)+(k.slice(-1)==='1'?2:1):k]=o[k];if(o.pl)r.pl=3-o.pl;return r};
function ik(o,g,l1,l2,pole){
 let v=sub(g,o),d=Math.hypot(v[0],v[1],v[2]);const m=l1+l2-.3;if(d>m){v=mul(v,m/d);d=m}
 const u=mul(v,1/(d||1)),x=(l1*l1-l2*l2+d*d)/(2*d||1),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=unit(sub(pole,mul(u,dot(pole,u))));
 return[o,add(o,add(mul(u,x),mul(n,h))),add(o,v)];
}
function solve(p){
 let hx,hy;
 if(p.pl){const n=p.pl,u=dir(p['th'+n],p['tb'+n],1),w=dir(p['sh'+n],p['sb'+n],1);hx=p.ax-u[0]*TH-w[0]*SH;hy=p.gy-u[1]*TH-w[1]*SH}else{hx=p.hx;hy=p.hy}
 const hip=[hx,hy+p.dy,p.hz],tr=rad(p.t),td=[Math.sin(tr),-Math.cos(tr),0],fw=[Math.cos(tr),Math.sin(tr),0],sp=add(hip,mul(td,TO));
 const c=Math.cos(rad(p.tw+p.ro)),s=Math.sin(rad(p.tw+p.ro)),cr=Math.cos(rad(p.ro)),sr=Math.sin(rad(p.ro)),ha=[fw[0]*sr,fw[1]*sr,cr],ff=add(mul(fw,cr),[0,0,-sr]),sd=[fw[0]*s,fw[1]*s,c];
 const loc=v=>add(add(mul(fw,v[0]),mul(td,-v[1])),[0,0,v[2]]);
 const out={hip,sp,td,fw,sd,sbend:mul(fw,p.sp*.62)};
 for(const n of[1,2]){const q=n===1?1:-1;
  const h=add(hip,mul(ha,q*HZ));
  let L;if(p['K'+n])L=ik(h,p['K'+n],TH,SH,p['kp'+n]||[1,-.5,q*.15]);else{const k=add(h,mul(dir(p['th'+n],p['tb'+n],q),TH));L=[h,k,add(k,mul(dir(p['sh'+n],p['sb'+n],q),SH))]}
  const fd=rad(p['fd'+n]);L.push(add(L[2],[FT*Math.cos(fd),FT*Math.sin(fd),q*1.5]));out['l'+n]=L;
 }
 for(const n of[1,2]){const q=n===1?1:-1,o=add(sp,mul(sd,q*SZ));
  const g=p['g'+n]?out['l'+n][2]:p['W'+n]||(p['H'+n]&&add(sp,loc(p['H'+n])));
  if(g)out['a'+n]=ik(o,g,UA,FA,p['ap'+n]||loc([-.3,1,q*.6]));
  else{const e=add(o,mul(dir(p['ua'+n],p['ub'+n],q),UA));out['a'+n]=[o,e,add(e,mul(dir(p['fa'+n],p['fb'+n],q),FA))]}
 }
 const hr=rad(p.hd),hv=add(mul(td,Math.cos(hr)),mul(fw,Math.sin(hr)));
 out.ha=ha;out.hv=hv;out.hf=add(mul(ff,Math.cos(hr)),mul(td,-Math.sin(hr)));out.head=add(sp,mul(hv,18));
 return out;
}
const lerp=(a,b,u)=>{const o={};for(const k in a){const x=a[k],y=b[k];o[k]=k==='pl'||y==null?x:typeof x==='number'?x+(y-x)*u:Array.isArray(x)?x.map((v,i)=>v+(y[i]-v)*u):x}return o};
/* curva de "solavanco mínimo": acelera e freia como o movimento humano */
const ease=u=>u*u*u*(10+u*(6*u-15));
/* como lerp, mas o pé que troca de lugar sai do chão */
const between=(a,b,u)=>{const o=lerp(a,b,u);for(const k of['K1','K2'])if(a[k]&&b[k]&&Math.abs(a[k][0]-b[k][0])>20)o[k][1]-=Math.sin(Math.PI*u)*11;if(a.bow&&a.W1)o.W1[2]+=Math.sin(Math.PI*u)*a.bow;return o};
/* passa pelos quadros sem parar neles (movimentos circulares) */
const curve=(a,b,c,d,u)=>.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);
const spline=(a,b,c,d,u)=>{const o=lerp(b,c,u);for(const k in o)if(typeof o[k]==='number'&&k!=='pl')o[k]=curve(a[k],b[k],c[k],d[k],u);else if(Array.isArray(o[k])&&a[k]&&c[k]&&d[k])o[k]=b[k].map((v,j)=>curve(a[k][j],v,c[k][j],d[k][j],u));return o};
/* pose entre o quadro i e o seguinte em exercício de movimento contínuo (cy:2) */
const flow=(f,i,u)=>{const n=f.length;return spline(f[(i+n-1)%n][0],f[i][0],f[(i+1)%n][0],f[(i+2)%n][0],u)};
/* câmera: yaw 0 = de lado, 90 = de frente; levemente de cima */
const PIT=.24;
const camera=y=>{const c=Math.cos(rad(y)),s=Math.sin(rad(y));return v=>{const x=v[0]-120,d=v[2]*c+x*s;return[120+x*c-v[2]*s,v[1]+d*PIT,d]}};

/* poses de base */
const SUP={pl:0,hx:150,hy:178,t:-90,...LEG(145,10)};
const SEAT={pl:0,hx:104,hy:147,...LEG(90,0,8)};
const PLK={pl:0,hx:90,hy:163,t:90,...ARM(0,90,0,-15),...LEG(-73,-73),fd1:100,fd2:100};
const BENT={t:62,...LEG(25,-10,4)};
const DB={pl:0,hx:150,hy:178,t:-90,...ARM(180,180,2),...LEG(180,90),fd1:-90,fd2:-90};
const GUARD={t:4,pl:2,ax:134,th1:-16,sh1:-10,th2:14,sh2:2,tb1:6,...HANDS(20,-6,8),tw:-20,ap1:[0,1,.3],ap2:[0,1,-.3]};
const QUAD={pl:0,hx:100,hy:151,t:73,...LEG(0,-90),fd1:180,fd2:180,...ARM(0,0,0)};
const STAND=LEG(0,0,6);
/* afundo: q = perna que dá o passo */
const LUN0=q=>({...ARM(0,0,8),pl:0,hx:100,hy:119.5,['K'+q]:[99,184,q===1?8:-8],['K'+(3-q)]:[99,184,q===1?-8:8]}),LUN1=q=>({...ARM(0,0,8),t:6,pl:0,hx:135,hy:143,['K'+q]:[163,184,q===1?8:-8],['K'+(3-q)]:[97,180,q===1?-8:8],['fd'+(3-q)]:75});
/* giro em pé: g = graus para a esquerda; mãos e cotovelos giram junto com o peito */
const TURN=g=>{const c=Math.cos(rad(g)),s=Math.sin(rad(g)),r=(f,d,z)=>[f*c+z*s,d,z*c-f*s];return{pl:0,hx:118,hy:121,...FEET(120,184,15),ro:g/2,tw:g/2,H1:r(36,8,3),H2:r(36,8,-3),ap1:r(-.2,.6,1),ap2:r(-.2,.6,-1)}};
/* passada para trás: q = perna que recua */
const REV0=q=>({...ARM(0,4,8),pl:0,hx:133,hy:119.5,['K'+q]:[132,184,q===1?8:-8],['K'+(3-q)]:[132,184,q===1?-8:8]}),REV1=q=>({...ARM(174,178,8),pl:0,hx:105,hy:143,['K'+q]:[67,180,q===1?8:-8],['K'+(3-q)]:[132,184,q===1?-8:8],['fd'+q]:75});
const HGE={t:62,...LEG(28,-14,8)};

const ANIM={
 goblet:{y:40,pr:{hold:'kb',ax:'d'},f:[F({t:3,...LEG(4,-4,9,0),...HANDS(17,15,4)},.5,1.6,'Desça com o peito alto'),F({t:32,...LEG(84,-30,22,-6),...HANDS(17,15,4)},.3,1.1,'Empurre o chão e suba')]},
 floor:{y:32,pr:{db:'z',mat:1},f:[F({...SUP,...ARM(90,180,45)},.4,1,'Empurre para cima'),F({...SUP,...ARM(180,180,4)},.3,1.8,'Desça até o braço tocar o chão')]},
 pushup:{y:28,pr:{mat:1},f:[F({pl:0,hx:90,hy:157,t:65.5,...LEG(-65.5,-65.5),fd1:95,fd2:95,...WALL(133,186,19),ap1:[-1,0,.5],ap2:[-1,0,-.5]},.4,1.6,'Desça o corpo inteiro'),F({pl:0,hx:94,hy:171,t:81,...LEG(-79,-79),fd1:95,fd2:95,...WALL(133,186,19),ap1:[-1,0,.5],ap2:[-1,0,-.5]},.3,1,'Empurre o chão')]},
 row1:{y:20,pr:{db1:'x',seat:[140,42,154,-46,-4,1]},f:[F({t:76,...LEG(-4,-4),th2:12,sh2:2,pl:1,ax:110,ub1:0,fa1:0,W2:[156,152,-16]},.4,1,'Puxe o cotovelo para trás'),F({t:76,...LEG(-4,-4),th2:12,sh2:2,pl:1,ax:110,ua1:-78,ub1:6,fa1:0,W2:[156,152,-16]},.4,1.6,'Desça controlando')]},
 bbrow:{y:32,pr:{bar:1},f:[F({...BENT,...ARM(0,0,4)},.4,1,'Puxe a barra até a barriga'),F({...BENT,...ARM(-72,-2,14,-4)},.4,1.5,'Desça controlando')]},
 rdl:{y:34,pr:{db:'z'},f:[F({...LEG(4,-4,4),...ARM(12,12,2)},.4,1.8,'Quadril para trás'),F({...HGE,t:68,...ARM(-8,-4,0)},.3,1.2,'Quadril para a frente')]},
 swing:{y:30,pr:{hold:'kb',ax:'f'},f:[F({...HGE,...ARM(-28,-32,-12,-22)},0,.8,'Quadril explode à frente'),F({t:-3,...LEG(0,0,9),...ARM(86,88,-12,-22)},0,.9,'Deixe cair e leve o quadril para trás')]},
 press:{y:52,pr:{db:'z',chair:1},f:[F({...SEAT,...ARM(0,0,62,180)},.3,1.1,'Empurre para cima'),F({...SEAT,...ARM(0,0,162,188)},.3,1.6,'Desça até as orelhas')]},
 lraise:{y:66,pr:{db:'x'},f:[F({t:3,...STAND,...ARM(0,0,8,4)},.3,1,'Leve os halteres para os lados'),F({t:3,...STAND,...ARM(0,0,82,86)},.4,1.8,'Desça devagar')]},
 plank:{y:28,pr:{mat:1},f:[F(PLK,1.4,1.2,'Segure firme, corpo reto'),F({...PLK,hy:162},1.4,1.2,'Segure firme, corpo reto')]},
 row2:{y:32,pr:{db:'x'},f:[F({...BENT,...ARM(0,0,4)},.4,1,'Puxe os cotovelos para trás'),F({...BENT,...ARM(-75,-5,10)},.4,1.5,'Desça controlando')]},
 pullover:{y:26,pr:{hold:'db',mat:1},f:[F({...SUP,...ARM(180,180,-12,-20)},.4,2,'Leve para trás da cabeça'),F({...SUP,...ARM(262,266,-12,-20)},.4,1.4,'Volte até acima do peito')]},
 rfly:{y:62,pr:{db:'x'},f:[F({...BENT,t:70,...ARM(0,0,4)},.4,1.1,'Afaste os halteres para os lados'),F({...BENT,t:70,...ARM(0,0,78,84)},.5,1.6,'Desça devagar')]},
 facepull:{y:42,pr:{band:[162,172,0],mat:1},f:[F({pl:0,hx:92,hy:178,th1:90,sh1:90,th2:90,sh2:90,tb1:4,sb1:0,tb2:4,sb2:0,fd1:-80,fd2:-80,t:8,...ARM(74,74,0,-8)},.4,1.1,'Puxe em direção ao rosto'),F({pl:0,hx:92,hy:178,th1:90,sh1:90,th2:90,sh2:90,tb1:4,sb1:0,tb2:4,sb2:0,fd1:-80,fd2:-80,t:-4,...ARM(96,150,74,-20)},.6,1.5,'Volte devagar')]},
 srow:{y:34,pr:{band:[162,172,0],mat:1},f:[F({pl:0,hx:92,hy:178,th1:90,sh1:90,th2:90,sh2:90,tb1:4,sb1:0,tb2:4,sb2:0,fd1:-80,fd2:-80,t:8,...ARM(73,73,0,-6)},.4,1,'Puxe os cotovelos para trás'),F({pl:0,hx:92,hy:178,th1:90,sh1:90,th2:90,sh2:90,tb1:4,sb1:0,tb2:4,sb2:0,fd1:-80,fd2:-80,t:-4,...ARM(-48,78,10,-6)},.5,1.6,'Volte até esticar os braços')]},
 bpd:{y:66,pr:{across:1},f:[F({...STAND,...ARM(0,0,150,160)},.4,1.2,'Abra e puxe até o peito'),F({...STAND,...ARM(0,0,48,112)},.5,1.6,'Volte até acima da cabeça')]},
 gbridge:{y:28,pr:{bar:'hip',mat:1},f:[F({pl:0,hx:150,hy:178,t:-90,...FEET(178,184,11),...HANDS(12,38,20)},.3,1.1,'Empurre a barra para o teto'),F({pl:0,hx:146,hy:160,t:-113,...FEET(178,184,11),...HANDS(12,38,20)},.9,1.6,'Desça devagar')]},
 bridge:{y:28,pr:{mat:1},f:[F({pl:0,hx:150,hy:178,t:-90,...FEET(178,184,11),...ARM(88,90,14)},.3,1.1,'Suba o quadril'),F({pl:0,hx:146,hy:160,t:-113,...FEET(178,184,11),...ARM(66,86,14)},.9,1.6,'Desça devagar')]},
 sidep:{y:14,pr:{mat:1},f:[0,1.5].map(q=>F({pl:0,hx:100,hy:161+q,t:74,ro:-90,...LEG(-74,-74),fd1:20,fd2:20,ua1:180,fa1:180,ub1:0,ua2:0,fa2:90,ub2:0,fb2:-80},1.2,1.2,'Quadril alto, corpo reto'))},
 cossack:{y:72,pr:{},f:[1,-1].map(q=>[F({pl:0,hx:112,hy:128,t:6,K1:[116,184,34],K2:[116,184,-34],kp1:[1,-.2,.7],kp2:[1,-.2,-.7],...HANDS(22,10,2)},.2,1.5,'Desça para um lado'),F({pl:0,hx:102,hy:156,hz:q*22,t:30,K1:[116,184,34],K2:[116,184,-34],kp1:[1,-.2,.7],kp2:[1,-.2,-.7],...HANDS(24,8,2)},.4,1.5,'Volte e troque de lado')]).reduce((a,b)=>a.concat(b),[])},
 legswing:{y:26,pr:{seat:[112,44,154,-62,-30,-1]},f:[F({pl:2,ax:104,th1:-32,sh1:-40,fd1:30,tb1:3,W2:[114,95,-36],ua1:30,fa1:35},0,.95,'Balance para a frente'),F({pl:2,ax:104,t:-4,th1:68,sh1:60,fd1:-30,tb1:3,W2:[114,95,-36],ua1:-20,fa1:-10},0,.95,'E para trás, sem forçar')]},
 adduct:{y:62,pr:{mat:1},f:[F({pl:0,hx:104,hy:178,t:4,K1:[134,183,3],K2:[134,183,-3],kp1:[.2,-.35,1],kp2:[.2,-.35,-1],W1:[134,176,5],W2:[134,176,-5]},.6,1.8,'Coluna reta, incline à frente'),F({pl:0,hx:104,hy:178,t:26,K1:[134,183,3],K2:[134,183,-3],kp1:[.2,-.25,1],kp2:[.2,-.25,-1],W1:[134,176,5],W2:[134,176,-5]},2.4,1.8,'Joelhos em direção ao chão')]},
 apart:{y:62,pr:{across:1},f:[F({...STAND,...ARM(90,90,2,2)},.4,1.2,'Estique o elástico até o peito'),F({...STAND,...ARM(90,90,74,78)},.7,1.6,'Volte devagar')]},
 curl:{y:42,pr:{db:'z'},f:[F({...STAND,...ARM(0,8,6)},.3,1,'Halteres até os ombros, cotovelo parado'),F({...STAND,...ARM(6,148,6)},.4,1.7,'Desça até esticar')]},
 tri:{y:24,pr:{hold:'db',chair:1},f:[F({...SEAT,...ARM(166,312,4,-34)},.4,1.1,'Empurre o halter para o teto'),F({...SEAT,...ARM(172,180,4,-34)},.4,1.8,'Desça atrás da cabeça')]},
 bulg:{y:28,pr:{db:'x',seat:[34,42,152,-20,20,-1]},f:[F({t:10,ax:134,th1:10,sh1:-4,th2:-32,sh2:-88,fd2:175,...ARM(0,0,8)},.3,1.6,'Desça reto'),F({t:18,ax:134,th1:75,sh1:-14,th2:-12,sh2:-130,fd2:175,...ARM(0,0,8)},.3,1.1,'Empurre com o pé da frente')]},
 lunge:{y:30,pr:{db:'x'},f:[1,2].map(q=>[F(LUN0(q),.4,1.3,q===1?'Passo largo à frente e desça':'Troque a perna'),F(LUN1(q),.3,1.1,'Empurre o chão e volte'),F(LUN0(q),.05,0,'')]).reduce((a,b)=>a.concat(b),[])},
 calf:{y:26,pr:{db1:'x',seat:[146,42,154,-34,2,-1]},f:[F({ax:104,th2:14,sh2:-80,W2:[146,96,-14],ua1:0},.3,1,'Empurre o chão com a ponta do pé'),F({ax:104,fd1:40,th2:14,sh2:-80,dy:-9,W2:[146,96,-14],ua1:0},1,1.8,'Desça devagar')]},
 deadbug:{y:30,pr:{mat:1},f:[F(DB,.3,1.4,'Estenda braço e perna opostos'),F({...DB,ua1:262,fa1:262,th2:102,sh2:98,fd2:10},.6,1.2,'Volte ao centro'),F(DB,.3,1.4,'Troque de lado'),F({...DB,ua2:262,fa2:262,th1:102,sh1:98,fd1:10},.6,1.2,'Volte ao centro')]},
 rope:{y:48,pr:{rope:1,mat:[84,156]},f:[F({...ARM(-8,50,22,45),...LEG(6,-6)},1,0,'Salto baixo, gire com os punhos')]},
 shadow:{y:36,pr:{gloves:1},f:[F(GUARD,.5,.15,'Guarda'),F({...GUARD,t:8,H2:[47,0,-2],tw:-32},.12,.2,'Jab'),F(GUARD,.35,.15,'Guarda'),F({...GUARD,t:8,H2:[47,0,-2],tw:-32},.12,.2,'Jab'),F({...GUARD,t:14,th1:-24,H1:[52,0,2],tw:35},.16,.28,'Direto'),F(GUARD,.6,.35,'Guarda'),F({...GUARD,t:-18,th1:92,sh1:78,fd1:-60},.25,.4,'Chute de frente'),F(GUARD,.8,.1,'Guarda')]},
 shoulders:{y:34,cy:1,pr:{},f:[F({...STAND,...ARM(0,0)},0,.8,'Círculos grandes e lentos'),F({...STAND,...ARM(90,90)},0,.8,'Círculos grandes e lentos'),F({...STAND,...ARM(180,180)},0,.8,'Círculos grandes e lentos'),F({...STAND,...ARM(270,270)},0,.8,'Círculos grandes e lentos'),F({...STAND,...ARM(360,360)},0,0,'')]},
 hips:{y:55,cy:2,pr:{},f:[[7,0],[0,11],[-7,0],[0,-11]].map(([a,z])=>F({t:-a*1.6,pl:1,ax:120,th1:-a,sh1:-a,th2:-a,sh2:-a,hz:z,tb1:8-z*.9,sb1:8-z*.9,tb2:8+z*.9,sb2:8+z*.9,...HANDS(1,37,13),ap1:[-.4,0,1],ap2:[-.4,0,-1]},0,.9,'Gire só o quadril'))},
 n9090:{y:52,pr:{mat:1},f:[F({pl:0,hx:104,hy:178,t:4,th1:90,tb1:22,sh1:90,sb1:-88,th2:90,tb2:80,sh2:-90,sb2:0,fd2:180,...WALL(134,166,16)},.8,1.6,'Incline o peito à frente'),F({pl:0,hx:104,hy:178,t:44,th1:90,tb1:22,sh1:90,sb1:-88,th2:90,tb2:80,sh2:-90,sb2:0,fd2:180,...WALL(160,184,16)},1.8,1.6,'Respire e volte')]},
 deepsq:{y:52,pr:{},f:[F({t:24,...LEG(104,-36,30,-8),...HANDS(22,16,1)},1.2,1.5,'Segure, calcanhares no chão'),F({t:30,...LEG(106,-36,34,-8),...HANDS(22,16,1)},1.2,1.5,'Joelhos para fora')]},
 pec:{y:28,pr:{},f:[F({...STAND,...ARM(-14,-14,2,-24)},.6,1.6,'Una as mãos atrás e abra o peito'),F({...STAND,t:-3,...ARM(-44,-46,2,-24)},2.2,1.6,'Segure, ombros baixos')]},
 catcow:{y:24,pr:{mat:1},f:[F({...QUAD,sp:-15,hd:45},1.2,0,'Gato: arredonde as costas'),F({...QUAD,sp:-15,hd:45},0,1.8,'Vaca: barriga desce, olhe à frente'),F({...QUAD,sp:13,hd:-28},1.2,0,'Vaca: barriga desce, olhe à frente'),F({...QUAD,sp:13,hd:-28},0,1.8,'Gato: arredonde as costas')]},
 wgs:{y:40,pr:{mat:1},f:[F({bow:30,pl:0,hx:104,hy:156,t:74,K1:[150,184,12],th2:-64,sh2:-64,fd2:95,W1:[148,185,3],W2:[150,185,-14]},.7,1.5,'Gire e abra o braço para o teto'),F({bow:30,pl:0,hx:104,hy:156,t:74,tw:-70,K1:[150,184,12],th2:-64,sh2:-64,fd2:95,W1:[146,84,16],W2:[150,185,-14]},1.2,1.4,'Volte a mão ao chão')]},
 hams:{y:34,pr:{mat:1},f:[F({pl:0,hx:92,hy:178,t:8,th1:90,sh1:90,tb1:8,sb1:8,fd1:-80,K2:[126,182,2],kp2:[.2,-.1,-1],...ARM(55,60)},.6,1.8,'Incline a partir do quadril'),F({pl:0,hx:92,hy:178,t:46,th1:90,sh1:90,tb1:8,sb1:8,fd1:-80,K2:[126,182,2],kp2:[.2,-.1,-1],...ARM(80,84)},2,1.8,'Segure e volte devagar')]},
 hipflex:{y:32,pr:{mat:1},f:[F({ax:150,th1:85,sh1:0,th2:-5,sh2:-90,fd2:180,...ARM(20,30)},.6,1.8,'Quadril à frente, suba o braço'),F({ax:150,t:-4,th1:80,sh1:-14,th2:-20,sh2:-90,fd2:180,ua1:20,fa1:30,ua2:176,fa2:176},2,1.8,'Segure com o glúteo firme')]},
 quadst:{y:20,pr:{door:166},f:[F({pl:2,ax:120,th1:-6,sh1:-150,fd1:160,g1:1,ap1:[-1,.2,.4],ua2:80,fa2:82,ub2:0},.8,1.4,'Calcanhar em direção ao glúteo'),F({pl:2,ax:120,t:-3,th1:-12,sh1:-166,fd1:160,g1:1,ap1:[-1,.2,.4],ua2:80,fa2:82,ub2:0},1.8,1.4,'Joelhos juntos, segure')]},
 fig4:{y:42,pr:{mat:1},f:[F({...SUP,K1:[166,145,-8],kp1:[.2,-.3,1],fd1:-60,...WALL(148,160,10)},.6,1.8,'Puxe a coxa em direção ao peito'),F({...SUP,th2:186,sh2:85,K1:[148,140,-8],kp1:[.2,-.3,1],fd1:-60,W1:[140,156,-2],W2:[140,156,-14]},2,1.8,'Segure com a cabeça no chão')]},
 calfw:{y:26,pr:{door:178},f:[F({ax:90,t:18,th1:-22,sh1:-22,th2:25,sh2:-8,...ARM(75,82,2)},.6,1.6,'Leve o quadril à parede'),F({ax:90,t:22,th1:-28,sh1:-28,th2:40,sh2:-16,...ARM(66,92,2)},2,1.6,'Calcanhar de trás no chão')]},
 breath:{y:64,pr:{},f:[F({...STAND,...ARM(0,0,8,4)},.4,4,'Inspire subindo os braços'),F({...STAND,...ARM(0,0,164,172)},.4,6,'Solte o ar descendo')]},
 thread:{y:40,cy:2,pr:{mat:1},f:[[98,62,[122,182,-36]],[84,15,[148,172,38]],[74,-35,[148,126,50]],[72,-72,[143,80,10]],[74,-35,[148,126,50]],[84,15,[148,172,38]]].map(([t,tw,W1],i)=>F({...QUAD,t,tw,W1,W2:[150,184,-14],ap1:[-.3,.2,1],ap2:[-.6,.2,-1]},0,[1,.7,.9,.9,.7,1][i],i<3?'Abra o braço para o teto':'Passe o braço por baixo do peito'))},
 hipcirc:{y:62,cy:2,pr:{mat:1},f:[[44,16,-84],[12,74,-88],[-36,44,-102],[-14,8,-96]].map(([th1,tb1,sh1],i)=>F({...QUAD,th1,tb1,sh1},0,1,i<2?'Abra o joelho e leve para trás':'Traga o joelho para a frente'))},
 downdog:{y:28,cy:2,pr:{mat:1},f:[[99,153.5,70.5,38,175,80],[83,133,97,34.5,177.5,58],[69,129,128,31,179.5,36],[83,133,97,34.5,177.5,58]].map(([hx,hy,t,x,y,fd],i)=>F({pl:0,hx,hy,t,...FEET(x,y,8),fd1:fd,fd2:fd,...WALL(143,184,16)},0,.9,i<2?'Empurre o chão e suba o quadril':'Volte à prancha'))},
 hugs:{y:64,pr:{},f:[0,1].map(q=>[F({...STAND,ua1:q?80:98,fa1:q?80:98,ua2:q?98:80,fa2:q?98:80,ub1:-20,ub2:-20,fb1:-108,fb2:-108},.1,1.3,'Abra bem os braços'),F({...STAND,t:-3,...ARM(90,90,96,100)},.1,1.3,'Abrace e troque o braço de cima')]).reduce((a,b)=>a.concat(b),[])},
 turns:{y:50,cy:2,pr:{},f:[[0,'Gire para a esquerda'],[52,'Volte e gire para a direita'],[0,'Volte e gire para a direita'],[-52,'Gire para a esquerda']].map(([g,c])=>F(TURN(g),0,.9,c))},
 kneewall:{y:26,pr:{door:178},f:[F({pl:0,hx:130,hy:127,t:10,K1:[153,184,8],K2:[101,178,-9],fd2:45,...WALL(176,98,13)},.1,1.3,'Leve o joelho em direção à parede'),F({pl:0,hx:148,hy:137,t:4,K1:[153,184,8],K2:[101,178,-9],fd2:45,...WALL(176,98,13)},.2,1.3,'Volte sem tirar o calcanhar do chão')]},
 revlunge:{y:30,pr:{},f:[1,2].map(q=>[F(REV0(q),.1,1.3,q===1?'Passo para trás e braços ao alto':'Troque a perna'),F(REV1(q),.2,1.1,'Empurre o chão e volte'),F(REV0(q),.05,0,'')]).reduce((a,b)=>a.concat(b),[])},
 hipopen:{y:52,cy:2,pr:{seat:[112,44,154,-62,-30,-1]},f:[[0,9,0,'Suba o joelho à frente'],[92,13,4,'Abra o joelho para o lado'],[84,66,2,'Desça o pé']].map(([th1,tb1,sh1,c])=>F({pl:2,ax:104,th1,tb1,sh1,W2:[114,95,-36],ua1:0,ub1:30,fb1:-40,fa1:20},0,1.1,c))},
 walllat:{y:26,pr:{door:178},f:[F({pl:0,hx:104,hy:120,t:46,...FEET(98,184,8),...WALL(176,108,14)},.6,1.8,'Leve o quadril para trás'),F({pl:0,hx:86,hy:122.5,t:85,...FEET(96,184,8),...WALL(176,108,14)},2.4,1.8,'Afunde o peito entre os braços')]},
 child:{y:30,pr:{mat:1},f:[F({pl:0,hx:93,hy:157.5,t:84,...LEG(28,-90,25,-20),fd1:180,fd2:180,...WALL(172,184,14)},.5,1.8,'Leve o quadril aos calcanhares'),F({pl:0,hx:81,hy:169,t:97,...LEG(61,-90,25,-20),fd1:180,fd2:180,...WALL(172,184,14)},2.6,1.8,'Respire e solte as costas')]},
 openbook:{y:54,pr:{mat:1},f:[0,1].map(q=>F({pl:0,hx:92,hy:172,hz:-8,t:87,ro:-90,tw:q?-80:0,hd:25,...LEG(80,-90),tb1:82,tb2:-82,fd1:180,fd2:180,ua1:180,fa1:180,ub1:q?-108:114,fb1:q?-114:118,ua2:90,fa2:90,ub2:-86,fb2:-86},q?2.4:.5,2,q?'Respire e volte devagar':'Abra o braço de cima para trás'))},
 legup:{y:34,pr:{mat:1},f:[F({...SUP,th1:196,sh1:100,fd1:-90,W1:[145,160,16],W2:[145,160,1]},.5,1.8,'Estique o joelho para o teto'),F({...SUP,th1:196,sh1:188,fd1:-180,W1:[145,160,16],W2:[145,160,1]},2.4,1.8,'Segure e dobre devagar')]}
};

/* cada peça tem profundidade própria; a ordem de desenho muda conforme o movimento */
const n1=v=>v.toFixed(2),line=a=>'M'+a.map(p=>n1(p[0])+' '+n1(p[1])).join(' L');
/* geometria do corpo em lista: 0 move, 1 linha, 2 curva, 3 arco (x, y, raio, de, até), 4 fecha */
const poly=(a,z)=>{const o=[];a.forEach((p,i)=>o.push(i?1:0,p[0],p[1]));if(z)o.push(4);return o};
function disc(c,ax,r,cam){
 const u=unit(Math.abs(ax[1])<.9?cross(ax,[0,1,0]):cross(ax,[1,0,0])),v=cross(ax,u),a=[];
 for(let i=0;i<24;i++){const t=i/24*2*Math.PI;a.push(cam(add(c,add(mul(u,r*Math.cos(t)),mul(v,r*Math.sin(t))))))}
 return poly(a,1);
}
function boxSVG(b,cam){
 const[x,y,w,h,z0,z1]=b,c=(a,e,z)=>cam([a,e,z]),X=c(1,0,0)[2]<c(0,0,0)[2]?x:x+w,f=(k,a)=>`<path class="${k}" d="${line(a)}Z"/>`;
 return f('prop',[c(x,y,z0),c(x+w,y,z0),c(x+w,y,z1),c(x,y,z1)])+f('prop2',[c(x,y,z1),c(x+w,y,z1),c(x+w,y+h,z1),c(x,y+h,z1)])+f('prop3',[c(X,y,z0),c(X,y,z1),c(X,y+h,z1),c(X,y+h,z0)]);
}
function propsSVG(pr,cam){
 let s='';
 if(pr.mat)s+=`<path class="mat" d="${line((([a,b])=>[[a,GR,-34],[b,GR,-34],[b,GR,34],[a,GR,34]])(pr.mat.length?pr.mat:[22,222]).map(cam))}Z"/>`;
 if(pr.door!=null)s+=boxSVG([pr.door,18,6,170,-30,30],cam);
 if(pr.box)s+=boxSVG(pr.box,cam);
 if(pr.step)s+=boxSVG(pr.step,cam);
 if(pr.seat){const[x,w,y,z0,z1,b]=pr.seat,bx=b<0?x:x+w-5,back=boxSVG([bx,96,5,GR-96,z0,z1],cam),leg=b<0?x+w-5:x;
  s+=(b<0?back:'')+boxSVG([leg,y+6,5,GR-y-6,z0,z0+5],cam)+boxSVG([x,y,w,6,z0,z1],cam)+boxSVG([leg,y+6,5,GR-y-6,z1-5,z1],cam)+(b<0?'':back)}
 if(pr.chair)s+=boxSVG([84,96,5,92,-18,18],cam)+boxSVG([88,154,40,6,-18,18],cam)+boxSVG([122,160,5,28,12,17],cam)+boxSVG([122,160,5,28,-17,-12],cam);
 return s;
}
/* músculos em destaque: o 1º é o principal; número = só aquele lado; 's' = alongamento */
const MU={goblet:'quad glute',floor:'chest tri',row1:'back1 bi1',rdl:'ham glute',press:'delt tri',plank:'core',row2:'back rdelt',pullover:'back chest',rfly:'rdelt mid',facepull:'rdelt mid',curl:'bi',tri:'tri',pushup:'chest tri',lraise:'delt',bbrow:'back bi',gbridge:'glute ham',bridge:'glute',swing:'glute ham',srow:'back bi',bpd:'back mid',sidep:'obl1',bulg:'quad1 glute1',lunge:'quad glute',calf:'calf1',deadbug:'core',apart:'rdelt mid',rope:'calf',shoulders:'delt',
 pec:'s chest',cossack:'s add',adduct:'s add',deepsq:'s add',hams:'s ham1',legswing:'s ham1',hipflex:'s hipf2 quad2',quadst:'s quad1',fig4:'s glute1',calfw:'s calf1',n9090:'s glute1',wgs:'s hipf2',
 thread:'s rdelt1',hipcirc:'glute1',downdog:'s back delt ham',hugs:'s chest delt',turns:'obl',kneewall:'s calf1',revlunge:'quad glute',hipopen:'hipf1',walllat:'s back delt',child:'s back',openbook:'s chest1 mid',legup:'s ham1 calf1'};
/* cápsula: dois círculos ligados pelas tangentes */
function cap(a,b,ra,rb,cam){
 const p=cam(a),q=cam(b),dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy);
 if(L<=Math.abs(ra-rb)+.05){const[c,m]=ra>rb?[p,ra]:[q,rb];return ball(c,m)}
 const g=Math.atan2(dy,dx),al=Math.acos((ra-rb)/L);
 return[0,p[0]+ra*Math.cos(g+al),p[1]+ra*Math.sin(g+al),1,q[0]+rb*Math.cos(g+al),q[1]+rb*Math.sin(g+al),3,q[0],q[1],rb,g+al,g-al,3,p[0],p[1],ra,g-al,g+al,4];
}
const ball=(c,m)=>[0,c[0]+m,c[1],3,c[0],c[1],m,2*Math.PI,0,4];
/* contorno suave por uma lista de pontos */
function blobPath(P){const n=P.length,o=[0,P[0][0],P[0][1]];for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],e=P[(i+2)%n];o.push(2,b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,c[0],c[1])}o.push(4);return o}
/* pontos do trecho em que f > 0, com as pontas achadas por bisseção */
function arcRun(f,pt){
 const N=36,h=2*Math.PI/N,o=[];let a=null,b=null,pos=0;
 for(let i=0;i<N;i++){const x=f(i*h)>0,y=f((i+1)*h)>0;pos+=x;if(x===y)continue;let l=i*h,g=l+h;for(let k=0;k<14;k++){const m=(l+g)/2;(f(m)>0)===x?l=m:g=m}if(y)a=l;else b=l}
 if(a==null){if(pos)for(let i=0;i<N;i++)o.push(pt(i*h));return o}
 if(b<a)b+=2*Math.PI;for(let i=0;i<=16;i++)o.push(pt(a+(b-a)*i/16));return o;
}
/* seções do tronco: [altura 0..1, meia-largura, meia-profundidade] */
const TSEC=[[-.07,10,8],[.1,12.6,9],[.38,11,8],[.66,13.8,9.6],[.88,15,8.6],[1.03,9.5,6]];
/* devolve [id, classe, d, profundidade] */
function parts(a,p,tau){
 const cam=camera(a.y),pr=a.pr,depth=v=>v[2]*Math.cos(rad(a.y))+v[0]*Math.sin(rad(a.y));let th=0;
 if(pr.rope){th=2*Math.PI*1.6*tau;p=Object.assign({},p,{dy:-9*Math.max(0,Math.sin(th))**3})}
 const s=solve(p),o=[],near=(...v)=>v.reduce((x,q)=>x+cam(q)[2],0)/v.length;
 const put=(id,cls,d,z)=>o.push([id,cls,d,z]);
 const M=(MU[a.id]||'').split(' '),stretch=M[0]==='s';if(stretch)M.shift();
 const has=(k,n)=>{let i=M.indexOf(k);if(i<0)i=M.indexOf(k+n);return i<0?'':'mus'+(stretch?' s':'')+(i?' b':'')};
 const mus=(id,cls,x,y,nv,ra,rb,z,lim)=>put(id,cls&&depth(nv)>(lim==null?-.7:lim)?cls:'off',cls?cap(x,y,ra,rb,cam):[],z);
 const sf=unit(cross(s.sd,s.td)),bd=(u,f,e)=>add(add(add(s.hip,mul(s.td,TO*u)),mul(s.sbend,Math.sin(Math.PI*Math.max(0,Math.min(1,u))))),add(mul(sf,f),mul(s.sd,e)));
 const zT=near(s.hip,s.sp);
 for(const n of[1,2]){
  const q=n===1?1:-1,L=s['l'+n],A=s['a'+n],far=near(L[0])<near(s.hip)-.5?' f':'',fa=near(A[0])<near(s.sp)-.5?' f':'';
  const u1=unit(sub(L[1],L[0])),u2=unit(sub(L[2],L[1])),lat=mul(s.ha,1),f1=unit(cross(u1,lat)),f2=unit(cross(u2,lat));
  const zs=near(L[1],L[2]),zt=near(L[0],L[1])+.3,cf=add(mix(L[1],L[2],.3),mul(f2,-1.7));
  put('sn'+n,'skin'+far,cap(L[1],cf,5.2,5.5,cam).concat(cap(cf,L[2],5.5,3.3,cam)),zs);
  mus('mc'+n,has('calf',n),add(mix(L[1],L[2],.2),mul(f2,-3)),add(mix(L[1],L[2],.5),mul(f2,-2.8)),mul(f2,-1),3,2.4,zs+.1);
  const fd=unit(sub(L[3],L[2])),up=unit(cross(cross(fd,u2),fd)),he=add(L[2],add(mul(fd,-2.2),mul(up,1)));
  put('ft'+n,'shoe'+far,cap(he,add(L[3],mul(up,1.8)),3.9,2.9,cam),near(L[2],L[3])+.5);
  put('tn'+n,'skin'+far,cap(L[0],L[1],8.2,5.4,cam),zt);
  put('kn'+n,'pt skin'+far,cap(L[1],mix(L[1],L[0],.22),4.9,5.4,cam).concat(cap(L[1],mix(L[1],L[2],.2),4.9,4.7,cam)),Math.max(zs,zt)+.05);
  put('st'+n,'short'+far,cap(L[0],mix(L[0],L[1],.55),9.2,7.6,cam),zt+.1);
  mus('mq'+n,has('quad',n),add(mix(L[0],L[1],.25),mul(f1,4.6)),add(mix(L[0],L[1],.8),mul(f1,2.8)),f1,3.8,2.5,zt+.2);
  mus('mh'+n,has('ham',n),add(mix(L[0],L[1],.3),mul(f1,-4.4)),add(mix(L[0],L[1],.82),mul(f1,-2.7)),mul(f1,-1),3.7,2.4,zt+.21);
  mus('md'+n,has('add',n),add(mix(L[0],L[1],.2),mul(lat,-q*3.8)),add(mix(L[0],L[1],.75),mul(lat,-q*2.6)),mul(lat,-q),3.6,2.4,zt+.22);
  mus('mi'+n,has('hipf',n),add(mix(L[0],L[1],.02),mul(f1,5)),add(mix(L[0],L[1],.36),mul(f1,4.4)),f1,3.6,3,zt+.23);
  const gb=add(L[0],add(mul(sf,-4.4),mul(s.ha,q*1.5)));mus('mg'+n,has('glute',n),gb,add(gb,mul(u1,4)),mul(sf,-1),4.7,4.2,Math.max(zt,zT)+.3);
  const v1=unit(sub(A[1],A[0])),v2=unit(sub(A[2],A[1]));let bi=sub(v2,mul(v1,dot(v2,v1)));{const m=Math.min(1,Math.hypot(bi[0],bi[1],bi[2])/.5);bi=unit(mix(unit(cross(v1,s.ha)),unit(bi),m*m*(3-2*m)))}
  const zu=near(A[0],A[1])+2,zf=near(A[1],A[2])+3;
  put('ua'+n,'skin'+fa,cap(A[0],A[1],5.6,4.1,cam),zu);
  put('fa'+n,'skin'+fa,cap(A[1],A[2],4.2,2.9,cam),zf);
  put('hn'+n,pr.gloves?'glv':'skin'+fa,pr.gloves?ball(cam(add(A[2],mul(v2,2))),7):cap(A[2],add(A[2],mul(v2,3)),3.5,3.1,cam),zf+.1);
  put('el'+n,'pt skin'+fa,cap(A[1],mix(A[1],A[0],.24),3.7,4,cam).concat(cap(A[1],mix(A[1],A[2],.24),3.7,3.5,cam)),Math.max(zu,zf)+.05);
  put('sl'+n,'shirt'+fa,cap(A[0],mix(A[0],A[1],.5),6.6,5.7,cam),zu+.06);
  mus('mb'+n,has('bi',n),add(mix(A[0],A[1],.4),mul(bi,2.6)),add(mix(A[0],A[1],.78),mul(bi,2)),bi,2.9,2.1,zu+.08);
  mus('mt'+n,has('tri',n),add(mix(A[0],A[1],.3),mul(bi,-2.7)),add(mix(A[0],A[1],.78),mul(bi,-1.9)),mul(bi,-1),3,2,zu+.09);
  mus('ms'+n,has('delt',n),mix(A[0],A[1],.02),mix(A[0],A[1],.3),mul(s.sd,q),4.8,3.6,zu+.1,-.9);
  mus('mr'+n,has('rdelt',n),add(A[0],mul(sf,-2.8)),add(mix(A[0],A[1],.25),mul(sf,-1.8)),mul(sf,-1),3.8,2.9,zu+.11);
  mus('mp'+n,has('chest',n),bd(.76,5.2,q*3.5),bd(.8,3.8,q*8.5),sf,4.4,3.4,zT+.4);
  mus('ml'+n,has('back',n),bd(.76,-6.2,q*6),bd(.48,-5.6,q*4.5),mul(sf,-1),3.8,2.6,zT+.41);
  mus('mm'+n,has('mid',n),bd(.84,-6,q*2.5),bd(.66,-6.2,q*2.5),mul(sf,-1),3.1,2.6,zT+.42,-.6);
  mus('mo'+n,has('obl',n),bd(.28,.5,q*7),bd(.52,.5,q*7),mul(s.sd,q),3.8,3.4,zT+.43);
 }
 mus('ma',has('core',0),bd(.2,4.6,0),bd(.55,5,0),sf,3.8,3.8,zT+.44,-.6);
 /* silhueta do tronco a partir de seções elípticas */
 const A0=cam(s.hip),A1=cam(s.sp);let nx=-(A1[1]-A0[1]),ny=A1[0]-A0[0],nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;
 const pj=(v,w)=>{const x=cam(v),y=cam([0,0,0]);return(x[0]-y[0])*w[0]+(x[1]-y[1])*w[1]},Rr=[],Lr=[];
 const sec=TSEC.map(([u,w,d])=>{const m=Math.max(0,Math.min(1,u*1.4)),lv=unit(mix(s.ha,s.sd,m)),fv=unit(cross(lv,s.td)),c=cam(bd(u,0,0)),e=Math.hypot(pj(lv,[nx,ny])*w,pj(fv,[nx,ny])*d);return[c,e]});
 sec.forEach(([c,e])=>{Rr.push([c[0]+nx*e,c[1]+ny*e]);Lr.unshift([c[0]-nx*e,c[1]-ny*e])});
 put('to','torso',blobPath(Rr.concat(Lr)),zT);
 const B=(i,k)=>[sec[i][0][0]+k*nx*sec[i][1],sec[i][0][1]+k*ny*sec[i][1]],hm=[1,-1].map(k=>{const x=B(1,k),y=B(2,k);return[x[0]+(y[0]-x[0])*.25,x[1]+(y[1]-x[1])*.25]});
 put('pv','short',blobPath([B(0,1),B(1,1),hm[0],hm[1],B(1,-1),B(0,-1)]),zT+.02);
 /* cabeça */
 const nk=add(s.sp,mul(s.hv,10));put('nk','skin f',cap(add(s.sp,mul(s.hv,-1)),nk,4.8,4.3,cam),Math.min(near(s.sp),near(s.head))-1);
 const hz=near(s.head),fc=cam(add(s.head,s.hf))[2]-hz,hp=(x,y,z)=>add(s.head,add(mul(s.hf,x),add(mul(s.hv,y),mul(s.ha,z))));
 put('hd','skin',cap(hp(.4,2,0),hp(1.6,-3,0),9.4,7.6,cam),hz);
 put('hr','hair',cap(hp(-2.6,4,0),hp(-3.6,-.5,0),9.5,8.2,cam),hz+(fc>-.35?-.5:.5));
 /* cabelo: calota da cabeça acima da linha da testa */
 {const n=unit(add(mul(s.hf,-.62),mul(s.hv,.78))),R=9.7,c0=hp(-.6,1.6,0),C=cam(c0),e1=unit(cross(n,s.ha)),e2=cross(n,e1),kc=.3,ks=Math.sqrt(1-kc*kc);
  const o0=cam([0,0,0]),scr=v=>{const x=cam(v);return[x[0]-o0[0],x[1]-o0[1],depth(v)]},nn=scr(n),w=t=>scr(add(mul(n,kc),add(mul(e1,ks*Math.cos(t)),mul(e2,ks*Math.sin(t)))));
  const a1=arcRun(t=>Math.cos(t)*nn[0]+Math.sin(t)*nn[1]-kc,t=>[C[0]+R*Math.cos(t),C[1]+R*Math.sin(t)]);let b1=arcRun(t=>w(t)[2],t=>{const q=w(t);return[C[0]+q[0]*R,C[1]+q[1]*R]});
  const ds=(x,y)=>Math.hypot(x[0]-y[0],x[1]-y[1]);
  if(a1.length&&b1.length&&ds(a1[a1.length-1],b1[0])>ds(a1[a1.length-1],b1[b1.length-1]))b1=b1.reverse();
  const l=a1.concat(b1);put('fr',l.length>4?'pt hair':'off',poly(l,1),hz+.3)}
 for(const e of[1,-1]){
  put('er'+e,depth(mul(s.ha,e))>-.2?'ear':'off',cap(hp(-.8,.4,e*8.6),hp(-.8,-1.8,e*8.4),2.3,1.7,cam),hz+.4+e*.01);
  const v=hp(8,.8,e*3.9);put('ey'+e,cam(v)[2]>hz-.4?'eye':'off',ball(cam(v),1.35),hz+2)}
 put('ns',fc>-.6?'pt skin':'off',cap(hp(8.2,-.4,0),hp(9.8,-2,0),1.7,1.9,cam),hz+(fc>0?1:-1));
 /* carga */
 const h1=s.a1[2],h2=s.a2[2],mid=mix(h1,h2,.5),AX={x:[1,0,0],z:[0,0,1]};
 const dumb=(id,c,ax,w=7,rr=6.5)=>{const z=cam(c)[2]+6,e=cam(add(c,mul(ax,w)))[2]>cam(sub(c,mul(ax,w)))[2]?1:-1,b=w>20?w*.7:0,x=w>20?5:2.5;
  put(id+'a','plate',disc(add(c,mul(ax,-w*e)),ax,rr,cam),z-.1-b);
  put(id+'h','steel',cap(add(c,mul(ax,-w)),add(c,mul(ax,w)),1.7,1.7,cam),z);
  put(id+'b','plate',disc(add(c,mul(ax,w*e)),ax,rr,cam),z+.1+b);
  put(id+'c','hub',disc(add(c,mul(ax,(w+.1)*e)),ax,rr*.55,cam),z+.12+b);
  put(id+'e','steel',cap(add(c,mul(ax,w*e)),add(c,mul(ax,(w+x)*e)),1.7,1.7,cam),z+.14+b)};
 if(pr.db){dumb('d1',h1,AX[pr.db]);dumb('d2',h2,AX[pr.db])}
 if(pr.db1)dumb('d1',h1,AX[pr.db1]);
 if(pr.bar)dumb('br',pr.bar==='hip'?add(s.hip,mul(s.fw,11)):mid,AX.z,44,14);
 if(pr.hold){const f=unit(sub(mid,mix(s.a1[1],s.a2[1],.5))),d=pr.ax==='d'?[0,1,0]:f;
  if(pr.hold==='db')dumb('d1',add(mid,mul(d,9)),d,8,8.5);
  else{const z=cam(mid)[2]+6,w=[0,0,6],b=add(mid,mul(d,10));put('kh','steel',cap(add(b,w),add(mid,w),1.6,1.6,cam).concat(cap(add(mid,w),sub(mid,w),1.6,1.6,cam),cap(sub(mid,w),sub(b,w),1.6,1.6,cam)),z);[12,16,20].forEach((m,i)=>put('k'+i,'plate',disc(add(mid,mul(d,m)),d,9,cam),z+.1+(cam(add(mid,d))[2]>cam(mid)[2]||d[1]<.5?i:2-i)*.05))}}
 const band=(l,z)=>{put('bh','bandh',l,z);put('bd','band',l,z+.01)};
 if(pr.band)band(poly([h1,pr.band,h2].map(cam)),Math.max(near(h1),near(h2))+4);
 if(pr.across){const m=add(mid,[0,0,0]);m[0]=Math.max(m[0],s.sp[0]+11);m[1]+=1;band(poly([h1,add(m,[0,0,9]),add(m,[0,0,-9]),h2].map(cam)),60)}
 if(pr.rope){const R=GR-mid[1]+1,l=[];for(let i=0;i<=30;i++){const u=i/30,w=Math.sin(Math.PI*u)**.55,b=mix(h1,h2,u);l.push(cam([b[0]+Math.cos(th)*R*w,Math.min(GR,b[1]+Math.sin(th)*R*w),b[2]]))}put('rp','rope',poly(l),Math.cos(th)>0?70:-70)}
 /* sombra acompanha o corpo */
 const G=[s.hip,s.sp,s.head,s.l1[2],s.l2[2],s.l1[1],s.l2[1],h1,h2],xs=G.map(v=>v[0]),zs=G.map(v=>v[2]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 o.sh=[cam([(x0+x1)/2,GR,(z0+z1)/2]),(x1-x0)/2+20,(z1-z0)/2+20];o.g=[A0,A1];
 return o;
}
/* ponto que mais se move em cada fase: vira a seta que mostra o caminho */
const TP={goblet:'hip',bulg:'hip',lunge:'step',gbridge:'bar',bbrow:'bar',bridge:'hip',cossack:'hip',row1:'h1',calf:'hd',hipflex:'h2',wgs:'h1',hams:'hd',adduct:'hd',n9090:'hd',deadbug:'far',calfw:'hip',quadst:'',plank:'',sidep:'',deepsq:'',rope:'',shadow:'',breath:'both',shoulders:'h1',hips:'',catcow:'',pec:'h1',rdl:'back',legswing:'f1',swing:'mid',tri:'mid',pullover:'mid',
 thread:'h1',hipcirc:'k1',downdog:'hip',turns:'mid',kneewall:'k1',revlunge:'step',hipopen:'k1',walllat:'hip',child:'hip',openbook:'h1',legup:'f1'};
function trail(a,i){
 a.tr=a.tr||{};if(a.tr[i])return a.tr[i];
 const k=TP[a.id]==null?'both':TP[a.id],A=a.f[i],N=a.f[(i+1)%a.f.length],cam=camera(a.y),out=[],K=24;
 const pick={back:s=>add(s.hip,[-12,0,0]),hip:s=>add(s.hip,mul(s.fw,-13)),bar:s=>add(a.pr.bar==='hip'?add(s.hip,mul(s.fw,11)):mix(s.a1[2],s.a2[2],.5),[0,0,54]),mid:s=>mix(s.a1[2],s.a2[2],.5),hd:s=>add(s.head,mul(s.hv,14)),h1:s=>s.a1[2],h2:s=>s.a2[2],f1:s=>s.l1[2],f2:s=>s.l2[2],k1:s=>s.l1[1]};
 const ks=!k||!A[2]?[]:k==='both'?['h1','h2']:k==='step'?[i<3?'f1':'f2']:k==='far'?['h1','h2','f1','f2']:[k];
 for(const q of ks){const P=[];for(let j=0;j<=K;j++)P.push(cam(pick[q](solve(a.cy===2?flow(a.f,i,j/K):between(A[0],N[0],j/K)))));if(q==='back')for(let j=K;j>=0;j--)P[j]=[P[0][0]+(P[j][0]-P[0][0])*2.4-5,P[0][1]+(P[j][1]-P[0][1])*2.4];let L=0;for(let j=1;j<=K;j++)L+=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);if(L>=9)out.push(P)}
 return a.tr[i]=out;
}
/* enquadra cada exercício pelo espaço que ele ocupa */
function frame(a){
 if(a.vb)return a.vb;
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const cam=camera(a.y),see=(v,m)=>{const q=cam(v);x0=Math.min(x0,q[0]-m);x1=Math.max(x1,q[0]+m);y0=Math.min(y0,q[1]-m);y1=Math.max(y1,q[1]+m)};
 for(const[p]of a.f){const s=solve(p);[s.hip,s.head].forEach(v=>see(v,13));['a1','a2','l1','l2'].forEach(k=>s[k].forEach(v=>see(v,k[0]==='a'&&a.pr.hold?19:a.pr.db?15:8)));if(a.pr.bar){const m=a.pr.bar==='hip'?s.hip:s.a1[2];see([m[0],m[1],46],14);see([m[0],m[1],-46],14)}}
 const pr=a.pr;if(pr.door!=null){see([pr.door,20,0],8);see([pr.door,GR,30],2)}
 for(const b of[pr.box,pr.step])if(b)[b[4],b[5]].forEach(z=>{see([b[0],b[1]+b[3],z],2);see([b[0]+b[2],b[1],z],2)});
 if(pr.seat){const q=pr.seat;[q[3],q[4]].forEach(z=>{see([q[0],GR,z],2);see([q[0]+q[1],96,z],2);see([q[0]+q[1],GR,z],2)})}
 if(pr.rope){y1+=8;y0-=22;x0-=18;x1+=18}
 if(y1-y0<118)y0=y1-118;
 const w=Math.max(x1-x0,(y1-y0)*1.25);x0-=(w-(x1-x0))/2;
 return a.vb=[x0,y0,w,y1-y0].map(n1).join(' ');
}
const KEYS=Object.keys(ANIM);KEYS.forEach(k=>ANIM[k].id=k);
const MN={quad:'Quadríceps',glute:'Glúteos',chest:'Peito',tri:'Tríceps',back:'Costas',bi:'Bíceps',ham:'Posterior de coxa',delt:'Ombros',core:'Abdômen',rdelt:'Parte de trás do ombro',mid:'Meio das costas',obl:'Abdômen lateral',calf:'Panturrilha',add:'Parte interna da coxa',hipf:'Frente do quadril'};
function figSVG(key,cls='',flip=0,yaw){
 /* exercício sem entrada em ANIM: mostra o aviso no lugar do desenho e o resto do app segue funcionando */
 if(!ANIM[key])return'<div class="figw"><p class="lab" style="text-align:center;margin:0;padding:3em 0">Sem desenho</p></div>';
 const a=ANIM[key],b=yaw==null?a:Object.assign({},a,{y:yaw,vb:0,tr:0}),vb=frame(b),v=vb.split(' '),mx=2*v[0]+ +v[2],live=/live/.test(cls);
 const M=(MU[key]||'').split(' '),st=M[0]==='s',m=(st?M.slice(1):M).map(x=>MN[x.replace(/\d/,'')]).filter(Boolean);
 const svg=`<svg class="fig ${cls}" viewBox="${vb}" data-a="${key}"${yaw==null?'':` data-y="${yaw}"`}${flip?' data-f="1"':''} aria-hidden="true"><g${flip?` transform="translate(${mx} 0) scale(-1 1)"`:''}>${propsSVG(b.pr,camera(b.y))}</g></svg>`,box=`<div class="figw">${svg}<canvas aria-hidden="true"></canvas></div>`;
 return live?`<div class="stage">${m.length?`<p class="mlab${st?' s':''}">${(st?'Alonga: ':'')+m.join(' · ')}</p>`:''}${box}<p class="cap" aria-hidden="true"></p><div class="tempo" aria-hidden="true"><i></i></div></div>`:box;
}
let FIGS=[];
function initFigs(root){
 FIGS=FIGS.filter(f=>document.body.contains(f.svg));
 root.querySelectorAll('svg.fig').forEach(svg=>{
  if(FIGS.some(f=>f.svg===svg))return;
  const k=ANIM[svg.dataset.a],a=svg.dataset.y==null?k:Object.assign({},k,{y:+svg.dataset.y,tr:0}),live=svg.classList.contains('live'),st=live?svg.parentNode.parentNode:null,cv=svg.nextElementSibling,vb=svg.getAttribute('viewBox').split(' ').map(Number),f={svg,a,live,cv,cx:cv.getContext('2d'),vb,flip:!!svg.dataset.f,t0:performance.now(),n:0,cap:st&&st.querySelector('.cap'),bar:st&&st.querySelector('.tempo i')};
  if(st&&(a.cy||a.pr.rope||svg.dataset.a==='shadow'))st.classList.add('still');
  FIGS.push(f);const p0=[a.f[Math.min(1,a.f.length-1)][0],a.f[0][3],0,-1,0];draw(f,p0,0);
 });
}
/* devolve [pose, legenda, avanço 0..1 da fase, índice da fase] */
function poseAt(a,tau){
 const fr=a.f,n=fr.length,tot=fr.reduce((s,x)=>s+x[1]+x[2],0);
 if(!tot)return[fr[0][0],fr[0][3],0,0,0];
 let t=tau%tot;
 for(let i=0;i<n;i++){const[p,h,m,c]=fr[i];if(t<h)return[p,c,0,i,t];t-=h;
  if(t<m){const u=t/m,q=fr[(i+1)%n][0];return[a.cy===1?lerp(p,q,u):a.cy===2?flow(fr,i,u):between(p,q,ease(u)),c,u,i,t+h]}t-=m}
 return[fr[0][0],fr[0][3],0,0,0];
}
/* cores: [preenchimento, contorno, espessura, preenchimento do lado de trás, contorno do lado de trás] */
const PAL={skin:['#e8c4a0','#7d5840',2.4,'#cda683','#694936'],shirt:['#8fa9cb','#3d4f69',2.4,'#6f87a8','#334259'],torso:['','#3d4f69',2.4],short:['#46526e','#1b2130',2.4,'#363f56','#161b28'],shoe:['#f4f1ea','#6b6760',2.4,'#c6c1b7','#5a564f'],hair:['#4a2f22','#24150e',2.4],ear:['#d9ae8b'],eye:['#1d1512'],glv:['#d63c31','#7c1e17',2.4],steel:['#c9ccd3','#5d616b',1.4],plate:['#d63c31','#7c1e17',2],hub:['#e9695f'],band:['','#f2c94c',3.6],bandh:['','rgba(16,17,19,.7)',6],rope:['','#f2c94c',2.2],mus:['#ff7347'],trh:['','rgba(16,17,19,.65)',5.6],tr:['','#fff',2.4],ta:['#fff','rgba(16,17,19,.65)',2.6]},SC={};
const style=cls=>{if(SC[cls])return SC[cls];const w=cls.split(' '),pt=w[0]==='pt',k=pt?w[1]:w[0],p=PAL[k],f=w.indexOf('f')>0&&p[3];return SC[cls]={k,fill:k==='mus'&&w.indexOf('s')>0?'#3fd0b4':f?p[3]:p[0],line:pt?'':f?p[4]:p[1],w:p[2]||0,a:k==='mus'?(w.indexOf('b')>0?.5:.92):1}};
/* ordem de desenho por grupos; só troca quando a diferença de profundidade é clara, para nada piscar */
const GR0={sn:'S',mc:'S',tn:'T',st:'T',mq:'T',mh:'T',md:'T',mi:'T',ua:'U',sl:'U',mb:'U',mt:'U',ms:'U',mr:'U',fa:'F',hn:'F'},GB={to:1,pv:1,mp:1,ml:1,mm:1,mo:1,ma:1},GH={hd:1,hr:1,fr:1,er:1,ey:1,ns:1},HEAD={S:'sn',T:'tn',U:'ua',F:'fa'};
const group=id=>{const k=id.slice(0,2);return GR0[k]?GR0[k]+id[2]:GB[k]?'B':GH[k]?'H':/^d[12]/.test(id)?k:/^k[h0-9]$/.test(id)?'K':k==='bh'||k==='bd'?'band':id};
function order(L,prev){
 const g={},z={},late=[];
 for(const x of L){const k=x[0].slice(0,2);if(k==='kn'||k==='el'||k==='mg'){late.push(x);continue}const q=group(x[0]);(g[q]=g[q]||[]).push(x);
  if(q==='B'?k==='to':q==='H'?k==='hd':HEAD[q[0]]&&q.length===2&&GR0[k]?HEAD[q[0]]===k:z[q]==null)z[q]=x[3]}
 let o=Object.keys(g);o.sort((a,b)=>z[a]-z[b]);
 if(prev&&prev.length===o.length&&prev.every(q=>g[q])){o=prev.slice();for(let ch=true,c=0;ch&&c<80;c++){ch=false;for(let i=0;i+1<o.length;i++)if(z[o[i]]>z[o[i+1]]+.7){const t=o[i];o[i]=o[i+1];o[i+1]=t;ch=true}}}
 for(const q of o)g[q].sort((a,b)=>a[3]-b[3]);
 for(const x of late){const n=x[0][2],k=x[0].slice(0,2),p=k==='kn'?['S'+n,'T'+n]:k==='el'?['U'+n,'F'+n]:['T'+n,'B'];g[o.indexOf(p[0])>o.indexOf(p[1])?p[0]:p[1]].push(x)}
 return[o,[].concat(...o.map(q=>g[q]))];
}
function trace(c,d){
 c.beginPath();
 for(let i=0;i<d.length;)switch(d[i]){
  case 0:c.moveTo(d[i+1],d[i+2]);i+=3;break;case 1:c.lineTo(d[i+1],d[i+2]);i+=3;break;
  case 2:c.bezierCurveTo(d[i+1],d[i+2],d[i+3],d[i+4],d[i+5],d[i+6]);i+=7;break;
  case 3:c.arc(d[i+1],d[i+2],d[i+3],d[i+4],d[i+5],true);i+=6;break;default:c.closePath();i++}
}
function fit(f){
 const w=f.svg.clientWidth||f.svg.getBoundingClientRect().width,h=f.svg.clientHeight||f.svg.getBoundingClientRect().height,k=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*k),H=Math.round(h*k);
 if(f.W!==W||f.H!==H){f.W=f.cv.width=W;f.H=f.cv.height=H;f.cv.style.width=w+'px';f.cv.style.height=h+'px';f.cv.style.left=f.svg.offsetLeft+'px';f.cv.style.left=(f.svg.getBoundingClientRect().left-f.svg.parentNode.getBoundingClientRect().left)+'px'}
 const s=Math.min(W/f.vb[2],H/f.vb[3]);f.s=s;f.tx=(W-f.vb[2]*s)/2-f.vb[0]*s;f.ty=(H-f.vb[3]*s)/2-f.vb[1]*s;
}
function draw(f,[p,cap,u,i,te],tau){
 if(f.n++%30===0)fit(f);
 /* respiração discreta: o boneco nunca congela */
 if(f.live&&!f.a.cy)p=Object.assign({},p,{sp:p.sp+Math.sin(tau*1.9)*.55,hd:p.hd+Math.sin(tau*1.9+.6)*.8});
 const P0=parts(f.a,p,tau),sh=P0.sh,R=order(P0,f.ord),L=R[1],c=f.cx;f.ord=R[0];
 if(f.live&&i>=0){
  const e=f.a.cy===2?u:ease(u),al=Math.max(0,Math.min(1,(.88-e)/.14))*Math.min(1,te/.25);
  if(al>0)trail(f.a,i).forEach(P=>{const K=P.length-1,x=e*K,k=Math.min(K-1,Math.floor(x)),w=x-k,h=[P[k][0]+(P[k+1][0]-P[k][0])*w,P[k][1]+(P[k+1][1]-P[k][1])*w],Q=poly([h].concat(P.slice(k+1))),z=P[K];
   let b=K-1;while(b>0&&Math.hypot(z[0]-P[b][0],z[1]-P[b][1])<5)b--;
   const g=Math.atan2(z[1]-P[b][1],z[0]-P[b][0]),pt=(d,s)=>[z[0]+Math.cos(g+s)*d,z[1]+Math.sin(g+s)*d];
   L.push(['trh','trh',Q,900,al],['tr','tr',Q,901,al],['ta','ta',poly([pt(5,0),pt(4.6,2.25),pt(4.6,-2.25)],1),902,al])});
 }
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,f.W,f.H);
 if(f.flip)c.setTransform(-f.s,0,0,f.s,f.W-f.tx,f.ty);else c.setTransform(f.s,0,0,f.s,f.tx,f.ty);
 c.lineCap=c.lineJoin='round';
 const co=Math.abs(Math.cos(rad(f.a.y))),si=Math.abs(Math.sin(rad(f.a.y))),rx=sh[1]*co+sh[2]*si,ry=(sh[1]*si+sh[2]*co)*PIT+3;
 if(!f.sg){f.sg=c.createRadialGradient(0,0,0,0,0,1);f.sg.addColorStop(0,'rgba(0,0,0,.5)');f.sg.addColorStop(.6,'rgba(0,0,0,.28)');f.sg.addColorStop(1,'rgba(0,0,0,0)')}
 c.save();c.translate(sh[0][0],sh[0][1]);c.scale(rx,ry);c.fillStyle=f.sg;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore();
 const G=P0.g;let tg=null;
 for(const[,cls,d,,al]of L){
  if(cls==='off')continue;const q=style(cls);trace(c,d);c.globalAlpha=q.a*(al==null?1:al);
  if(q.line){c.strokeStyle=q.line;c.lineWidth=q.w;c.stroke()}
  if(q.k==='torso'){if(!tg){tg=c.createLinearGradient(G[1][0],G[1][1],G[0][0],G[0][1]+.01);tg.addColorStop(0,'#a5bedd');tg.addColorStop(1,'#7d97ba')}c.fillStyle=tg;c.fill()}
  else if(q.fill){c.fillStyle=q.fill;c.fill()}
 }
 c.globalAlpha=1;
 if(f.cap&&f.txt!==cap){f.txt=cap;f.cap.textContent=cap||''}
 if(f.bar)f.bar.style.transform='scaleX('+u.toFixed(3)+')';
}
addEventListener('resize',()=>FIGS.forEach(f=>{f.n=0;if(!f.live)draw(f,[f.a.f[Math.min(1,f.a.f.length-1)][0],'',0,-1,0],0)}));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* relógio fixo, em múltiplos da atualização da tela: 60 por segundo ou, se a TV não acompanhar, 30 estáveis */
let prevF=0,due=0,skip=1,half=false,base=0,DT=[];
function loop(now){
 requestAnimationFrame(loop);
 const dt=now-prevF;prevF=now;
 if(!FIGS.some(f=>f.live)||reduce){DT=[];return}
 if(dt>2&&dt<250){DT.push(dt);if(DT.length>=90){const o=DT.slice().sort((a,b)=>a-b),m=o[20];base=base?Math.min(base,m):m;if(!half&&o.filter(x=>x>base*skip*1.6&&x>22).length>18)half=true;skip=Math.max(1,Math.round(1000/60/base))*(half?2:1);DT=[]}}
 const b=base||16.7;if(now<due-b*.5)return;due+=b*skip;if(due<now||due>now+b*skip*2)due=now+b*skip;
 for(const f of FIGS)if(f.live){const tau=(now-f.t0)/1000;draw(f,poseAt(f.a,Math.max(0,tau)),tau)}
}
requestAnimationFrame(loop);

/* ---------- exercícios ---------- */
const EX={
 goblet:{n:'Agachamento com kettlebell',a:'goblet',m:['Quadríceps','Glúteos','Core'],tp:'2 s descendo · 1 s subindo',
  c:['Segure a alça do kettlebell com as duas mãos, colado ao peito.','Pés um pouco mais abertos que o quadril, pontas levemente para fora.','Desça sentando entre os calcanhares, com o peito alto, até onde mantiver as costas retas.','Empurre o chão com o pé inteiro para subir e contraia os glúteos no topo.'],
  e:['Calcanhares saindo do chão','Peso se afastando do peito','Joelhos caindo para dentro'],r:'Inspire ao descer, solte o ar ao subir.'},
 floor:{n:'Supino no chão',a:'floor',m:['Peito','Tríceps','Ombro (frente)'],tp:'2 s descendo · 1 s subindo',
  c:['Deite na manta com os joelhos dobrados e os pés no chão.','Comece com os halteres acima do peito, braços estendidos.','Desça até a parte de trás do braço encostar de leve no chão, cotovelos a uns 45° do corpo.','Pausa curta e empurre de volta para cima.'],
  e:['Cotovelos abertos a 90° do corpo','Bater o cotovelo no chão','Tirar o quadril da manta'],r:'Inspire ao descer, solte o ar ao empurrar.'},
 row1:{n:'Remada unilateral',a:'row1',m:['Costas (dorsal)','Parte de trás do ombro','Bíceps'],tp:'1 s puxando · 2 s descendo',
  c:['Apoie a mão livre no assento da cadeira, pés afastados e costas retas, quase paralelas ao chão.','Braço com o halter estendido, pendurado embaixo do ombro.','Puxe o halter em direção ao quadril, levando o cotovelo para trás.','Desça controlando até esticar o braço de novo.'],
  e:['Girar o tronco para levantar o peso','Puxar a mão em direção ao peito','Arredondar as costas'],r:'Solte o ar ao puxar, inspire ao descer.'},
 rdl:{n:'Stiff com halteres',a:'rdl',m:['Posterior de coxa','Glúteos','Lombar'],tp:'2 s descendo · 1 s subindo',
  c:['Em pé, halteres na frente das coxas, joelhos levemente dobrados.','Empurre o quadril para trás, como se fosse fechar uma porta com o bumbum.','Deixe os halteres descerem rentes às pernas até sentir alongar atrás da coxa.','Volte empurrando o quadril para a frente e contraia os glúteos.'],
  e:['Arredondar as costas','Dobrar demais os joelhos e virar agachamento','Halteres longe das pernas'],r:'Inspire ao descer, solte o ar ao subir.'},
 press:{n:'Desenvolvimento sentado',a:'press',m:['Ombros','Tríceps'],tp:'1 s subindo · 2 s descendo',
  c:['Sente com as costas apoiadas e os pés firmes no chão.','Halteres na altura dos ombros, palmas para a frente.','Empurre para cima até quase estender os braços.','Desça controlando até a altura das orelhas.'],
  e:['Arquear a lombar','Bater um halter no outro no topo','Descer só metade do caminho'],r:'Solte o ar ao empurrar, inspire ao descer.'},
 plank:{n:'Prancha',a:'plank',m:['Abdômen','Core inteiro'],tp:'Segure parado',
  c:['Antebraços no chão, cotovelos embaixo dos ombros.','Corpo em linha reta da cabeça aos calcanhares.','Contraia abdômen e glúteos.','Respire normalmente durante todo o tempo.'],
  e:['Quadril caindo','Quadril alto demais','Prender a respiração'],r:'Respire curto e contínuo, sem prender o ar.'},
 row2:{n:'Remada curvada',a:'row2',m:['Costas','Parte de trás do ombro','Bíceps'],tp:'1 s puxando · 2 s descendo',
  c:['Incline o tronco à frente com as costas retas e os joelhos levemente dobrados.','Braços estendidos com os halteres pendurados.','Puxe os halteres até a lateral da barriga, cotovelos para trás.','Desça controlando até esticar os braços.'],
  e:['Usar impulso do tronco','Costas arredondadas','Encolher os ombros'],r:'Solte o ar ao puxar.'},
 pullover:{n:'Pullover',a:'pullover',m:['Dorsal','Peito','Core'],tp:'2 s indo · 2 s voltando',
  c:['Deite na manta segurando um halter com as duas mãos acima do peito.','Braços quase estendidos, cotovelos levemente dobrados.','Leve o halter para trás da cabeça até quase tocar o chão.','Volte até acima do peito puxando com as costas.'],
  e:['Dobrar muito os cotovelos','Arquear a lombar','Descer rápido demais'],r:'Inspire ao levar para trás, solte o ar ao voltar.'},
 rfly:{n:'Crucifixo inverso',a:'rfly',m:['Parte de trás do ombro','Meio das costas','Postura'],tp:'1 s abrindo · 2 s descendo',
  c:['Incline o tronco à frente, costas retas, halteres leves pendurados.','Cotovelos levemente dobrados e fixos.','Abra os braços para os lados até a altura dos ombros.','Aperte as escápulas no topo e desça devagar.'],
  e:['Carga pesada com balanço','Encolher os ombros em direção às orelhas','Levantar o tronco durante o movimento'],r:'Solte o ar ao abrir.'},
 facepull:{n:'Face pull sentado com elástico',a:'facepull',m:['Parte de trás do ombro','Meio das costas','Postura'],tp:'1 s puxando · 2 s voltando',
  c:['Sente na manta com as pernas esticadas e o elástico por trás do meio dos pés, de tênis.','Pontas dos pés para cima. Segure uma ponta em cada mão, braços esticados.','Puxe em direção ao rosto com os cotovelos altos e abertos.','Termine com as mãos ao lado das orelhas e volte devagar.'],
  e:['Cotovelos baixos','Pés apontados para a frente (o elástico escapa)','Elástico forte demais'],r:'Solte o ar ao puxar.'},
 curl:{n:'Rosca direta',a:'curl',m:['Bíceps'],tp:'1 s subindo · 2 s descendo',
  c:['Em pé, halteres ao lado do corpo, palmas para a frente.','Cotovelos colados ao corpo, parados no lugar.','Suba os halteres até perto dos ombros, sem balançar.','Desça devagar até esticar os braços por completo.'],
  e:['Balançar o corpo','Levar os cotovelos para a frente','Descer só metade'],r:'Solte o ar ao subir, inspire ao descer.'},
 tri:{n:'Tríceps francês',a:'tri',m:['Tríceps'],tp:'2 s descendo · 1 s subindo',
  c:['Sente na cadeira. Use um dos halteres da rosca, na vertical, com as duas mãos, acima da cabeça.','Cotovelos apontando para o teto, perto das orelhas.','Dobre só os cotovelos e desça o halter por trás da cabeça.','Estenda os braços de volta para cima, sem mexer os cotovelos do lugar.'],
  e:['Cotovelos abrindo para os lados','Arquear a lombar','Descer o halter pela frente'],r:'Inspire ao descer, solte o ar ao estender.'},
 pushup:{n:'Flexão',a:'pushup',m:['Peito','Tríceps','Core'],tp:'2 s descendo · 1 s subindo',
  c:['Mãos no chão um pouco mais abertas que os ombros.','Corpo em linha reta da cabeça aos calcanhares.','Desça até o peito quase tocar a manta, cotovelos a uns 45° do corpo.','Empurre o chão. Não saiu? Apoie os joelhos na manta.'],
  e:['Quadril caindo','Cotovelos abertos a 90°','Descer só metade'],r:'Inspire ao descer, solte o ar ao subir.'},
 lraise:{n:'Elevação lateral',a:'lraise',m:['Ombro (lateral)'],tp:'1 s subindo · 2 s descendo',
  c:['Em pé, halteres leves ao lado do corpo.','Cotovelos levemente dobrados e fixos.','Abra os braços para os lados até a altura dos ombros.','Desça devagar, sem deixar o peso cair.'],
  e:['Balançar o corpo','Encolher os ombros','Subir acima da linha dos ombros'],r:'Solte o ar ao abrir.'},
 bbrow:{n:'Remada com barra',a:'bbrow',m:['Costas','Parte de trás do ombro','Bíceps'],tp:'1 s puxando · 2 s descendo',
  c:['Monte a barra longa com o conector e confira se as roscas estão bem apertadas.','Incline o tronco à frente com as costas retas e os joelhos levemente dobrados.','Puxe a barra até a barriga, cotovelos para trás.','Desça controlando até esticar os braços.'],
  e:['Usar impulso do tronco','Arredondar as costas','Barra longe do corpo'],r:'Solte o ar ao puxar.'},
 gbridge:{n:'Ponte de glúteo com barra',a:'gbridge',m:['Glúteos','Posterior de coxa'],tp:'1 s subindo · segure 1 s · 2 s descendo',
  c:['Deite na manta com os joelhos dobrados e os pés no chão.','Barra sobre a dobra do quadril, com uma toalha dobrada por baixo. Segure com as mãos.','Empurre com os calcanhares até alinhar ombros, quadril e joelhos.','Aperte os glúteos por 1 segundo e desça devagar.'],
  e:['Arquear a lombar no topo','Pés longe demais','Barra solta, sem segurar'],r:'Solte o ar ao subir.'},
 swing:{n:'Swing com kettlebell',a:'swing',m:['Glúteos','Posterior de coxa','Condicionamento'],tp:'Explosivo na subida',
  c:['Antes de cada série, confira se a alça e a base estão bem travadas. Deixe a frente livre.','Pés na largura dos ombros. Leve o quadril para trás com as costas retas.','Estenda o quadril com força: ele joga o peso, os braços só acompanham.','Peso na altura do peito, no máximo. Deixe cair e volte o quadril para trás.'],
  e:['Levantar com os braços','Virar agachamento','Arredondar as costas'],r:'Solte o ar curto quando o quadril estender.'},
 srow:{n:'Remada sentada com elástico',a:'srow',m:['Costas','Bíceps'],tp:'1 s puxando · 2 s voltando',
  c:['Sente na manta com as pernas esticadas. Passe o elástico por trás do meio dos dois pés, de tênis.','Pontas dos pés para cima, para o elástico não escapar. Segure uma ponta em cada mão.','Puxe levando os cotovelos para trás, rente ao corpo, e aperte as escápulas.','Volte devagar até esticar os braços.'],
  e:['Jogar o tronco para trás','Pés apontados para a frente (o elástico escapa)','Encolher os ombros'],r:'Solte o ar ao puxar.'},
 bpd:{n:'Puxada alta com elástico',a:'bpd',m:['Dorsal','Meio das costas','Postura'],tp:'1 s puxando · 2 s voltando',
  c:['Em pé, segure o elástico acima da cabeça, mãos mais abertas que os ombros.','Mantenha o elástico já esticado no começo.','Abra os braços e desça os cotovelos até o elástico chegar ao peito.','Volte devagar até acima da cabeça.'],
  e:['Encolher os ombros','Arquear a lombar','Perder a tensão no alto'],r:'Solte o ar ao puxar para baixo.'},
 sidep:{n:'Prancha lateral',a:'sidep',m:['Abdômen lateral','Quadril','Ombro'],tp:'Segure parado',
  c:['Deite de lado com o antebraço na manta, cotovelo embaixo do ombro.','Um pé sobre o outro. Mais fácil: joelhos dobrados no chão.','Suba o quadril até o corpo ficar em linha reta.','Segure respirando e depois troque de lado.'],
  e:['Quadril caindo','Ombro longe do cotovelo','Girar o peito para o chão'],r:'Respire curto e contínuo.'},
 bulg:{n:'Agachamento búlgaro',a:'bulg',m:['Quadríceps','Glúteos'],tp:'2 s descendo · 1 s subindo',
  c:['Encoste a cadeira na parede e apoie nela o peito do pé de trás.','Pé da frente longe o bastante para o joelho de trás descer quase até o chão.','Tronco levemente inclinado, acompanhando a canela da frente.','Desça dobrando os dois joelhos e suba empurrando com o pé da frente inteiro.'],
  e:['Pé da frente perto demais da cadeira','Empurrar com o pé de trás','Joelho da frente caindo para dentro'],r:'Inspire ao descer, solte o ar ao subir.'},
 lunge:{n:'Afundo para a frente',a:'lunge',m:['Quadríceps','Glúteos','Equilíbrio'],tp:'Controlado',
  c:['Em pé, halteres nas mãos.','Dê um passo largo à frente.','Desça até os dois joelhos formarem cerca de 90°, o de trás quase no chão.','Volte empurrando o pé da frente e troque de perna.'],
  e:['Passo curto, com o calcanhar da frente saindo do chão','Tronco caindo para a frente','Joelho da frente para dentro'],r:'Inspire ao descer, solte o ar ao voltar.'},
 calf:{n:'Panturrilha em pé, uma perna',a:'calf',m:['Panturrilhas'],tp:'1 s subindo · segure 1 s · 2 s descendo',
  c:['Fique em um pé só, joelho esticado, com uma mão no encosto da cadeira.','Segure o halter na outra mão.','Suba o máximo que conseguir na ponta do pé.','Segure 1 segundo no topo e desça devagar até o calcanhar tocar o chão.'],
  e:['Quicar rápido','Dobrar o joelho','Jogar o peso na cadeira'],r:'Respire normalmente.'},
 deadbug:{n:'Dead bug',a:'deadbug',m:['Abdômen profundo','Core'],tp:'Lento',
  c:['Deite de costas, braços apontando para o teto.','Joelhos e quadril dobrados a 90°.','Estenda devagar o braço e a perna opostos, sem tirar a lombar do chão.','Volte e troque de lado.'],
  e:['Lombar descolando da manta','Fazer rápido','Prender a respiração'],r:'Solte o ar enquanto estende.'},
 apart:{n:'Pull-apart com elástico',a:'apart',m:['Parte de trás do ombro','Meio das costas','Postura'],tp:'1 s abrindo · 2 s voltando',
  c:['Segure o elástico na frente do peito, braços esticados.','Abra os braços para os lados até o elástico encostar no peito.','Aperte as escápulas por 1 segundo.','Volte devagar.'],
  e:['Encolher os ombros','Dobrar os cotovelos','Elástico forte demais'],r:'Solte o ar ao abrir.'},
 rope:{n:'Corda',a:'rope',m:['Condicionamento','Panturrilhas','Coordenação'],tp:'Ritmo constante',
  c:['Pule baixo, na ponta dos pés, sobre a manta e de tênis.','Gire a corda com os punhos, cotovelos perto do corpo.','Olhe para a frente e mantenha o tronco reto.','Errou? Recomece na hora: o tempo é o que conta.'],
  e:['Pular alto demais','Girar com os braços inteiros','Aterrissar no calcanhar'],r:'Respire pelo nariz e solte pela boca, no ritmo.'},
 shadow:{n:'Shadow boxing',a:'shadow',m:['Condicionamento','Técnica','Ombros'],tp:'Rounds de 3 min',
  c:['Guarda alta, queixo baixo, mãos protegendo o rosto.','Volte sempre para a guarda depois de cada golpe.','Gire o pé e o quadril no direto e no chute.','Solte o ar a cada golpe.'],
  e:['Baixar a guarda','Esticar o braço até travar o cotovelo','Ficar parado no lugar'],r:'Solte o ar curto a cada golpe.'}
};
for(const k in EX)EX[k].k=(k==='rope'||k==='shadow')?'c':'f';
for(const k of ['press','row1','bulg','calf','tri'])EX[k].ch=1;
/* equipamento: d2 = par de halteres, d1 = um halter, bb = barra longa, kb = kettlebell, el = elástico */
const EQ={goblet:'kb',floor:'d2',row1:'d1',rdl:'d2',press:'d2',row2:'d2',pullover:'d1',rfly:'d2',facepull:'el',curl:'d2',tri:'d1',bulg:'d2',lunge:'d2',calf:'d1',apart:'el',srow:'el',bpd:'el',lraise:'d2',bbrow:'bb',gbridge:'bb',swing:'kb'};
const EQN={d2:'2 halteres',d1:'1 halter',bb:'barra longa',kb:'kettlebell',el:'elástico'};
const BAND={facepull:'vermelho (o mais fino)',apart:'vermelho (o mais fino)',srow:'preto (o médio)',bpd:'vermelho (o mais fino)'};
for(const k in EX){EX[k].eq=EQ[k]||'';if(!EQ[k]||EQ[k]==='el')EX[k].nl=1}
const MX={
 shoulders:{n:'Círculos de ombro',m:['Ombros','Parte alta das costas'],tp:'60 s · inverta o sentido na metade',
  c:['Em pé, braços estendidos ao lado do corpo.','Faça círculos grandes e lentos, passando pela frente, por cima e por trás.','Na metade do tempo, inverta o sentido.','Abdômen firme para a lombar não arquear quando o braço passa por cima.'],
  e:['Círculos pequenos e rápidos','Encolher os ombros','Arquear a lombar com o braço lá em cima'],r:'Respiração tranquila e contínua.'},
 hips:{n:'Círculos de quadril',m:['Quadril','Lombar'],tp:'60 s · inverta o sentido na metade',
  c:['Mãos na cintura, pés na largura do quadril, joelhos levemente soltos.','Desenhe círculos grandes com o quadril, mantendo os ombros parados.','Na metade do tempo, inverta o sentido.','Aumente o tamanho do círculo aos poucos, sem dor.'],
  e:['Mexer os ombros junto','Travar os joelhos','Movimento curto e rápido'],r:'Respire no ritmo do círculo.'},
 n9090:{n:'Quadril 90/90',m:['Glúteo da perna da frente','Rotadores do quadril'],tp:'60 s por lado',
  c:['Sente no chão com a perna da frente dobrada a 90° à sua frente e a de trás dobrada a 90° ao lado.','Tronco alto, coluna reta, mãos apoiadas no chão.','Incline o tronco à frente sobre a canela da frente, levando o peito, não a cabeça.','Pare onde sentir o glúteo alongar, respire e troque de lado.'],
  e:['Arredondar as costas para descer mais','Forçar o joelho com dor','Prender a respiração'],r:'Solte o ar devagar a cada inclinação.'},
 deepsq:{n:'Agachamento profundo',m:['Quadril','Tornozelos','Parte interna da coxa'],tp:'60 s parado',
  c:['Desça até o agachamento mais fundo possível com os calcanhares no chão.','Junte as mãos na frente do peito.','Use os cotovelos para empurrar os joelhos levemente para fora.','Peito alto; se os calcanhares subirem, segure em algo à sua frente.'],
  e:['Calcanhares saindo do chão','Costas muito arredondadas','Joelhos caindo para dentro'],r:'Respiração lenta e profunda.'},
 pec:{n:'Peitoral com as mãos atrás',m:['Peitoral','Frente do ombro'],tp:'60 s',
  c:['Em pé, una as mãos atrás do corpo, ou segure o elástico vermelho com as duas.','Leve os ombros para trás e para baixo.','Estique os braços e afaste as mãos do corpo até sentir o peito abrir.','Segure sem arquear a lombar.'],
  e:['Arquear a lombar','Projetar a cabeça para a frente','Forçar até doer no ombro'],r:'Inspire fundo, abrindo o peito.'},
 bridge:{n:'Ponte de glúteo sem peso',m:['Glúteos'],tp:'1 s subindo · segure 1 s',
  c:['Deite com os joelhos dobrados e os pés no chão.','Empurre com os calcanhares e suba o quadril.','Aperte os glúteos no alto por 1 segundo.','Desça devagar e repita.'],
  e:['Arquear a lombar','Empurrar com a ponta dos pés'],r:'Solte o ar ao subir.'},
 legswing:{n:'Balanço de perna',m:['Quadril','Posterior de coxa'],tp:'30 a 40 s por lado',
  c:['Em pé, uma mão no encosto da cadeira.','Balance a perna de fora para a frente e para trás.','Comece baixo e aumente a altura aos poucos, sem tranco.','Tronco firme: só a perna se move.'],
  e:['Começar já no alto','Balançar o tronco junto','Forçar com dor'],r:'Respiração solta.'},
 cossack:{n:'Agachamento lateral alternado',m:['Parte interna da coxa','Quadril','Tornozelos'],tp:'Lento, alternando',
  c:['Pés bem afastados, pontas levemente para fora.','Desça para um lado, dobrando esse joelho e esticando a outra perna.','Vá só até onde o calcanhar fica no chão, com o peito alto.','Volte pelo meio e troque de lado.'],
  e:['Calcanhar saindo do chão','Joelho caindo para dentro','Descer rápido'],r:'Inspire ao descer, solte ao voltar.'},
 adduct:{n:'Adutores sentado (borboleta)',m:['Parte interna da coxa'],tp:'2 min',
  c:['Sente com as solas dos pés juntas e os joelhos abertos.','Segure os pés e cresça a coluna.','Incline o tronco à frente a partir do quadril, costas retas.','Deixe os joelhos descerem sozinhos, sem empurrar com as mãos.'],
  e:['Arredondar as costas','Balançar os joelhos','Forçar com dor no joelho'],r:'A cada expiração, relaxe as pernas.'},
 catcow:{n:'Gato e vaca',m:['Coluna','Costas','Abdômen'],tp:'60 s · 8 a 10 ciclos',
  c:['Fique de quatro apoios: mãos embaixo dos ombros, joelhos embaixo do quadril.','Gato: arredonde as costas empurrando o chão e leve o queixo ao peito.','Vaca: deixe a barriga descer, abra o peito e olhe à frente.','Alterne devagar, um movimento por respiração.'],
  e:['Fazer rápido','Dobrar os cotovelos','Jogar o peso só nas mãos'],r:'Solte o ar no gato, inspire na vaca.'},
 wgs:{n:'Avanço com rotação',m:['Frente do quadril','Meio das costas','Posterior de coxa'],tp:'45 s por lado',
  c:['Dê um passo largo à frente e apoie as duas mãos no chão, por dentro do pé da frente.','Perna de trás esticada ou com o joelho apoiado na manta.','Gire o tronco e leve o braço do lado da perna da frente em direção ao teto.','Siga a mão com o olhar, volte e repita devagar.'],
  e:['Joelho da frente caindo para dentro','Girar só o braço, sem o tronco','Fazer com pressa'],r:'Solte o ar ao girar.'},
 breath:{n:'Respiração com braços',m:['Diafragma','Relaxamento'],tp:'60 s',
  c:['Em pé, ombros soltos.','Inspire pelo nariz em 4 s levantando os braços.','Solte o ar pela boca em 6 s baixando os braços.','A cada expiração, deixe os ombros descerem mais.'],
  e:['Subir os ombros ao inspirar','Respirar rápido'],r:'4 s inspirando, 6 s soltando.'},
 hams:{n:'Posterior de coxa sentado',m:['Parte de trás da coxa','Panturrilha'],tp:'45 s por lado',
  c:['Sente com uma perna esticada e a outra dobrada, sola do pé encostada na parte de dentro da coxa.','Ponta do pé da perna esticada apontando para cima.','Incline o tronco a partir do quadril, costas retas, mãos deslizando em direção ao pé.','Pare quando sentir alongar atrás da coxa e segure sem balançar.'],
  e:['Arredondar as costas para alcançar o pé','Dobrar o joelho da perna esticada','Dar trancos'],r:'A cada expiração, desça um pouquinho mais.'},
 hipflex:{n:'Flexor do quadril ajoelhado',m:['Frente do quadril da perna de trás','Quadríceps'],tp:'45 s por lado',
  c:['Ajoelhe com um joelho na manta e o outro pé à frente, os dois joelhos a 90°.','Contraia o glúteo da perna de trás e encaixe o quadril, sem arquear a lombar.','Leve o quadril um pouco à frente até sentir a frente do quadril de trás alongar.','Para intensificar, levante o braço do lado da perna de trás.'],
  e:['Arquear a lombar em vez de encaixar o quadril','Soltar o glúteo','Joelho da frente passando muito da ponta do pé'],r:'Respire fundo e solte devagar.'},
 quadst:{n:'Quadríceps em pé',m:['Frente da coxa','Frente do quadril'],tp:'30 a 40 s por lado',
  c:['Apoie uma mão na parede para equilíbrio. O lado anunciado é o da perna dobrada.','Dobre esse joelho e segure o peito do pé atrás com a mão do mesmo lado.','Mantenha os joelhos juntos, apontando para o chão.','Encaixe o quadril levemente à frente e segure.'],
  e:['Joelho abrindo para o lado','Arquear a lombar','Puxar o pé com tranco'],r:'Respiração tranquila.'},
 fig4:{n:'Glúteo deitado (figura 4)',m:['Glúteo','Rotadores do quadril'],tp:'45 s por lado',
  c:['Deite de costas com os joelhos dobrados e os pés no chão.','Cruze o tornozelo sobre o joelho da outra perna, formando um 4.','Segure atrás da coxa da perna de baixo e puxe em direção ao peito.','Cabeça e ombros relaxados na manta.'],
  e:['Levantar a cabeça','Puxar sentindo dor no joelho','Quadril saindo da manta'],r:'Solte o ar enquanto puxa.'},
 calfw:{n:'Panturrilha na parede',m:['Panturrilha','Tendão de Aquiles'],tp:'30 s por lado',
  c:['Mãos na parede, um pé à frente e o outro atrás.','Perna de trás esticada, calcanhar firme no chão e pé apontando para a frente.','Dobre o joelho da frente e leve o quadril em direção à parede.','Segure e troque de lado.'],
  e:['Calcanhar de trás saindo do chão','Pé de trás virado para fora','Arquear as costas'],r:'Respiração tranquila.'},
 thread:{n:'Linha na agulha',mv:1,m:['Parte de trás do ombro','Meio das costas'],tp:'45 s por lado, sem parar',
  c:['Fique de quatro apoios. O lado anunciado é o do braço que se move.','A outra mão fica firme no chão e o quadril, em cima dos joelhos.','Passe o braço por baixo do peito e depois abra-o para o teto.','Deixe o tronco girar junto e continue indo e voltando.'],
  e:['Mexer só o braço, sem girar o tronco','Levar o quadril para o lado','Soltar o peso no ombro'],r:'Solte o ar ao passar por baixo, inspire ao abrir.'},
 hipcirc:{n:'Círculo de quadril em quatro apoios',mv:1,m:['Glúteos','Quadril'],tp:'45 s por lado, sem parar',
  c:['Fique de quatro apoios, mãos embaixo dos ombros. O lado anunciado é o da perna que se move.','Tire esse joelho do chão, mantendo-o dobrado.','Desenhe um círculo com o joelho: à frente, para o lado e para trás.','Tronco parado: o movimento sai só do quadril.'],
  e:['Girar o tronco junto','Dobrar os cotovelos','Fazer rápido, sem controle'],r:'Respire no ritmo do círculo.'},
 downdog:{n:'Prancha e cachorro para baixo',mv:1,m:['Costas','Ombros','Posterior de coxa'],tp:'60 s, indo e voltando',
  c:['Comece na prancha: mãos no chão, pernas esticadas e corpo reto.','Empurre o chão e suba o quadril, levando o peito em direção às pernas.','Suba o quadril, volte à prancha e repita sem parar.','Mãos e pés não saem do lugar. Dobre um pouco os joelhos se as costas arredondarem.'],
  e:['Deixar o quadril cair na prancha','Encolher os ombros','Forçar o calcanhar até o chão'],r:'Solte o ar ao subir, inspire ao voltar.'},
 hugs:{n:'Abraço e abertura dos braços',mv:1,m:['Peito','Ombros'],tp:'60 s, sem parar',
  c:['Em pé, pés na largura do quadril, braços na altura dos ombros.','Cruze os braços na frente do peito, como em um abraço.','Abra bem os braços, abrace de novo e troque o braço de cima.','Aumente a abertura aos poucos, sem tranco.'],
  e:['Arquear a lombar ao abrir','Encolher os ombros','Jogar os braços com força'],r:'Inspire ao abrir, solte ao abraçar.'},
 turns:{n:'Rotação de tronco em pé',mv:1,m:['Abdômen lateral','Meio das costas'],tp:'60 s, alternando os lados',
  c:['Em pé, pés afastados e firmes, joelhos levemente soltos.','Junte as mãos à frente do peito, com os cotovelos um pouco dobrados.','Gire o peito e as mãos para um lado e depois para o outro.','O quadril acompanha só um pouco. Mantenha o ritmo, sem parar.'],
  e:['Girar só os braços','Tirar os pés do chão','Girar com tranco'],r:'Solte o ar em cada giro.'},
 kneewall:{n:'Joelho em direção à parede',mv:1,m:['Panturrilha','Tornozelo'],tp:'40 s por lado, indo e voltando',
  c:['De frente para a parede, apoie as mãos e ponha um pé à frente. O lado anunciado é o da perna da frente.','O pé da frente fica a poucos dedos da parede, com o calcanhar no chão.','Leve o joelho da frente à parede e volte, com o calcanhar no chão.','Se o calcanhar subir, aproxime o pé da parede.'],
  e:['Calcanhar da frente saindo do chão','Joelho caindo para dentro','Bater o joelho na parede'],r:'Solte o ar ao levar o joelho à frente.'},
 revlunge:{n:'Passo atrás com braços ao alto',mv:1,m:['Quadríceps','Glúteos','Frente do quadril'],tp:'70 s, alternando as pernas',
  c:['Em pé, pés na largura do quadril, braços ao lado do corpo.','Dê um passo largo para trás e dobre os dois joelhos, subindo os braços.','Desça com os braços ao alto, volte e troque a perna.','Pise na ponta do pé de trás e mantenha o tronco alto.'],
  e:['Passo curto demais','Joelho da frente caindo para dentro','Arquear a lombar ao subir os braços'],r:'Inspire ao descer, solte ao voltar.'},
 hipopen:{n:'Joelho alto abrindo o quadril',mv:1,m:['Frente do quadril','Parte interna da coxa'],tp:'45 s por lado, sem parar',
  c:['Em pé, ao lado da cadeira. O lado anunciado é o da perna que sobe.','Apoie a mão do outro lado no encosto da cadeira.','Suba o joelho à frente, abra para o lado e desça o pé.','Tronco alto e pé de apoio firme. Aumente a altura aos poucos.'],
  e:['Inclinar o tronco para compensar','Girar o corpo junto com a perna','Subir o joelho com tranco'],r:'Solte o ar ao subir o joelho.'},
 walllat:{n:'Costas e ombros na parede',m:['Costas','Ombros'],tp:'60 s',
  c:['De frente para a parede, apoie as mãos na altura do peito, com os braços esticados.','Dê passos para trás até os pés ficarem embaixo do quadril.','Leve o quadril para trás e afunde o peito entre os braços.','Joelhos levemente soltos. Segure e respire.'],
  e:['Dobrar os cotovelos','Arquear demais a lombar','Encolher os ombros'],r:'A cada expiração, deixe o peito descer um pouco.'},
 child:{n:'Postura da criança',m:['Costas'],tp:'45 s',
  c:['Ajoelhe na manta com os joelhos afastados e os pés juntos.','Estenda os braços à frente, com as mãos no chão.','Sente nos calcanhares e deixe o peito descer entre as coxas.','Testa perto do chão e ombros soltos. Segure e respire.'],
  e:['Tirar o quadril dos calcanhares para alcançar mais longe','Prender a respiração','Insistir com dor no joelho'],r:'Inspire fundo, enchendo as costas de ar.'},
 openbook:{n:'Livro aberto',m:['Peito','Meio das costas'],tp:'55 s por lado',
  c:['Deite de lado, com os joelhos dobrados e juntos e os braços esticados à frente. O lado anunciado é o do braço de cima.','No lado direito, você deita sobre o lado esquerdo do corpo; no outro, inverta.','Abra o braço de cima para trás, com os joelhos juntos no chão.','Fique com o peito aberto por algumas respirações e volte devagar.'],
  e:['Joelhos se separando','Forçar o braço até o chão','Girar só o braço, sem o peito'],r:'Solte o ar ao abrir.'},
 legup:{n:'Posterior deitado, perna para cima',m:['Posterior de coxa','Panturrilha'],tp:'60 s por lado',
  c:['Deite de costas, com um pé no chão. O lado anunciado é o da perna que sobe.','Segure atrás da coxa dessa perna com as duas mãos.','Estique o joelho aos poucos, com o pé apontando para o teto.','Pare na tensão moderada e segure, com a cabeça e o quadril no chão.'],
  e:['Puxar com tranco','Tirar o quadril do chão','Travar o joelho com dor'],r:'A cada expiração, relaxe a perna.'}
};
for(const k in MX)EX[k]=Object.assign({a:k,k:'m'},MX[k]);
for(const k in EX)if(!ANIM[EX[k].a])console.error('Exercício "'+k+'" sem desenho: falta a entrada "'+EX[k].a+'" em ANIM.');

/* ---------- treinos e fases ---------- */
const PH={f1:{n:'Fase 1',d:'Readaptação',rir:'Pare 3 repetições antes da falha'},f2:{n:'Fase 2',d:'Construção',rir:'Pare 2 repetições antes da falha'},f3:{n:'Fase 3',d:'Intensificação',rir:'Pare 1 repetição antes da falha'},lv:{n:'Semana leve',d:'Recuperação',rir:'Mesmas cargas, menos séries, sem forçar'}};
/* [exercício, repetições, descanso, séries, par]: exercícios seguidos com o mesmo par são feitos em série combinada.
   Os pares juntam músculos diferentes e, quando dá, peso + elástico, para não remontar o kit no meio. */
const W={
 u1:{n:'Superior A',s:'Peito, costas, ombro e braço',w:'u',x:[['floor','8–12',90,4,'a'],['srow','12–20',90,3,'a'],['press','8–12',90],['row1','8–12 por lado',75],['curl','10–15',75,2,'b'],['tri','10–20',75,2,'b'],['lraise','12–20',60,2]]},
 l1:{n:'Inferior A',s:'Coxas, glúteos e core',w:'l',x:[['goblet','10–15',120],['rdl','8–12',105,4],['bulg','8–12 por perna',90],['calf','12–20 por perna',60,3,'a'],['plank','30–45 s',60,3,'a']]},
 u2:{n:'Superior B',s:'Costas, peito, ombro e braço',w:'u',x:[['bbrow','8–12',90],['pushup','8–20',90,4,'a'],['bpd','12–20',90,3,'a'],['pullover','10–15',90,2],['lraise','12–20',75,2,'b'],['facepull','15–20',75,2,'b'],['curl','10–15',75,2,'c'],['tri','10–20',75,2,'c']]},
 l2:{n:'Inferior B',s:'Potência, glúteos e core',w:'l',x:[['swing','12–15',90],['lunge','8–12 por perna',105],['gbridge','10–15',90],['calf','12–20 por perna',60,3,'a'],['deadbug','8–12 por lado',60,3,'a'],['sidep','20–40 s por lado',45,2]]},
 t1:{n:'Treino 1',s:'Corpo inteiro, pernas pesadas',w:'f',x:[['goblet','10–15',120],['floor','8–12',90,3,'a'],['srow','12–20',90,3,'a'],['rdl','8–12',105,4],['press','8–12',90,2],['calf','12–20 por perna',60,3,'b'],['plank','30–45 s',60,3,'b']]},
 t2:{n:'Treino 2',s:'Corpo inteiro, pernas leves',w:'u',x:[['bbrow','8–12',90],['pushup','8–20',90,3,'a'],['facepull','15–20',90,3,'a'],['press','8–12',90],['lunge','8–12 por perna',90,2],['curl','10–15',75,3,'b'],['tri','10–20',75,3,'b'],['sidep','20–40 s por lado',45,2]]},
 t3:{n:'Treino 3',s:'Corpo inteiro, potência',w:'f',x:[['swing','12–15',90],['bulg','8–12 por perna',90],['floor','8–12',90],['row1','8–12 por lado',75],['lraise','12–20',75,2,'a'],['bpd','12–20',75,2,'a'],['deadbug','8–12 por lado',45,2]]}
};
/* aquecimento: 4 min gerais e dinâmicos + 2 min no próprio primeiro exercício */
const WU={
 u:[['rope','Corda leve'],['shoulders'],['catcow'],['apart','Pull-apart leve']],
 l:[['rope','Corda leve'],['legswing','Balanço de perna','30 s em cada perna, aumentando a altura aos poucos.'],['cossack'],['bridge']],
 f:[['rope','Corda leve'],['shoulders'],['legswing','Balanço de perna','30 s em cada perna, aumentando a altura aos poucos.'],['deepsq']]
};
const warmList=k=>{const f=W[k].x[0][0];return WU[W[k].w].concat([[f,EX[f].n+' sem anilhas','10 repetições lentas só com a barra, o halter ou a alça vazia. É o ensaio do movimento.'],[f,EX[f].n+': aproximação','Monte a carga de hoje e faça só 4 repetições. Confira se as roscas estão bem apertadas.']])};
const COMBOS={f1:['Jab','Jab, direto','Jab, jab, direto','Direto','Jab, direto, jab','Chute de frente','Jab e esquiva'],
 f2:['Jab, direto','Jab, direto, gancho','Jab, chute baixo','Direto, chute baixo','Jab, jab, direto','Joelhada','Chute de frente, direto'],
 f3:['Jab, direto, gancho, chute baixo','Jab, direto, chute alto','Gancho, direto, chute baixo','Esquiva, direto, gancho','Joelhada, direto','Jab, direto, jab, chute baixo','Chute de frente, jab, direto']};
COMBOS.lv=COMBOS.f1;

/* ---------- estado ---------- */
const store={get(k,d){try{const v=localStorage.getItem('tv:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('tv:'+k,JSON.stringify(v))}catch(e){}}};
/* tudo que vem do armazenamento passa por aqui: valor com tipo errado vira o padrão, nunca chega à tela */
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const isO=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const num=(v,lo,hi,d)=>typeof v==='number'&&isFinite(v)?Math.max(lo,Math.min(hi,v)):d;
const int=(v,lo,hi,d)=>Math.round(num(v,lo,hi,d));
const isD=v=>typeof v==='string'&&/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cleanSets=a=>Array.isArray(a)?a.filter(Array.isArray).slice(0,20).map(x=>[num(x[0],0,100,0),int(x[1],0,99,0)]):[];
const cleanVol=v=>{const o={};if(isO(v))Object.keys(v).filter(i=>own(EX,i)).forEach(i=>{const n=int(v[i],0,50,0);if(n)o[i]=n});return o};
function cleanCfg(v){
 v=isO(v)?v:{};const b=k=>typeof v[k]==='boolean'?v[k]:true;
 return{snd:b('snd'),voz:b('voz'),combos:b('combos'),warn:b('warn'),prep:[0,5,10,15].includes(v.prep)?v.prep:10,
  ph:['auto','f1','f2','f3','lv'].includes(v.ph)?v.ph:'auto',start:isD(v.start)?v.start:'',kick0:isD(v.kick0)?v.kick0:'',
  kd:Array.isArray(v.kd)?[1,2,3,4,5].filter(i=>v.kd.includes(i)):[]};
}
const CFG=cleanCfg(store.get('cfg',null));
const app=document.getElementById('app'),$=s=>app.querySelector(s);
let view='home',timer=null,S={},back=null;
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const mmss=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const DAYS=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const HOUR=36e5;
/* ---------- agenda: 5 treinos por semana até o kickboxing começar, depois 3 + 2 aulas ---------- */
const pd=s=>{const p=s.split('-');return new Date(+p[0],p[1]-1,+p[2])};
const plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const monday=d=>plus(d,-((d.getDay()+6)%7));
const diff=(a,b)=>Math.round((b-a)/(24*HOUR));
/* sem data salva, o programa começa na próxima segunda-feira (ou hoje, se for segunda) */
const nextMon=()=>{const d=new Date();return ds(d.getDay()===1?d:plus(monday(d),7))};
if(!CFG.start){CFG.start=nextMon();store.set('cfg',CFG)}
const weekNo=d=>diff(pd(CFG.start),monday(d))/7+1;
function autoPhase(d){let w=weekNo(d);if(w<1)return'f1';if(w>12)w=5+(w-13)%8;return w%4===0?'lv':w<4?'f1':w<8?'f2':'f3'}
let phase='f1';
function setPhase(){phase=own(PH,CFG.ph)?CFG.ph:autoPhase(new Date())}
setPhase();
/* semana dentro do ciclo de 12 (depois repete da 5 à 12) */
function cycle(){if(CFG.ph!=='auto')return{f1:2,f2:6,f3:10,lv:4}[CFG.ph];const w=weekNo(new Date());return w<1?1:w>12?5+(w-13)%8:w}
const kickOn=d=>!!CFG.kick0&&ds(d)>=CFG.kick0;
function planKey(d){
 const w=d.getDay();if(w===0||w===6)return'rest';
 if(!kickOn(d))return['','u1','l1','sab','u2','l2'][w];
 if(CFG.kd.includes(w))return'kick';
 return['t1','t2','t3','corda','mob'][[1,2,3,4,5].filter(x=>!CFG.kd.includes(x)).indexOf(w)];
}
const br=s=>s.split('-').reverse().slice(0,2).join('/');

/* ---------- anilhas e cargas ---------- */
const SIZES=[.5,1,1.25,1.5,2,2.5,3,4,5],SIDES={d2:4,d1:2,bb:2,kb:1},CAP={d2:18,d1:18,bb:39,kb:39};
const kgf=v=>String(Math.round(v*100)/100).replace('.',',');
const plates=()=>{const v=store.get('anilhas',null),o={};if(isO(v))SIZES.forEach(z=>{o[z]=int(v[z],0,40,0)});return o};
const kitTotal=()=>SIZES.reduce((a,z)=>a+z*(plates()[z]||0),0);
/* combinações que o kit consegue montar: { carga: anilhas de cada lado } */
let LC={};
function combos(eq){
 if(LC[eq])return LC[eq];
 const pl=plates(),n=SIDES[eq],m=eq==='kb'?1:2;let r={0:[]};
 for(const z of SIZES.slice().reverse()){const q=Math.floor((pl[z]||0)/n),nx=Object.assign({},r);
  for(const k in r)for(let j=1;j<=q;j++){const t=+k+z*j;if(t*m>CAP[eq])break;const c=r[k].concat(Array(j).fill(z));if(!nx[t]||nx[t].length>c.length)nx[t]=c}
  r=nx}
 const o={};for(const k in r)o[+k*m]=r[k];return LC[eq]=o;
}
function stepLoad(eq,v,d){
 if(kitTotal()>0){const L=Object.keys(combos(eq)).map(Number).sort((a,b)=>a-b),c=d>0?L.filter(x=>x>v+.01)[0]:L.filter(x=>x<v-.01).pop();return c==null?v:c}
 return Math.min(CAP[eq],Math.max(0,v+d));
}
const loadOf=e=>num(store.get('carga:'+e.id,store.get('carga:'+e.n,0)),0,100,0);
function mount(eq,v){
 if(!SIDES[eq])return'';
 const w=eq==='d2'?'em cada halter':eq==='d1'?'no halter':eq==='bb'?'na barra':'no kettlebell';
 if(!v)return EQN[eq]+' (escolha a carga na 1ª série)';
 const c=kitTotal()>0&&combos(eq)[v];
 return kgf(v)+' kg '+w+(c?' · '+(eq==='kb'?'anilhas: ':'cada lado: ')+c.map(kgf).join(' + '):'');
}

/* ---------- registro por exercício ---------- */
const range=r=>{const m=/^(\d+)(?:–(\d+))?/.exec(r);return[+m[1],+(m[2]||m[1])]};
const logOf=id=>{const v=store.get('log:'+id,null);return Array.isArray(v)?v.filter(isO).slice(0,20).map(l=>({d:isD(l.d)?l.d:'',kg:num(l.kg,0,100,0),sets:cleanSets(l.sets),up:l.up===true})).filter(l=>l.sets.length):[]};
const reps=l=>l.sets.map(x=>x[1]).join(', ');
function advice(e){
 const l=logOf(e.id)[0];
 if(!l)return e.eq==='el'?'Comece com o elástico '+BAND[e.id]+'.':e.nl?'':'Primeira vez: escolha uma carga que deixe 3 repetições sobrando.';
 const was='Última vez: '+(l.kg&&!e.nl?kgf(l.kg)+' kg · ':'')+reps(l)+'. ';
 if(phase==='lv')return was+'Semana leve: não aumente.';
 const gap=l.d?diff(pd(l.d),plus(new Date(),0)):0;
 if(gap>=14)return was+'Faz '+gap+' dias: '+(e.nl?'recomece com calma.':'recomece com '+kgf(stepLoad(e.eq,l.kg,-1))+' kg.');
 if(!l.up)return was+(e.nl?'Tente uma repetição a mais.':'Mantenha a carga e tente uma repetição a mais.');
 if(e.eq==='el')return was+'Passe para um elástico mais forte.';
 if(e.id==='pushup')return was+'Dificulte: elástico vermelho passando pelas costas, preso nas mãos.';
 if(e.nl)return was+'Dificulte: desça em 4 segundos.';
 const n=stepLoad(e.eq,l.kg,1);
 return was+(n>l.kg?'Suba para '+kgf(n)+' kg.':'Limite do kit: desça em 4 segundos.');
}
/* recorde: mais repetições com a maior carga já usada, ou carga maior */
function isPR(id,kg,rep,ses){
 const P=logOf(id).reduce((a,l)=>a.concat(l.sets),[]);if(!P.length||!rep||kg<Math.max(...P.map(x=>x[0])))return false;
 return!P.concat(ses||[]).some(x=>x[0]>=kg&&x[1]>=rep);
}
const setText=(e,x)=>(e.nl?'':kgf(x[0])+' kg × ')+x[1]+(e.nl?' repetições':'');
const prText=(e,log)=>{const l=log[e.id];return l&&l.length?setText(e,l[l.length-1]):''};
function records(){
 if(phase==='lv')return[];
 return S.L.map(e=>{const l=(S.log[e.id]||[]).filter(x=>isPR(e.id,x[0],x[1]));if(!l.length)return null;
  const b=l.reduce((a,x)=>x[0]>a[0]||(x[0]===a[0]&&x[1]>a[1])?x:a);return e.n+' ('+setText(e,b)+')'}).filter(Boolean);
}
function saveLog(){
 if(Object.keys(S.vol).length){const v=vols();v.unshift({d:ds(new Date()),v:cleanVol(S.vol)});store.set('vol',v.slice(0,200))}
 if(phase==='lv')return;
 for(const e of S.L){const r=(S.log||{})[e.id];if(!r||!r.length)continue;
  const top=range(e.r)[1],kg=Math.max(...r.map(x=>x[0])),up=!S.short&&r.length>=e.sets&&r.every(x=>x[1]>=top&&x[0]===kg)&&(e.nl||kg>0),L=logOf(e.id);
  L.unshift({d:ds(new Date()),kg,sets:r,up});store.set('log:'+e.id,L.slice(0,20))}
}

/* etapas da sessão, com a contagem inicial quando houver */
const segOf=(k,prep)=>{const seg=SEQ[k].seg();return prep>0?[{l:'Prepare-se',s:prep,k:'prep',a:seg[0].a,g:'Prepare-se'}].concat(seg):seg};
/* identifica a etapa em que a sessão parou, para nunca retomar em outra se a sequência mudar */
const stepId=c=>(c.x||c.a)+'|'+c.l;
/* ---------- treino em andamento: sobrevive a recarregar a página (ex.: voltar do YouTube) ---------- */
function keep(){
 if(!S.kind)return;const o={kind:S.kind,k:S.k,i:S.i,t0:S.t0,phase,at:Date.now()};
 if(S.kind==='w')Object.assign(o,{p:S.p,skip:S.skip,set:S.set,mode:S.mode,end:S.end,dur:S.dur,done:S.done,log:S.log,rep:S.rep,short:S.short,vol:S.vol,wi:S.wi});
 else Object.assign(o,{step:stepId(S.seg[S.i]),left:S.left,start:S.start,prep:S.seg[0].k==='prep'&&S.seg[0].l==='Prepare-se'?S.seg[0].s:0});
 store.set('sess',o);
}
const drop=()=>store.set('sess',null);
function saved(){
 const o=store.get('sess',null),now=Date.now();if(!isO(o)||!(Math.abs(now-num(o.at,0,1e15,0))<3*HOUR))return null;
 const c={kind:o.kind,k:o.k,at:o.at,t0:num(o.t0,now-24*HOUR,now,now),phase:own(PH,o.phase)?o.phase:null};
 if(o.kind==='w'&&own(W,o.k)&&['warm','rest','go'].includes(o.mode)){
  const log={};if(isO(o.log))Object.keys(o.log).filter(i=>own(EX,i)).forEach(i=>{const s=cleanSets(o.log[i]);if(s.length)log[i]=s});
  return Object.assign(c,{mode:o.mode,p:int(o.p,-1,200,-1),skip:Array.isArray(o.skip)?o.skip.filter(i=>Number.isInteger(i)&&i>=0&&i<50):[],set:int(o.set,0,20,0),
   end:num(o.end,0,now+HOUR,0),dur:num(o.dur,1,3600,60),done:int(o.done,0,200,0),short:o.short===true,vol:cleanVol(o.vol),log,rep:int(o.rep,0,99,0),wi:[0,1,2,3,4,5].includes(o.wi)?o.wi:0})}
 if(o.kind==='q'&&own(SEQ,o.k)){
  const prep=[5,10,15].includes(o.prep)?o.prep:0,i=int(o.i,0,200,0),ph=phase;if(c.phase)phase=c.phase;const seg=segOf(o.k,prep);phase=ph;
  if(i>=seg.length)return null;
  /* sessão da versão anterior, sem a etapa: a mobilidade e o alongamento (também o do fim de Corda e shadow) mudaram */
  if(o.step===undefined){if(o.k==='mob'||o.k==='along'||(o.k==='sab'&&i>=seg.length-stretchSeg().length))return null}
  else if(o.step!==stepId(seg[i]))return null;
  return Object.assign(c,{seg,i,left:num(o.left,0,seg[i].s,0),start:num(o.start,now-24*HOUR,now,now)})}
 return null;
}
function restore(){
 const o=saved();if(!o)return false;if(o.phase)phase=o.phase;
 if(o.kind==='w'){S=Object.assign({},o,{w:W[o.k],L:exList(o.k,o.short),WL:warmList(o.k),g0:Date.now()});S.T=steps(S.L);
  /* o treino pode ter mudado desde que a sessão foi salva */
  if(S.mode==='go'?S.p<0||S.p>=S.T.length:nextP()>=S.T.length||(S.mode==='rest'&&S.p<0)){S={};drop();setPhase();return false}
  awake();view='w';drawW();runW()}
 else{S={kind:'q',k:o.k,q:SEQ[o.k],seg:o.seg,i:o.i,run:false,left:o.left,t0:Date.now(),start:o.start,total:o.seg.reduce((a,b)=>a+b.s,0),nextCombo:o.left,combo:''};awake();view='q';drawQ()}
 return true;
}
addEventListener('pagehide',()=>{if(S.kind)keep()});

/* som e voz */
let ac=null;
function tone(f,ms,vol=.22,type='square',delay=0){if(!CFG.snd)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+ms/1000);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+ms/1000+.02)}catch(e){}}
const bell=()=>{tone(1320,500,.25,'triangle');tone(990,700,.2,'triangle',.12)};
const tick=()=>tone(700,110,.18);
const clap=()=>{tone(1800,60,.2);tone(1800,60,.2,'square',.18)};
function say(t){if(!CFG.voz||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/(\d)–(\d)/g,'$1 a $2'));u.lang='pt-BR';u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}
let lock=null;
async function awake(){try{if('wakeLock' in navigator&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&(view==='w'||view==='q'))awake();if(document.visibilityState==='visible'&&view==='home')home();if(document.visibilityState==='hidden'&&S.kind)keep()});
function stop(){clearInterval(timer);timer=null}

let guard=0;
addEventListener('click',e=>{if(Date.now()<guard){e.stopPropagation();e.preventDefault()}},true);
function render(html,focus,bk){stop();app.innerHTML=html;guard=(view==='w'||view==='q')?Date.now()+600:0;back=bk||null;initFigs(app);const f=focus&&$(focus);const b=f||app.querySelector('button');if(b)b.focus()}
const hist=()=>{const v=store.get('hist',null),t=x=>typeof x==='string'?x.slice(0,60):'';return Array.isArray(v)?v.filter(x=>isO(x)&&isD(x.d)).slice(0,200).map(x=>({d:x.d,n:t(x.n),m:int(x.m,0,999,0),s:int(x.s,0,999,0),p:t(x.p)})):[]};

/* ---------- início ---------- */
function home(fo){
 view='home';if(typeof fo!=='string')fo=null;setPhase();S={};
 const d=new Date(),k=planKey(d),wk=wkInfo(),ses=saved(),left=CFG.kick0?diff(plus(d,0),pd(CFG.kick0)):0,wn=weekNo(d);
 const meta=k==='rest'?{n:'Descanso',s:'Dia livre. Se quiser, faça a sessão de flexibilidade.',a:'breath'}:k==='kick'?{n:'Kickboxing',s:'Dia de aula. Antes, faça '+qmin('mob')+' de mobilidade.',a:'shadow'}:W[k]?{n:W[k].n,s:W[k].s,a:W[k].x[0][0]}:{n:SEQ[k].n,s:SEQ[k].s(),a:SEQ[k].seg()[0].a};
 const when=(CFG.ph==='auto'?(wn<1?'Programa começa em '+br(CFG.start):'Semana '+wn)+' · ':'')+PH[phase].n+', '+PH[phase].d.toLowerCase();
 const H=hist(),did=H.some(x=>x.d===ds(d)&&baseN(x.n)===meta.n),ms=ses?null:missed(d),gap=H.length?diff(pd(H[0].d),plus(d,0)):0,first=ms&&(k==='rest'||did);
 if(gap>=7&&k!=='rest')meta.s='Último treino há '+gap+' dias. Um já basta para retomar, e a versão curta também vale.';
 const go=k==='rest'?'flex':k==='kick'?'mob':k,force=Object.entries(W).filter(([i])=>(i[0]==='t')===kickOn(d));
 render(`<header><h1>Treino na TV</h1><div class="row"><span class="lab">${when}</span><button class="chip" id="hist">Progresso</button><button class="chip" id="cfg">Ajustes</button></div></header>
 <section class="hero"><div><span class="eyebrow">Hoje, ${DAYS[d.getDay()]}${did?' · feito ✓':''}</span><h2>${meta.n}</h2><p class="sub">${meta.s}</p>
  <div class="row">${ses?`<button class="pri" id="res">Continuar ${(ses.kind==='w'?W[ses.k]:SEQ[ses.k]).n}</button>`:''}${ms?`<button${first?' class="pri"':''} id="ms">Fazer ${W[ms.k].n}, de ${ms.day}</button>`:''}<button${ses||first?'':' class="pri"'} id="go">${k==='rest'?'Fazer flexibilidade':k==='kick'?'Fazer mobilidade':did?'Repetir':'Começar'}</button>${k==='kick'&&!hist().some(x=>x.d===ds(d)&&x.n==='Kickboxing')?'<button id="aula">Marcar aula feita</button>':''}<button id="lib">Exercícios</button></div>
  <div class="week" aria-label="Esta semana">${wk.days.map(x=>`<div class="${x.ok?'ok':''}${x.t?' today':''}${x.r?' rest':''}">${x.l}</div>`).join('')}</div>
  <p class="lab" style="margin:.5em 0 0">${wk.n} de 5 dias feitos nesta semana${left>0?' · kickboxing em '+left+(left===1?' dia':' dias'):''}</p></div>
  <div>${figSVG(EX[meta.a].a,'live')}</div></section>
 <section class="shelves">
  <div class="shelf"><h3>Força</h3><div>${force.map(([i,w])=>`<button class="tile" data-w="${i}" id="w-${i}"><b>${w.n}</b><span>${w.s}</span></button>`).join('')}</div></div>
  <div class="shelf"><h3>Condicionamento</h3><div><button class="tile" data-q="corda" id="q-corda"><b>Corda</b><span>${SEQ.corda.s()}</span></button>
  <button class="tile" data-q="sab" id="q-sab"><b>Corda e shadow</b><span>${SEQ.sab.s()}</span></button></div></div>
  <div class="shelf"><h3>Recuperação</h3><div><button class="tile" data-q="mob" id="q-mob"><b>Mobilidade</b><span>${qmin('mob')}</span></button>
  <button class="tile" data-q="along" id="q-along"><b>Alongamento</b><span>${qmin('along')}</span></button>
  <button class="tile" data-q="flex" id="q-flex"><b>Flexibilidade</b><span>${qmin('flex')}</span></button></div></div></section>`,fo||(ses?'#res':first?'#ms':'#go'));
 if($('#ms'))$('#ms').onclick=()=>overview(ms.k);
 app.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>overview(b.dataset.w));
 app.querySelectorAll('.tile[data-q]').forEach(b=>b.onclick=()=>overviewQ(b.dataset.q));
 $('#go').onclick=()=>W[go]?overview(go):overviewQ(go);
 if($('#res'))$('#res').onclick=()=>{if(!restore())home()};
 if($('#aula'))$('#aula').onclick=()=>{saveHist('Kickboxing',60,1);home()};
 $('#lib').onclick=()=>library();$('#hist').onclick=()=>progress();$('#cfg').onclick=settings;
 if(fo&&$(fo))$(fo).scrollIntoView({block:'nearest'});
}
/* treino de força desta semana que ficou sem fazer */
const baseN=n=>n.split(' · ')[0];
function missed(d){
 const m=monday(d),wk=hist().filter(x=>x.d>=ds(m)).map(x=>baseN(x.n));
 for(let i=0;i<5;i++){const t=plus(m,i),k=planKey(t);if(ds(t)>=ds(d))break;if(ds(t)>=CFG.start&&W[k]&&!wk.includes(W[k].n))return{k,day:DAYS[t.getDay()]}}
 return null;
}
function wkInfo(){
 const set=new Set(hist().map(x=>x.d)),now=new Date(),m=monday(now),days=[];
 for(let i=0;i<7;i++){const d=plus(m,i),s=ds(d);days.push({l:DAYS[d.getDay()].slice(0,3),ok:set.has(s),t:s===ds(now),r:planKey(d)==='rest'})}
 return{days,n:Math.min(5,days.filter(x=>x.ok).length)};
}

/* ---------- visão geral ---------- */
/* volume: 2 séries na primeira semana de volta, 3 depois, e 1 extra no começo do treino na fase 3 */
/* versão curta: só os 4 primeiros exercícios (os maiores), 2 séries cada */
function exList(k,short){
 if(short)return exList(k).slice(0,4).map((e,i,a)=>Object.assign({},e,{sets:Math.min(e.sets,2),pair:a.filter(x=>x.pair===e.pair).length>1?e.pair:undefined}));
 const x=W[k].x,p0=x[0][4],first=i=>i===0||(p0&&x[i][4]===p0);
 return x.map(([id,r,rest,sets,pair],i)=>{const n=sets||3;return{id,...EX[id],r,rest,pair,sets:phase==='lv'||(phase==='f1'&&cycle()<=1)?Math.min(n,2):phase==='f3'&&first(i)?Math.max(n,Math.min(4,n+1)):n}});
}
/* ordem real das séries: intercala os pares e calcula o descanso depois de cada uma */
function steps(L){
 const B=[],T=[];L.forEach((e,i)=>{const p=L[i-1];if(e.pair&&p&&p.pair===e.pair)B[B.length-1].push(i);else B.push([i])});
 B.forEach((b,bi)=>{const n=Math.max(...b.map(i=>L[i].sets));for(let s=0;s<n;s++)for(const i of b)if(s<L[i].sets)T.push({i,s,b:bi,all:b})});
 T.forEach((t,j)=>{const n=T[j+1];t.rest=!n?0:n.b===t.b?(n.s===t.s?20:L[t.i].rest):L[t.i].rest+(n.all.some(i=>SIDES[L[i].eq])?60:0)});
 return T;
}
const workS=e=>/ por /.test(e.r)?80:45;
function overview(k,fi,sh){
 view='ov';const w=W[k],L=exList(k,sh),sets=L.reduce((a,b)=>a+b.sets,0),est=Math.round((360+steps(L).reduce((a,t)=>a+workS(L[t.i])+t.rest,0))/60),kit=[...new Set(L.map(x=>EQN[x.eq]).filter(Boolean))].filter((x,i,a)=>x!=='1 halter'||!a.includes('2 halteres'));if(L.some(x=>x.ch))kit.push('cadeira');
 render(`<header><h1>${w.n} · ${sh?'versão curta':w.s}</h1><span class="lab">${PH[phase].n} · cerca de ${est} min + ${qmin('along')} de alongamento · ${sets} séries</span></header>
 <div class="two"><div class="stagebox" id="pv">${figSVG(L[0].a,'live')}<p class="reps" id="pvn" style="text-align:center;margin:.3em 0 0">${L[0].n}</p></div>
 <div class="card"><ul class="list${L.length>7?" many":""}">${L.map((x,i)=>`<li><button data-i="${i}"><span>${x.pair?`<em class="par">${x.pair.toUpperCase()}${L[i-1]&&L[i-1].pair===x.pair?2:1}</em>`:''}${x.n}</span><span class="lab">${x.sets} × ${x.r}</span></button></li>`).join('')}</ul>
 <p class="lab" style="margin:.4em 0 0">${PH[phase].rir}. Aquecimento guiado de 6 minutos no início.${L.some(x=>x.pair)?' Letras iguais (A1 e A2) são feitas em sequência.':''}</p>
 <p class="lab" style="margin:0">Separe: ${kit.join(', ')} e a manta.</p>
 <div class="row" style="margin-top:auto"><button class="pri" id="start">Começar treino</button><button id="sh">${sh?'Versão completa':'Versão curta'}</button><button id="bk">Voltar</button></div></div></div>`,typeof fi==='string'?fi:fi!=null?`[data-i="${fi}"]`:'#start',()=>home('#w-'+k));
 const prev=i=>{$('#pv').innerHTML=figSVG(L[i].a,'live')+`<p class="reps" style="text-align:center;margin:.3em 0 0">${L[i].n}</p><p class="lab" style="text-align:center;margin:.2em 0 0">${advice(L[i])}</p>`;initFigs($('#pv'))};
 app.querySelectorAll('[data-i]').forEach(b=>{b.onfocus=()=>prev(+b.dataset.i);b.onclick=()=>detail(L[+b.dataset.i].id,()=>overview(k,+b.dataset.i,sh))});
 $('#sh').onclick=()=>overview(k,'#sh',!sh);$('#start').onclick=()=>startW(k,sh);$('#bk').onclick=()=>home('#w-'+k);
}
function overviewQ(k,fi){
 view='ov';const q=SEQ[k],seg=q.seg(),tot=seg.reduce((a,b)=>a+b.s,0);
 const groups=[];seg.forEach(x=>{if(x.k==='rest'||x.k==='prep')return;const g=groups.find(y=>y.l===x.g);if(g){g.n++;g.s+=x.s}else groups.push({l:x.g,n:1,s:x.s,a:x.a})});
 render(`<header><h1>${q.n}</h1><span class="lab">${PH[phase].n} · ${mmss(tot)} no total</span></header>
 <div class="two"><div class="stagebox" id="pv">${figSVG(seg[0].a,'live')}</div>
 <div class="card"><ul class="list${groups.length>7?" many":""}">${groups.map((g,i)=>`<li><button data-i="${i}"><span>${g.l}</span><span class="lab">${g.n>1?g.n+' × ':''}${mmss(g.s/g.n)}</span></button></li>`).join('')}</ul>
 <p class="lab" style="margin:.4em 0 0">${q.tip}</p>
 <div class="row" style="margin-top:auto"><button class="pri" id="start">Começar</button><button id="bk">Voltar</button></div></div></div>`,fi!=null?`[data-i="${fi}"]`:'#start',()=>home('#q-'+k));
 app.querySelectorAll('[data-i]').forEach(b=>{b.onfocus=()=>{$('#pv').innerHTML=figSVG(groups[+b.dataset.i].a,'live');initFigs($('#pv'))};b.onclick=()=>{const a=groups[+b.dataset.i].a;if(EX[a])detail(a,()=>overviewQ(k,+b.dataset.i))}});
 $('#start').onclick=()=>startQ(k);$('#bk').onclick=()=>home('#q-'+k);
}

/* ---------- biblioteca ---------- */
function library(fx){
 view='lib';const ids=Object.keys(EX);
 render(`<header><h1>Exercícios</h1><span class="lab">Escolha um para ver como fazer</span></header>
 ${[['f','Força'],['c','Condicionamento'],['m','Mobilidade e alongamento']].map(([c,t])=>`<h3 class="section-h">${t}</h3><div class="libgrid">${ids.filter(i=>EX[i].k===c).map(i=>`<button data-x="${i}" id="x-${i}">${figSVG(EX[i].a)}<span>${EX[i].n}</span></button>`).join('')}</div>`).join('')}
 <div class="row"><button id="bk">Voltar</button></div>`,fx?'#x-'+fx:'#x-goblet',()=>home('#lib'));
 app.querySelectorAll('[data-x]').forEach(b=>{const f=()=>FIGS.forEach(g=>{g.live=g.svg.parentNode===b;if(g.live)g.t0=performance.now()});b.onfocus=f;b.onmouseenter=f;b.onclick=()=>detail(b.dataset.x,()=>library(b.dataset.x))});
 $('#bk').onclick=()=>home('#lib');
 if(fx){const b=$('#x-'+fx);if(b){b.scrollIntoView({block:'center'});b.onfocus()}}
}
function detail(id,ret){
 view='det';const x=EX[id],yt='https://www.youtube.com/results?search_query='+encodeURIComponent(x.n+' execução correta');
 render(`<header><h1>${x.n}</h1><div><span class="lab" style="margin-right:.4em">${x.k==='m'?'Onde sentir':'Músculos'}</span>${x.m.map(m=>`<span class="tag">${m}</span>`).join('')}</div></header>
 <div class="two"><div class="stagebox"><div id="dv">${figSVG(x.a,'live')}</div><p class="lab" style="text-align:center;margin:.3em 0 0">${x.k==='m'?'Tempo':'Ritmo'}: ${x.tp}${x.eq?' · '+EQN[x.eq]:''}</p></div>
 <div class="card"><h3>Como fazer</h3><ol class="ol">${x.c.map(c=>`<li>${c}</li>`).join('')}</ol>
 <h3>Erros comuns</h3><ul class="ul err">${x.e.map(c=>`<li>${c}</li>`).join('')}</ul>
 <p style="margin:.2em 0"><b>Respiração:</b> ${x.r}</p>${x.mv?'<p class="lab" style="margin:.2em 0">Mova sem parar e sem forçar. Sentiu dor aguda, formigamento ou estalo doloroso? Pare.</p>':x.k==='m'?'<p class="lab" style="margin:.2em 0">Alongue até sentir tensão moderada, nunca dor. Sentiu dor aguda, formigamento ou estalo doloroso? Pare.</p>':''}
 <div class="row" style="margin-top:auto"><button id="bk" class="pri">Voltar</button>${ANIM[x.a]?'<button id="ang">Outro ângulo</button>':''}<a class="btn" id="yt" href="${yt}" target="_blank" rel="noopener">Ver vídeos no YouTube</a></div></div></div>`,'#bk',ret);
 $('#bk').onclick=ret;
 /* de frente para a parede, o outro ângulo é por trás: a parede não fica entre a pessoa e a tela */
 const A=ANIM[x.a],Y=[null,A&&(A.pr.door!=null?-50:A.y>45?12:78)];let yi=0;if($('#ang'))$('#ang').onclick=()=>{yi=1-yi;$('#dv').innerHTML=figSVG(x.a,'live',0,Y[yi]);initFigs($('#dv'))};
 $('#yt').addEventListener('click',()=>{if(S.kind)keep();else store.set('yt',{id,at:Date.now()})});
}

/* ---------- sequências de intervalo ---------- */
/* corda por semana do ciclo: [blocos, segundos, descanso, final rápido] */
const ROPE=[[6,60,60],[8,60,60],[8,60,45],[4,60,60],[6,90,60],[5,120,60],[6,120,60],[4,90,60],[4,180,60],[5,180,60],[4,180,60,30],[3,120,60]];
const ropeW=()=>ROPE[cycle()-1];
const REST=s=>({l:'Descanso',s,k:'rest',a:'breath',g:'Descanso'});
function ropeSeg(n){
 const[,s,rs,fast]=ropeW(),a=[];
 for(let i=1;i<=n;i++){a.push({l:'Corda · bloco '+i+' de '+n,t:'Bloco '+i+' de '+n,s:s-(fast||0),k:'work',a:'rope',g:'Corda'});if(fast)a.push({l:'Ritmo rápido!',s:fast,k:'fast',a:'rope',g:'Corda'});if(i<n)a.push(REST(rs))}
 return a;
}
const rope=()=>ropeSeg(ropeW()[0]);
function sab(){
 const[sh,sec]={f1:[4,120],f2:[4,180],f3:[5,180],lv:[3,120]}[phase],a=[...ONE('rope',60),...ONE('shoulders',45),...SIDE('legswing',30),...ONE('hips',45),...ONE('cossack',60)];
 for(let i=1;i<=sh;i++){a.push(REST(i===1?30:60));a.push({l:'Shadow boxing · round '+i+' de '+sh,t:'Round '+i+' de '+sh,s:sec,k:'work',a:'shadow',g:'Shadow boxing',combo:1})}
 a.push(REST(60),...ropeSeg(Math.ceil(ropeW()[0]/2)),...stretchSeg());
 return a;
}
const ONE=(id,s)=>[{l:EX[id].n,s,k:'easy',a:EX[id].a,g:EX[id].n,x:id}];
const SIDE=(id,s)=>[{l:EX[id].n+' · lado direito',t:'Lado direito',s,k:'easy',a:EX[id].a,g:EX[id].n,x:id},{l:'Troque de lado',s:5,k:'prep',a:EX[id].a,g:EX[id].n,x:id,flip:1},{l:EX[id].n+' · lado esquerdo',t:'Lado esquerdo',s,k:'easy',a:EX[id].a,g:EX[id].n,x:id,flip:1}];
/* mobilidade: dinâmica e do chão para em pé, serve de preparo para a aula. Alongamento: poucas posições com tempo de verdade.
   Flexibilidade: sessão mais longa, para os dias livres. */
const mobSeg=()=>[...SIDE('thread',45),...SIDE('hipcirc',45),...ONE('downdog',60),...ONE('hugs',60),...ONE('turns',60),...SIDE('kneewall',40),...ONE('revlunge',70),...SIDE('hipopen',45)];
function stretchSeg(){return[...ONE('walllat',60),...SIDE('quadst',40),...ONE('child',45),...SIDE('openbook',55),...SIDE('legup',60)]}
const flexSeg=()=>[...ONE('catcow',60),...SIDE('hams',120),...SIDE('hipflex',90),...ONE('adduct',180),...SIDE('fig4',60),...SIDE('calfw',60),...ONE('pec',60)];
const qmin=k=>Math.round(SEQ[k].seg().reduce((a,b)=>a+b.s,0)/60)+' min';
const SEQ={
 corda:{n:'Corda',s:()=>{const[n,s]=ropeW();return n+' blocos de '+(s%60?mmss(s):s/60)+' min'},seg:rope,tip:'Pule de tênis em cima da manta, saltos baixos. Tropeçou? Recomece na hora. Dor na canela? Pare e troque por shadow boxing.',end:'Corda feita.'},
 sab:{n:'Corda e shadow',s:()=>qmin('sab')+' com alongamento',seg:sab,tip:'Aquece, faz os rounds de shadow boxing com combos falados, depois corda em blocos. Termina com o alongamento guiado.',end:'Condicionamento feito.'},
 mob:{n:'Mobilidade',s:()=>qmin('mob'),seg:mobSeg,tip:'Corpo todo em movimento, sem segurar parado e sem dor. Serve também de preparo para a aula. O app avisa a hora de trocar de lado.',end:'Mobilidade feita.'},
 along:{n:'Alongamento',s:()=>qmin('along'),seg:stretchSeg,tip:'Costas, ombros, peito e pernas, de pé e depois no chão. Tensão moderada, nunca dor. Serve para ganhar flexibilidade; não evita dor muscular.',end:'Alongamento feito.'},
 flex:{n:'Flexibilidade',s:()=>qmin('flex'),seg:flexSeg,tip:'Sessão mais longa para o fim de semana ou outro dia livre. Evite logo antes do treino ou da aula.',end:'Flexibilidade feita.'}
};

/* ---------- player de força ---------- */
/* etapa do aquecimento: nunca volta à anterior, mesmo que +30 s aumente o tempo restante */
const warmI=()=>Math.max(S.wi||0,Math.min(5,5-Math.floor(Math.max(0,S.end-Date.now()-1)/60000)));
const warmN=i=>S.WL[i][1]||EX[S.WL[i][0]].n;
function startW(k,short){
 tone(660,60,.05);awake();
 S={kind:'w',k,short:!!short,vol:{},w:W[k],L:exList(k,short),WL:warmList(k),p:-1,skip:[],i:-1,set:0,mode:'warm',end:Date.now()+360000,dur:360,t0:Date.now(),done:0,log:{},rep:0};S.T=steps(S.L);
 view='w';drawW();runW();say('Aquecimento de seis minutos. '+warmN(0));
}
function drawW(){
 const warm=S.mode==='warm',rest=S.mode==='rest'||warm,wi=warmI(),nt=S.T[nextP()],t=rest?nt:S.T[S.p],e=S.L[t.i];
 const show=warm?Object.assign({},EX[S.WL[wi][0]],{id:S.WL[wi][0],n:warmN(wi),tip:S.WL[wi][2]}):e;
 S.wi=wi;keep();
 const nb=rest&&(warm||t.b!==S.T[S.p].b),mt=nb?t.all.map(i=>S.L[i]).filter(x=>SIDES[x.eq]&&!S.skip.includes(S.L.indexOf(x))):[];
 const mate=t.all.filter(i=>i!==t.i&&!S.skip.includes(i)).map(i=>S.L[i])[0],quick=S.mode==='rest'&&S.dur<=20;
 const prog=warm?0:(S.p+(rest?1:0))/S.T.length*100;
 const R=2*Math.PI*45;
 const state=rest?`<div class="state ${S.mode==='warm'?'warm':'rest'}" id="st"><span class="reps">${warm?'Aquecimento '+(wi+1)+' de 6':quick?'Troca rápida':'Descanso'}</span>
   <div class="ring"><svg viewBox="0 0 100 100"><circle class="tk" cx="50" cy="50" r="45" fill="none" stroke-width="6"/><circle class="pg" id="pg" cx="50" cy="50" r="45" fill="none" stroke-width="6" stroke-dasharray="${R}" stroke-dashoffset="0"/></svg><div><span class="num" id="cd">0:00</span></div></div>
   <span class="reps" style="font-size:1.1em">${warm&&wi<5?'Depois: '+warmN(wi+1):'Próximo: '+e.n+' · série '+(t.s+1)+' de '+e.sets}</span>${S.np&&!warm?`<p class="pr">Recorde: ${prText(S.L[S.T[S.p].i],S.log)}</p>`:''}${mt.length&&(!warm||wi>3)?`<p class="last">Monte agora: ${mt.map(x=>mount(x.eq,loadOf(x))).join(' / ')}</p>`:''}</div>`
  :`<div class="state work go" id="st"><span class="reps">Série ${t.s+1} de ${e.sets}</span>${mate?`<span class="kit">Combinada com ${mate.n.toLowerCase()}</span>`:''}<span class="num big">${e.r.split(' ')[0]}</span><span class="reps" style="font-size:1.1em">${({s:'segundos','s por lado':'segundos por lado'})[e.r.split(' ').slice(1).join(' ')]||e.r.split(' ').slice(1).join(' ')||'repetições'}</span>${hold(e)?'<span class="hold">Cronômetro <span id="hd">0:00</span></span>':''}
   <div class="dots">${Array.from({length:e.sets},(_,j)=>`<i class="${j<t.s?'d':''}"></i>`).join('')}</div>
   ${e.nl?'':`<div class="load"><span>Carga</span><button id="lm" aria-label="Menos carga">−</button><span class="num" id="ld">${kgf(loadOf(e))}</span><span>${e.eq==='d2'?'kg cada':'kg'}</span><button id="lp" aria-label="Mais carga">+</button></div><p class="kit" id="mt">${mount(e.eq,loadOf(e))}</p>`}
   ${hold(e)?'':`<div class="load"><span>Fiz</span><button id="rm" aria-label="Menos repetições">−</button><span class="num" id="rn">${S.rep}</span><span>reps</span><button id="rp" aria-label="Mais repetições">+</button></div>`}
   ${advice(e)?`<p class="last">${advice(e)}</p>`:''}</div>`;
 render(`<header><h1>${S.w.n} <span class="lab" style="font-size:.5em">${PH[phase].n}</span></h1><span class="reps" id="el">0:00</span></header>
 <div class="bar"><i style="width:${prog.toFixed(1)}%"></i></div>
 <div class="play"><div class="stagebox">${figSVG(show.a,'live')}<h2 class="ex" style="text-align:center">${show.n}</h2>
  <p class="lab" style="text-align:center;margin:.2em 0 0">${show.tip||show.c[2]}</p>${show.tip?'':`<p style="text-align:center;margin:.2em 0 0;color:var(--fast)">Evite: ${show.e[0].toLowerCase()}</p>`}</div>
  ${state}</div>
 <div class="row ctl"><button id="bk">Sair</button>${rest?`<button id="skip" class="pri">${S.mode==='warm'?'Começar treino':'Pular descanso'}</button><button id="add">+30 s</button>${warm?'':'<button id="un">Corrigir série</button>'}`:`<button id="ok" class="pri">Série feita</button><button id="nxe">Pular exercício</button>`}<button id="how">Como fazer</button></div>`,rest?'#skip':'#ok',()=>confirmExit());
 $('#bk').onclick=confirmExit;$('#how').onclick=()=>{const cur=S;stop();detail(show.id,()=>{S=cur;view='w';drawW();runW()})};
 if(rest){$('#skip').onclick=nextFromRest;if($('#un'))$('#un').onclick=undoSet;$('#add').onclick=()=>{S.end+=30000;S.dur+=30;keep()}}
 else{$('#ok').onclick=doneSet;$('#nxe').onclick=()=>{S.skip.push(t.i);advance()};
  if($('#rm')){const cr=d=>{S.rep=Math.max(0,Math.min(99,S.rep+d));$('#rn').textContent=S.rep;keep()};$('#rm').onclick=()=>cr(-1);$('#rp').onclick=()=>cr(1)}
  const ch=d=>{const v=stepLoad(e.eq,loadOf(e),d);store.set('carga:'+e.id,v);$('#ld').textContent=kgf(v);$('#mt').textContent=mount(e.eq,v)};if($('#lm')){$('#lm').onclick=()=>ch(-1);$('#lp').onclick=()=>ch(1)}}
}
/* próxima série que não foi pulada */
function nextP(){let j=S.p+1;while(j<S.T.length&&S.skip.includes(S.T[j].i))j++;return j}
const hold=e=>{const m=/^(\d+)(?:–(\d+))? s( por lado)?$/.exec(e.r);return m?[+m[1],+(m[2]||m[1]),!!m[3]]:null};
/* drawW desliga este cronômetro (render chama stop). Quem redesenha a tela precisa chamar runW() em seguida;
   se for de dentro de f, chame por último e saia com return, para o ciclo antigo não agir na tela nova. */
function runW(){
 stop();let last=-1;
 const f=()=>{
  const el=$('#el');if(el)el.textContent=mmss((Date.now()-S.t0)/1000);
  if(S.mode==='go'){const e=S.L[S.T[S.p].i],h=e&&hold(e),hd=$('#hd');if(h&&hd){const t=Math.floor((Date.now()-S.g0)/1000);hd.textContent=(h[2]?(S.sd?'2º lado ':'1º lado '):'')+mmss(t);if(t!==S.hl){S.hl=t;if(t===h[0])tick();if(t>=h[1]&&!S.tm){bell();if(h[2]&&!S.sd){S.sd=1;S.hl=-1;S.g0=Date.now()+5000;say('Troque de lado')}else{S.tm=1;say('Tempo')}}}}return}
  if(S.mode!=='rest'&&S.mode!=='warm')return;
  if(S.mode==='warm'&&S.end>Date.now()&&warmI()!==S.wi){const fo=document.activeElement&&document.activeElement.id;bell();drawW();say(warmN(S.wi));if(fo&&$('#'+fo))$('#'+fo).focus();runW();return}
  const r=(S.end-Date.now())/1000,c=$('#cd'),pg=$('#pg');
  if(c)c.textContent=mmss(r);if(pg)pg.style.strokeDashoffset=(2*Math.PI*45*(1-Math.max(0,r)/S.dur)).toFixed(1);
  const s=Math.ceil(r);if(s!==last){if(s<=3&&s>0)tick();if(s===10&&S.mode==='rest')say('Dez segundos');last=s}
  if(r<=0){bell();nextFromRest()}
 };
 /* o intervalo vem antes de f(): se f já trocar de tela, é ele que o stop() desliga */
 timer=setInterval(f,250);f();
}
function doneSet(){
 const t=S.T[S.p],e=S.L[t.i];if(!hold(e)){const kg=e.nl?0:loadOf(e),l=S.log[e.id]=S.log[e.id]||[];S.np=phase!=='lv'&&isPR(e.id,kg,S.rep,l);l.push([kg,S.rep])}else S.np=false;
 S.vol[e.id]=(S.vol[e.id]||0)+1;S.done++;tone(520,80,.08);
 const j=nextP();if(j>=S.T.length){finishW();return}
 const n=S.T[j],nb=n.b!==t.b,lone=n.i===t.i&&n.b===t.b;
 S.mode='rest';S.dur=lone||nb&&t.rest<=20?Math.max(e.rest,t.rest):t.rest;S.end=Date.now()+S.dur*1000;drawW();runW();
 const nx=S.L[n.i];say((S.np?'Recorde! ':'')+(S.dur<=20?'Agora, '+nx.n:nb?'Descanso. Próximo exercício: '+nx.n:'Descanso'));
}
/* volta para a última série marcada, com os valores que estavam nela */
function undoSet(){
 const e=S.L[S.T[S.p].i],l=S.log[e.id];stop();
 if(!hold(e)&&l&&l.length){const x=l.pop();S.rep=x[1];if(!l.length)delete S.log[e.id]}
 if(S.vol[e.id])S.vol[e.id]--;
 S.done=Math.max(0,S.done-1);S.np=false;S.mode='go';S.sd=0;S.tm=0;S.hl=-1;S.g0=Date.now();drawW();runW();say('Corrija a série');
}
function nextFromRest(){advance()}
function advance(){
 stop();const j=nextP();if(j>=S.T.length){finishW();return}
 const t=S.T[j],e=S.L[t.i],now=S.log[e.id],l=logOf(e.id)[0];
 S.p=j;S.rep=now&&now.length?now[now.length-1][1]:l&&!l.up?l.sets[0][1]:range(e.r)[0];
 S.mode='go';S.sd=0;S.tm=0;S.hl=-1;S.g0=Date.now();drawW();runW();
 say(t.s===0?e.n+'. '+e.sets+' séries de '+e.r:e.pair?e.n:'Série '+(t.s+1));
}
function confirmExit(){
 stop();const cur=S,sv=S.kind==='w'&&S.done>0;keep();
 render(`<div class="card" style="margin:auto;max-width:760px;text-align:center"><h2 style="font-size:2.4em">Sair do treino?</h2><p class="lab">${sv?'Você já fez '+S.done+(S.done===1?' série.':' séries.'):'Esta sessão não vai entrar no histórico.'}</p>
 <div class="row ctl"><button id="no" class="pri">Continuar treinando</button>${sv?'<button id="sv">Salvar e sair</button>':''}<button id="yes">${sv?'Sair sem salvar':'Sair'}</button></div></div>`,'#no',()=>resume(cur));
 $('#no').onclick=()=>resume(cur);$('#yes').onclick=()=>{drop();home()};
 if($('#sv'))$('#sv').onclick=()=>{S=cur;saveLog();saveHist(histName(),Math.max(1,Math.round((Date.now()-S.t0)/60000)),S.done);drop();home()};
}
function resume(cur){S=cur;if(S.kind==='w'){view='w';drawW();runW()}else{view='q';S.t0=Date.now();drawQ();if(S.run)runQ()}}
const histName=()=>S.w.n+(S.short?' · curto':'');
function finishW(){
 const min=Math.round((Date.now()-S.t0)/60000),L=S.L,ok=S.done>0,rec=records();
 if(ok){saveLog();saveHist(histName(),min,S.done)}
 const log=S.log,nk=S.w.n;S={};drop();
 summary(nk+' concluído',[[min+' min','duração'],[Object.keys(log).reduce((a,k)=>a+log[k].length,0),'séries registradas'],[L.length,'exercícios']],
  (rec.length?`<p class="pr">${rec.length===1?'Recorde':rec.length+' recordes'}: ${rec.slice(0,3).join(' · ')}${rec.length>3?' e mais '+(rec.length-3):''}</p>`:'')+`<table><thead><tr><th>Exercício</th><th>Carga</th><th>Repetições</th></tr></thead><tbody>${L.filter(x=>log[x.id]).map(x=>`<tr><td>${x.n}</td><td>${x.nl?'–':kgf(Math.max(...log[x.id].map(y=>y[0])))+' kg'}</td><td>${log[x.id].map(y=>y[1]).join(', ')}</td></tr>`).join('')}</tbody></table>`,
  ok?'Feche com o alongamento. Se sobrar energia, faça a corda antes.':'Nenhuma série marcada como feita, então esta sessão não entrou no histórico.',[['Alongamento',()=>startQ('along')],['Corda',()=>startQ('corda')]]);
 say('Treino concluído.'+(rec.length?' Recorde hoje.':''));
}
function saveHist(n,m,s){const h=hist();h.unshift({d:ds(new Date()),n,m,s,p:PH[phase].n});store.set('hist',h.slice(0,200))}

/* ---------- player de intervalos ---------- */
function startQ(k){
 tone(660,60,.05);awake();
 const seg=segOf(k,CFG.prep);
 S={kind:'q',k,q:SEQ[k],seg,i:0,run:true,left:seg[0].s,t0:Date.now(),start:Date.now(),total:seg.reduce((a,b)=>a+b.s,0),nextCombo:0,combo:''};
 view='q';drawQ();runQ();say(seg[0].l);
}
function drawQ(){
 keep();const c=S.seg[S.i],nx=S.seg[S.i+1],R=2*Math.PI*45,works=S.seg.filter(x=>x.k==='work'||x.k==='fast'&&0),wi=S.seg.slice(0,S.i+1).filter(x=>x.k==='work').length;
 render(`<header><h1>${S.q.n} <span class="lab" style="font-size:.5em">${PH[phase].n}</span></h1><span class="reps" id="tot"></span></header>
 <div class="bar"><i id="tb" style="width:0%"></i></div>
 <div class="play"><div class="stagebox" style="position:relative">${figSVG(c.a,'live',c.flip)}<div class="combo" id="cb">${S.combo&&c.combo?S.combo:''}</div><h2 class="ex" style="text-align:center">${c.g}</h2>${cueHTML(c)}</div>
 <div class="state ${c.k}${S.run?'':' paused'}" id="st"><span class="reps">${c.t||c.l}</span>
  <div class="ring"><svg viewBox="0 0 100 100"><circle class="tk" cx="50" cy="50" r="45" fill="none" stroke-width="6"/><circle class="pg" id="pg" cx="50" cy="50" r="45" fill="none" stroke-width="6" stroke-dasharray="${R}" stroke-dashoffset="0"/></svg><div><span class="num" id="cd">${mmss(S.left)}</span>${S.run?'':'<span class="reps">Pausado</span>'}</div></div>
  ${works.length>1?`<div class="dots">${works.map((_,j)=>`<i class="${j<wi?'d':''}"></i>`).join('')}</div>`:''}
  <span>${nx?'Depois: '+(nx.k==='prep'||!nx.t?nx.l:nx.g+' · '+nx.t.toLowerCase())+' ('+mmss(nx.s)+')':'Último bloco'}</span></div></div>
 <div class="row ctl"><button id="bk">Sair</button><button id="pv">Anterior</button><button id="pp" class="pri">${S.run?'Pausar':'Continuar'}</button><button id="sk">Próximo</button>${EX[c.a]?'<button id="how">Como fazer</button>':''}</div>`,'#pp',()=>confirmExit());
 $('#bk').onclick=confirmExit;$('#pp').onclick=toggle;$('#sk').onclick=()=>jump(1);$('#pv').onclick=()=>jump(-1);
 if($('#how'))$('#how').onclick=()=>{if(S.run)toggle();const cur=S;detail(c.a,()=>{S=cur;view='q';S.t0=Date.now();drawQ()})};
 paintQ();
}
function cueHTML(c){
 const x=EX[c.x||c.a];if(!x||c.k==='rest')return '';
 if(c.k==='prep'&&c.l==='Troque de lado')return '<p style="text-align:center;margin:.2em 0 0;color:var(--fast);font-weight:600">Troque de lado e prepare a posição</p>';
 if(x.k==='m')return `<p style="text-align:center;margin:.2em 0 0;color:var(--fast)">Onde sentir: ${x.m.join(' · ').toLowerCase()}</p><p class="lab" style="text-align:center;margin:.2em 0 0">${x.c[2]}</p>`;
 return c.combo?'':`<p class="lab" style="text-align:center;margin:.2em 0 0">${x.c[0]}</p>`;
}
function paintQ(){
 const c=S.seg[S.i],R=2*Math.PI*45,cd=$('#cd'),pg=$('#pg'),tb=$('#tb'),t=$('#tot');
 if(cd)cd.textContent=mmss(S.left);if(pg)pg.style.strokeDashoffset=(R*(1-Math.max(0,S.left)/c.s)).toFixed(1);
 const done=S.seg.slice(0,S.i).reduce((a,b)=>a+b.s,0)+(c.s-S.left);
 if(tb)tb.style.width=(100*done/S.total).toFixed(1)+'%';if(t)t.textContent='Faltam '+mmss(S.total-done);
}
function toggle(){S.run=!S.run;S.t0=Date.now();drawQ();if(S.run)runQ();else stop()}
function jump(d){const i=S.i+d;if(i<0)return;if(i>=S.seg.length){finishQ();return}enter(i)}
function enter(i){S.i=i;S.left=S.seg[i].s;S.t0=Date.now();S.combo='';S.nextCombo=S.seg[i].s-3;drawQ();if(S.run)runQ();const c=S.seg[i];say(c.k==='rest'?'Descanso':c.l)}
function runQ(){
 stop();let last=-1;
 const f=()=>{
  const now=Date.now();S.left-=(now-S.t0)/1000;S.t0=now;const c=S.seg[S.i];
  if(S.left<=0){bell();if(S.i+1>=S.seg.length){finishQ();return}enter(S.i+1);return}
  const s=Math.ceil(S.left);
  if(s!==last){last=s;if(s%5===0)keep();if(s<=3)tick();if(CFG.warn&&s===10&&c.s>=60&&(c.k==='work'||c.k==='fast'))clap()}
  if(c.combo&&CFG.combos&&S.left<=S.nextCombo&&S.left>4){const L=COMBOS[phase];S.combo=L[Math.floor(Math.random()*L.length)];const cb=$('#cb');if(cb)cb.textContent=S.combo;say(S.combo);S.nextCombo=S.left-({f1:7,f2:6,f3:5,lv:8}[phase])}
  paintQ();
 };
 f();timer=setInterval(f,250);
}
function finishQ(){
 stop();const sec=(Date.now()-S.start)/1000,min=Math.max(1,Math.round(sec/60)),works=S.seg.filter(x=>x.k==='work').length,ok=sec>=Math.min(120,S.total*.3);
 if(ok)saveHist(S.q.n,min,works);drop();
 summary(S.q.n+' concluído',[[min+' min','duração'],[works||S.seg.filter(x=>x.k==='easy').length,works?(works===1?'bloco':'blocos'):'posições'],[mmss(S.total),'programado']],'',!ok?'Sessão curta demais, então não entrou no histórico.':S.k==='corda'?'Feche com o alongamento.':S.q.end,S.k==='corda'?[['Alongamento',()=>startQ('along')]]:[]);
 say(S.q.n+' concluído.');S={};
}
function summary(t,stats,extra,msg,next){
 view='done';bell();
 render(`<header><h1>${t}</h1><span class="lab">${PH[phase].n} · ${new Date().toLocaleDateString('pt-BR')}</span></header>
 <div class="done"><div><div class="sum">${stats.map(([v,l])=>`<div><b>${v}</b><span class="lab">${l}</span></div>`).join('')}</div>
 <p class="reps" style="margin:0 0 .8em">${msg}</p><div class="row">${next.map((n,i)=>`<button id="nx${i}"${i?'':' class="pri"'}>${n[0]}</button>`).join('')}<button id="hm"${next.length?'':' class="pri"'}>Início</button></div></div><div>${extra}</div></div>`,next.length?'#nx0':'#hm',home);
 $('#hm').onclick=home;next.forEach((n,i)=>$('#nx'+i).onclick=n[1]);
}

/* ---------- histórico e ajustes ---------- */
/* séries por grupo: 1 para o músculo principal, meia para o que ajuda */
const MUSG=['Peito','Costas','Ombros','Bíceps','Tríceps','Quadríceps','Glúteos e posterior','Panturrilha','Abdômen'];
const MUSM={floor:[0,4,2],pushup:[0,4,2],row1:[1,3],row2:[1,3],bbrow:[1,3],srow:[1,3],bpd:[1,3],pullover:[1,0],press:[2,4],lraise:[2],rfly:[2,1],facepull:[2,1],apart:[2,1],curl:[3],tri:[4],goblet:[5,6],bulg:[5,6],lunge:[5,6],rdl:[6],gbridge:[6],swing:[6],calf:[7],plank:[8],sidep:[8],deadbug:[8]};
const vols=()=>{const v=store.get('vol',null);return Array.isArray(v)?v.filter(x=>isO(x)&&isD(x.d)).slice(0,200).map(x=>({d:x.d,v:cleanVol(x.v)})):[]};
const addVol=(t,id,n)=>{(own(MUSM,id)?MUSM[id]:[]).forEach((g,i)=>{t[g]+=i?n/2:n})};
function weekVol(){
 const m=monday(new Date()),done=MUSG.map(()=>0),plan=MUSG.map(()=>0);
 vols().filter(x=>x.d>=ds(m)).forEach(x=>Object.keys(x.v).forEach(i=>addVol(done,i,x.v[i])));
 for(let i=0;i<5;i++){const k=planKey(plus(m,i));if(W[k])exList(k).forEach(e=>addVol(plan,e.id,e.sets))}
 return MUSG.map((n,i)=>({n,done:done[i],plan:plan[i]}));
}
/* dias treinados em cada uma das últimas 12 semanas; a sequência aceita 1 falta por semana */
function weeks(){
 const m=monday(new Date()),D=[...new Set(hist().map(x=>x.d))],L=[];
 for(let i=11;i>=0;i--){const a=plus(m,-7*i),b=ds(plus(a,7));L.push({d:ds(a),n:D.filter(x=>x>=ds(a)&&x<b).length})}
 let s=0;for(let i=L[11].n>=4?11:10;i>=0&&L[i].n>=4;i--)s++;
 return{L,s};
}
const weights=()=>{const v=store.get('peso',null);return Array.isArray(v)?v.filter(x=>isO(x)&&isD(x.d)&&num(x.kg,30,250,0)===x.kg).slice(0,400).map(x=>({d:x.d,kg:x.kg})).sort((a,b)=>a.d<b.d?1:-1):[]};
const mean=a=>a.reduce((s,x)=>s+x.kg,0)/a.length;
const kg1=v=>v.toFixed(1).replace('.',',');
/* média dos 7 dias que terminam na data: tira a oscilação do dia a dia */
const avg7=(P,d)=>mean(P.filter(x=>x.d<=d&&diff(pd(x.d),pd(d))<7));
function trend(P){
 if(!P.length)return'';const now=avg7(P,P[0].d),f=P[P.length-1],days=diff(pd(f.d),pd(P[0].d));
 if(days<7)return'Média: '+kg1(now)+' kg. A tendência aparece depois de uma semana.';
 const a=mean(P.filter(x=>diff(pd(f.d),pd(x.d))<7)),c=now-a;
 return'Média da semana: '+kg1(now)+' kg ('+(Math.abs(c)<.05?'sem mudança':(c<0?'−':'+')+kg1(Math.abs(c))+' kg')+' desde '+br(f.d)+')';
}
function progress(fo){
 view='prog';const w=weeks(),V=weekVol(),P=weights(),mx=Math.max(1,...V.map(x=>Math.max(x.done,x.plan))),h=v=>String(v).replace('.',',');
 render(`<header><h1>Progresso</h1><div class="row"><button id="evo">Cargas</button><button id="ps">Peso</button><button id="hs">Histórico</button><button id="bk" class="pri">Voltar</button></div></header>
 <div class="two prog"><div class="card"><h3>Dias treinados por semana</h3><div class="wks">${w.L.map((x,i)=>`<div><b>${x.n||''}</b><i class="${i===11?'now':''}" style="height:${(Math.min(7,x.n)/7*100).toFixed(0)}%"></i><span>${i%3===2?(i===11?'agora':br(x.d)):''}</span></div>`).join('')}</div>
 <p class="reps" style="margin:.2em 0 0">${w.s?w.s+(w.s===1?' semana seguida':' semanas seguidas')+' com 4+ dias':'Meta: 4 dias ou mais por semana'}</p>
 <h3 style="margin-top:.5em">Peso</h3><p class="lab" style="margin:0">${P.length?trend(P):'Nenhum registro. Uma vez por semana já é suficiente.'}</p></div>
 <div class="card"><h3>Séries por músculo nesta semana</h3><div class="mus">${V.map(x=>`<span>${x.n}</span><div><i class="pl" style="width:${(x.plan/mx*100).toFixed(1)}%"></i><i style="width:${(x.done/mx*100).toFixed(1)}%"></i></div><b>${h(x.done)} de ${h(x.plan)}</b>`).join('')}</div>
 <p class="lab" style="margin:.3em 0 0;font-size:.85em">Barra clara: feito. Barra escura: previsto. Músculo que só ajuda conta meia série.</p></div></div>`,fo||'#bk',()=>home('#hist'));
 $('#bk').onclick=()=>home('#hist');$('#hs').onclick=history;$('#evo').onclick=evolution;$('#ps').onclick=()=>weightScreen();
}
function weightChart(P){
 const L=P.slice(0,90).reverse(),X=600,Y=230,l=52,b=26,t=12,a=pd(L[0].d),span=Math.max(1,diff(a,pd(L[L.length-1].d)));
 let lo=Math.min(...L.map(x=>x.kg)),hi=Math.max(...L.map(x=>x.kg));if(hi-lo<2){const m=(hi+lo)/2;lo=m-1;hi=m+1}
 const x=d=>l+8+(X-l-20)*diff(a,pd(d))/span,y=v=>t+(Y-t-b)*(hi-v)/(hi-lo);
 return`<svg class="ch" viewBox="0 0 ${X} ${Y}" role="img" aria-label="Peso ao longo do tempo">${[hi,(hi+lo)/2,lo].map(v=>`<path class="gr" d="M${l} ${y(v).toFixed(1)}H${X}"/><text x="${l-8}" y="${(y(v)+5).toFixed(1)}" text-anchor="end">${kg1(v)}</text>`).join('')}${L.map(p=>`<circle class="dt" cx="${x(p.d).toFixed(1)}" cy="${y(p.kg).toFixed(1)}" r="4"/>`).join('')}<path class="ln" d="${L.map((p,i)=>(i?'L':'M')+x(p.d).toFixed(1)+' '+y(avg7(P,p.d)).toFixed(1)).join('')}"/><text x="${l+8}" y="${Y-4}">${br(L[0].d)}</text>${span>1?`<text x="${X-4}" y="${Y-4}" text-anchor="end">${br(L[L.length-1].d)}</text>`:''}</svg>`;
}
function weightScreen(v,msg){
 view='prog';const P=weights(),today=ds(new Date()),has=P.some(x=>x.d===today);if(v==null)v=P.length?P[0].kg:75;
 render(`<header><h1>Peso</h1><div class="row"><button id="bk">Voltar</button></div></header>
 <div class="two"><div class="card" style="justify-content:center;align-items:center;text-align:center"><span class="lab">Peso de hoje</span><div class="load wt"><button data-s="-1" id="w1" aria-label="Menos 1 quilo">−1</button><button data-s="-.1" id="w2" aria-label="Menos 100 gramas">−0,1</button><span class="num" id="wv"></span><button data-s=".1" id="w3" aria-label="Mais 100 gramas">+0,1</button><button data-s="1" id="w4" aria-label="Mais 1 quilo">+1</button></div>
 <div class="row"><button id="sv" class="pri">${has?'Atualizar hoje':'Salvar'}</button>${has?'<button id="dl">Apagar o de hoje</button>':''}</div><p class="lab" style="margin:.4em 0 0">${msg||'Pese-se de manhã, uma vez por semana ou mais, sempre nas mesmas condições.'}</p></div>
 <div class="card">${P.length?`<h3>Evolução</h3>${weightChart(P)}<p class="lab" style="margin:0">Linha: média de 7 dias. Pontos: cada pesagem.</p><p style="margin:0;font-weight:600">${trend(P)}</p>`:'<p class="lab">O gráfico aparece depois da primeira pesagem.</p>'}</div></div>`,msg?'#bk':'#sv',()=>progress('#ps'));
 const paint=()=>{$('#wv').textContent=kg1(v)};paint();
 app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{v=Math.round(num(v+ +b.dataset.s,30,250,v)*10)/10;paint()});
 $('#sv').onclick=()=>{store.set('peso',[{d:today,kg:v}].concat(P.filter(x=>x.d!==today)).slice(0,400));weightScreen(v,'Salvo.')};
 if($('#dl'))$('#dl').onclick=()=>{store.set('peso',P.filter(x=>x.d!==today));weightScreen(null,'Apagado.')};
 $('#bk').onclick=()=>progress('#ps');
}
function history(){
 view='hist';const h=hist();
 render(`<header><h1>Histórico</h1><div class="row"><span class="lab">${h.length>10?'10 mais recentes de '+h.length:h.length+(h.length===1?' sessão salva':' sessões salvas')} nesta TV</span><button id="bk" class="pri">Voltar</button></div></header>
 <div class="card">${h.length?`<table><thead><tr><th>Data</th><th>Sessão</th><th>Fase</th><th>Duração</th><th>Séries ou blocos</th></tr></thead><tbody>${h.slice(0,10).map(x=>`<tr><td>${x.d.split('-').reverse().join('/')}</td><td>${esc(x.n)}</td><td>${esc(x.p)}</td><td>${x.m} min</td><td>${x.s}</td></tr>`).join('')}</tbody></table>`:'<p class="lab">Nenhuma sessão ainda. Termine um treino e ele aparece aqui.</p>'}</div>`,'#bk',()=>progress('#hs'));
 $('#bk').onclick=()=>progress('#hs');
}
function spark(i){
 const g=logOf(i).reverse().map(l=>EX[i].nl?Math.max(...l.sets.map(x=>x[1])):l.kg);if(g.length<2)return'–';
 const lo=Math.min(...g),d=Math.max(...g)-lo,p=g.map((v,j)=>[4+112*j/(g.length-1),d?28-24*(v-lo)/d:16]),z=p[p.length-1];
 return`<svg class="ch sp" viewBox="0 0 120 32" aria-hidden="true"><path class="ln" d="${p.map((q,j)=>(j?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join('')}"/><circle class="en" cx="${z[0].toFixed(1)}" cy="${z[1].toFixed(1)}" r="4"/></svg>`;
}
function evolution(){
 view='evo';const L=Object.keys(EX).filter(i=>EX[i].k==='f'&&logOf(i).length);
 const cell=(i,l)=>l?(EX[i].nl?'':kgf(l.kg)+' kg · ')+reps(l):'–';
 render(`<header><h1>Cargas</h1><div class="row"><button id="bk" class="pri">Voltar</button></div></header>
 <div class="card">${L.length?`<table><thead><tr><th>Exercício</th><th>Primeira vez</th><th>Última vez</th><th>Tendência</th><th>Próximo passo</th></tr></thead><tbody>${L.map(i=>{const g=logOf(i),e=Object.assign({id:i},EX[i]),a=advice(e);return`<tr><td>${EX[i].n}</td><td>${cell(i,g[g.length-1])}</td><td>${cell(i,g[0])}</td><td>${spark(i)}</td><td>${a.slice(a.indexOf('. ')+2)}</td></tr>`}).join('')}</tbody></table>`:'<p class="lab">As cargas e repetições aparecem aqui depois do primeiro treino de força.</p>'}</div>`,'#bk',()=>progress('#evo'));
 $('#bk').onclick=()=>progress('#evo');
}
function settings(fo){
 if(typeof fo!=='string')fo=null;
 view='cfg';
 const items=[['snd','Bipes e sino'],['voz','Voz falando os exercícios'],['combos','Combos no shadow boxing'],['warn','Aviso 10 s antes do fim do round']];
 render(`<header><h1>Ajustes</h1></header><div class="card" style="max-width:820px">
 ${items.map(([k,l])=>`<button class="sw" data-k="${k}" id="s-${k}"><span>${l}</span><em>${CFG[k]?'Ligado':'Desligado'}</em></button>`).join('')}
 <button class="sw" id="s-pl"><span>Minhas anilhas</span><em>${kitTotal()?kgf(kitTotal())+' kg':'Cadastrar'}</em></button>
 <button class="sw" id="s-ph"><span>Fase do treino</span><em></em></button>
 <button class="sw" id="s-st"><span>Início do programa (avança 1 semana)</span><em></em></button>
 <button class="sw" id="s-k0"><span>Kickboxing começa em (avança 1 semana)</span><em></em></button>
 <div class="row" style="padding:.3em 1.05em"><span>Dias de aula</span>${[1,2,3,4,5].map(i=>`<button class="chip" data-kd="${i}" id="kd-${i}"></button>`).join('')}</div>
 <button class="sw" id="s-prep"><span>Contagem antes de começar</span><em>${CFG.prep} s</em></button>
 <button class="sw" id="s-test"><span>Testar som e voz</span><em>Tocar</em></button>
 <button class="sw" id="s-fs"><span>Tela cheia</span><em>Alternar</em></button></div>
 <div class="row"><button id="bk" class="pri">Voltar</button></div>`,fo||'#s-snd',()=>home('#cfg'));
 const save=()=>store.set('cfg',CFG);
 app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{CFG[b.dataset.k]=!CFG[b.dataset.k];save();b.querySelector('em').textContent=CFG[b.dataset.k]?'Ligado':'Desligado'});
 const now0=monday(new Date()),next=(s,end)=>{const n=plus(pd(s),7);return diff(now0,n)>84?end:ds(n)};
 const paint=()=>{$('#s-ph em').textContent=CFG.ph==='auto'?'Automática ('+PH[autoPhase(new Date())].n+')':PH[CFG.ph].n;$('#s-st em').textContent=br(CFG.start);$('#s-k0 em').textContent=CFG.kick0?br(CFG.kick0):'Sem data';
  app.querySelectorAll('[data-kd]').forEach(b=>{const on=CFG.kd.includes(+b.dataset.kd);b.className='chip'+(on?' on':'');b.setAttribute('aria-pressed',on);b.textContent=DAYS[b.dataset.kd].slice(0,3)+(on?' ✓':'')})};
 paint();
 $('#s-pl').onclick=plateScreen;
 $('#s-ph').onclick=()=>{const o=['auto','f1','f2','f3','lv'];CFG.ph=o[(o.indexOf(CFG.ph)+1)%5];save();paint()};
 $('#s-st').onclick=()=>{CFG.start=next(CFG.start,ds(now0));save();paint()};
 $('#s-k0').onclick=()=>{CFG.kick0=CFG.kick0?next(CFG.kick0,''):nextMon();save();paint()};
 app.querySelectorAll('[data-kd]').forEach(b=>b.onclick=()=>{const i=+b.dataset.kd;CFG.kd=CFG.kd.includes(i)?CFG.kd.filter(x=>x!==i):CFG.kd.concat(i).sort();save();paint()});
 $('#s-prep').onclick=()=>{CFG.prep=({0:5,5:10,10:15,15:0})[CFG.prep];save();$('#s-prep em').textContent=CFG.prep+' s'};
 $('#s-test').onclick=()=>{bell();setTimeout(()=>say('Jab, direto, chute baixo'),600)};
 $('#s-fs').onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}};
 $('#bk').onclick=()=>home('#cfg');
}

function plateScreen(){
 view='cfg';
 render(`<header><h1>Minhas anilhas</h1><span class="lab" id="tt"></span></header><p class="lab" style="margin:0">Conte as anilhas do kit e informe quantas tem de cada peso. O app passa a sugerir só cargas que dá para montar.</p>
 <div class="card" style="max-width:820px">${SIZES.map((z,i)=>`<div class="load" style="justify-content:space-between"><span style="text-align:left">${kgf(z)} kg</span><div class="row"><button id="a${i}" aria-label="Menos">−</button><span class="num" id="q${i}" style="min-width:1.4em;text-align:center"></span><button id="b${i}" aria-label="Mais">+</button></div></div>`).join('')}</div>
 <div class="row"><button id="bk" class="pri">Pronto</button></div>`,'#b0',()=>settings('#s-pl'));
 const paint=()=>{const p=plates();SIZES.forEach((z,i)=>$('#q'+i).textContent=p[z]||0);$('#tt').textContent='Total: '+kgf(kitTotal())+' kg (o anúncio fala em 39 kg de anilhas e acessórios)'};
 SIZES.forEach((z,i)=>{const ch=d=>{const p=plates();p[z]=Math.max(0,Math.min(40,(p[z]||0)+d));store.set('anilhas',p);LC={};paint()};$('#a'+i).onclick=()=>ch(-1);$('#b'+i).onclick=()=>ch(1)});
 paint();$('#bk').onclick=()=>settings('#s-pl');
}

/* ---------- controle remoto ---------- */
function nav(dir){
 const els=[...app.querySelectorAll('button,a.btn')].filter(e=>e.offsetParent),a=document.activeElement;
 if(!els.includes(a)){els[0]&&els[0].focus();return}
 const r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,h=dir==='ArrowLeft'||dir==='ArrowRight';
 let best=null,bd=Infinity;
 for(const e of els){if(e===a)continue;const q=e.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy;
  const ok=dir==='ArrowRight'?dx>5:dir==='ArrowLeft'?dx<-5:dir==='ArrowDown'?dy>5:dy<-5;if(!ok)continue;
  const d=(h?Math.abs(dx):Math.abs(dy))+2*(h?Math.abs(dy):Math.abs(dx));if(d<bd){bd=d;best=e}}
 if(best){best.focus();best.scrollIntoView({block:'nearest'})}
 else if(dir==='ArrowDown'||dir==='ArrowUp')window.scrollBy(0,(dir==='ArrowDown'?1:-1)*innerHeight*.4);
}
addEventListener('keydown',e=>{
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();nav(e.key);return}
 if(['Escape','Backspace','GoBack','BrowserBack'].includes(e.key)||e.keyCode===461||e.keyCode===10009){if(back){e.preventDefault();back()}return}
 if((e.key===' '||e.key==='MediaPlayPause'||e.keyCode===10252)&&view==='q'){e.preventDefault();toggle()}
});

/* se a TV abriu o YouTube na mesma aba, volta direto para onde estava */
const yt=store.get('yt',null),ses=saved();store.set('yt',null);
try{
 if(ses&&Date.now()-ses.at<HOUR/3&&restore());
 else if(isO(yt)&&own(EX,yt.id)&&Math.abs(Date.now()-num(yt.at,0,1e15,0))<HOUR/3)detail(yt.id,()=>library(yt.id));
 else home();
}catch(e){S={};drop();home()}
}
