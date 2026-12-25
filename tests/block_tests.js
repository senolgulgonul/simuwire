// Simuwire block test suite
// Each block is simulated in a small model whose answer is known analytically.
// How to run: open Simuwire in a browser, open the developer console (F12),
// paste this whole file and press Enter. A PASS/FAIL table is printed.
(()=>{
const out=[];
function mk(stop,ws,step){const m=emptyModel();m.settings.stop=String(stop);m.settings.ws=ws||'';m.settings.step=step||'auto';return m;}
function add(m,type,p,extra){const d=BLOCKS[type];const b={id:'b'+(m.blocks.length+1),type,name:type+(m.blocks.length+1),x:m.blocks.length*90,y:0,w:d.w,h:d.h,p:Object.assign({...d.def},p||{})};Object.assign(b,extra||{});m.blocks.push(b);return b;}
function wire(m,a,b,port){m.lines.push({id:'l'+m.lines.length,src:{b:a.id,port:0},dst:{b:b.id,port:port||0}});}
function sample(r,sc,k,t){const s=r.scopes[sc.id];let best=0;for(let i=0;i<s.t.length;i++)if(Math.abs(s.t[i]-t)<Math.abs(s.t[best]-t))best=i;return s.ys[k||0][best];}
function check(name,m,sc,cases,tol){
  let r;try{r=simulate(m);}catch(e){out.push([name,'FAIL','error: '+e.message]);return;}
  let worst=0,info='';
  for(const [t,exp,k] of cases){const v=sample(r,sc,k,t);const err=Math.abs(v-exp);if(err>worst){worst=err;info=`t=${t}: got ${v.toFixed(5)}, expected ${exp.toFixed(5)}`;}}
  out.push([name,worst<=(tol||1e-3)?'PASS':'FAIL',`max error ${worst.toExponential(2)}${worst>(tol||1e-3)?' ('+info+')':''}`]);
}
const T=[0,0.5,1.25,2,3.3,5];
// 1 Constant
{const m=mk(5);const c=add(m,'Constant',{Value:'2*K'});const s=add(m,'Scope');wire(m,c,s);m.settings.ws='K=1.5';check('Constant (2*K)',m,s,T.map(t=>[t,3]));}
// 2 Step
{const m=mk(5);const c=add(m,'Step',{Time:'2',Before:'1',After:'5'});const s=add(m,'Scope');wire(m,c,s);check('Step',m,s,[[0,1],[1.9,1],[2,5],[4,5]]);}
// 3 Sine
{const m=mk(5,'','0.001');const c=add(m,'Sine',{Amplitude:'2',Bias:'1',Frequency:'3',Phase:'0.5'});const s=add(m,'Scope');wire(m,c,s);check('Sine Wave',m,s,T.map(t=>[t,2*Math.sin(3*t+0.5)+1]));}
// 4 Ramp
{const m=mk(5);const c=add(m,'Ramp',{slope:'2',start:'1',InitialOutput:'0.5'});const s=add(m,'Scope');wire(m,c,s);check('Ramp',m,s,[[0,0.5],[0.9,0.5],[2,2.5],[5,8.5]]);}
// 5 Pulse
{const m=mk(6,'','0.01');const c=add(m,'Pulse',{Amplitude:'2',Period:'2',PulseWidth:'25',PhaseDelay:'0.5'});const s=add(m,'Scope');wire(m,c,s);check('Pulse Generator',m,s,[[0.2,0],[0.6,2],[0.9,2],[1.2,0],[2.6,2],[3.2,0],[4.7,2]]);}
// 6 Clock
{const m=mk(5);const c=add(m,'Clock');const s=add(m,'Scope');wire(m,c,s);check('Clock',m,s,T.map(t=>[t,t]));}
// 7 Integrator
{const m=mk(5);const c=add(m,'Constant',{Value:'2'});const i=add(m,'Integrator',{InitialCondition:'1'});const s=add(m,'Scope');wire(m,c,i);wire(m,i,s);check('Integrator',m,s,T.map(t=>[t,1+2*t]));}
// 8 Derivative of ramp slope 3 and of sine
{const m=mk(5);const c=add(m,'Ramp',{slope:'3',start:'0'});const d=add(m,'Derivative');const s=add(m,'Scope');wire(m,c,d);wire(m,d,s);check('Derivative (ramp)',m,s,[[1,3],[2.5,3],[5,3]]);}
{const m=mk(5,'','0.001');const c=add(m,'Sine');const d=add(m,'Derivative');const s=add(m,'Scope');wire(m,c,d);wire(m,d,s);check('Derivative (sine, backward difference)',m,s,[[1,Math.cos(1)],[2.5,Math.cos(2.5)],[4,Math.cos(4)]],2e-3);}
// 9 Transfer functions
{const m=mk(6,'','0.001');const c=add(m,'Step',{Time:'0'});const f=add(m,'TransferFcn',{Numerator:'[1]',Denominator:'[1 1]'});const s=add(m,'Scope');wire(m,c,f);wire(m,f,s);check('Transfer Fcn 1/(s+1)',m,s,T.map(t=>[t,1-Math.exp(-t)]));}
{const m=mk(6,'','0.001');const c=add(m,'Step',{Time:'0'});const f=add(m,'TransferFcn',{Numerator:'[1]',Denominator:'[1 2 1]'});const s=add(m,'Scope');wire(m,c,f);wire(m,f,s);check('Transfer Fcn 1/(s+1)^2',m,s,T.map(t=>[t,1-(1+t)*Math.exp(-t)]));}
{const m=mk(6,'','0.001');const c=add(m,'Step',{Time:'0'});const f=add(m,'TransferFcn',{Numerator:'[1 2]',Denominator:'[1 1]'});const s=add(m,'Scope');wire(m,c,f);wire(m,f,s);check('Transfer Fcn (s+2)/(s+1), direct feedthrough',m,s,T.map(t=>[t,2-Math.exp(-t)]));}
{const m=mk(6,'','0.001');const c=add(m,'Step',{Time:'0'});const f=add(m,'TransferFcn',{Numerator:'[2]',Denominator:'[4 2]'});const s=add(m,'Scope');wire(m,c,f);wire(m,f,s);check('Transfer Fcn 2/(4s+2), non-monic',m,s,T.map(t=>[t,1-Math.exp(-0.5*t)]));}
{const m=mk(10,'','0.001');const c=add(m,'Step',{Time:'0'});const f=add(m,'TransferFcn',{Numerator:'[1]',Denominator:'[1 0.4 1]'});const s=add(m,'Scope');wire(m,c,f);wire(m,f,s);
 const z=0.2,wd=Math.sqrt(1-z*z);check('Transfer Fcn 1/(s²+0.4s+1)',m,s,[1,3,5,8].map(t=>[t,1-Math.exp(-z*t)*(Math.cos(wd*t)+z/wd*Math.sin(wd*t))]));}
// 10 Transport delay
{const m=mk(6,'','0.01');const c=add(m,'Sine');const d=add(m,'TransportDelay',{DelayTime:'0.37',InitialOutput:'0.25'});const s=add(m,'Scope');wire(m,c,d);wire(m,d,s);check('Transport Delay (0.37 s, interpolated)',m,s,[[0.2,0.25],[1,Math.sin(0.63)],[3.3,Math.sin(2.93)],[5,Math.sin(4.63)]],1e-3);}
// 11 PID variants, open loop with unit error
function pid(name,p,f){const m=mk(4,'','0.0005');const c=add(m,'Step',{Time:'0'});const q=add(m,'PID',p);const s=add(m,'Scope');wire(m,c,q);wire(m,q,s);check(name,m,s,[0.5,1,2,4].map(t=>[t,f(t)]),2e-3);}
pid('PID: P',{Controller:'P',P:'3'},t=>3);
pid('PID: PI parallel',{Controller:'PI',P:'2',I:'0.5'},t=>2+0.5*t);
pid('PID: I only',{Controller:'I',I:'1.5'},t=>1.5*t);
pid('PID: PD with filter',{Controller:'PD',P:'1',D:'0.5',N:'4'},t=>1+0.5*4*Math.exp(-4*t));
pid('PID: PID parallel',{Controller:'PID',P:'1',I:'2',D:'0.1',N:'10'},t=>1+2*t+0.1*10*Math.exp(-10*t));
pid('PID: PID ideal form',{Controller:'PID',Form:'Ideal',P:'2',I:'0.5',D:'0.1',N:'10'},t=>2*(1+0.5*t+0.1*10*Math.exp(-10*t)));
// 12 Discrete
{const m=mk(3,'','0.01');const c=add(m,'Clock');const z=add(m,'ZOH',{SampleTime:'0.5'});const s=add(m,'Scope');wire(m,c,z);wire(m,z,s);check('Zero-Order Hold',m,s,[[0.2,0],[0.7,0.5],[1.49,1],[2.6,2.5]]);}
{const m=mk(3,'','0.01');const c=add(m,'Clock');const z=add(m,'UnitDelay',{SampleTime:'0.5',InitialCondition:'-1'});const s=add(m,'Scope');wire(m,c,z);wire(m,z,s);check('Unit Delay',m,s,[[0.2,-1],[0.7,0],[1.2,0.5],[2.6,2]]);}
{const m=mk(1,'','0.1');const c=add(m,'Clock');const z=add(m,'UnitDelay',{SampleTime:'-1'});const s=add(m,'Scope');wire(m,c,z);wire(m,z,s);check('Unit Delay (inherited sample time)',m,s,[[0,0],[0.5,0.4],[1,0.9]]);}
{const m=mk(4,'','0.01');const c=add(m,'Constant',{Value:'1'});const su=add(m,'Sum',{Inputs:'++'});const z=add(m,'UnitDelay',{SampleTime:'1'});const s=add(m,'Scope');
 wire(m,c,su,0);wire(m,z,su,1);wire(m,su,z);wire(m,su,s);check('Unit Delay in a feedback loop (accumulator)',m,s,[[0.5,1],[1.5,2],[2.5,3],[3.5,4]]);}
// 13 Math
{const m=mk(1);const a=add(m,'Constant',{Value:'1'}),b=add(m,'Constant',{Value:'2'}),c=add(m,'Constant',{Value:'4'});const su=add(m,'Sum',{Inputs:'+-+'});const s=add(m,'Scope');wire(m,a,su,0);wire(m,b,su,1);wire(m,c,su,2);wire(m,su,s);check('Sum (+-+)',m,s,[[0.5,3]]);}
{const m=mk(1);const a=add(m,'Constant',{Value:'1'}),b=add(m,'Constant',{Value:'2'});const su=add(m,'Sum',{Inputs:'|-+'});const s=add(m,'Scope');wire(m,a,su,0);wire(m,b,su,1);wire(m,su,s);check('Sum (|-+), bottom input',m,s,[[0.5,1]]);}
{const m=mk(1);const a=add(m,'Constant',{Value:'3'});const g=add(m,'Gain',{Gain:'-2.5'});const s=add(m,'Scope');wire(m,a,g);wire(m,g,s);check('Gain',m,s,[[0.5,-7.5]]);}
{const m=mk(1);const a=add(m,'Constant',{Value:'6'}),b=add(m,'Constant',{Value:'3'});const p=add(m,'Product',{Inputs:'*/'});const s=add(m,'Scope');wire(m,a,p,0);wire(m,b,p,1);wire(m,p,s);check('Product (*/)',m,s,[[0.5,2]]);}
{const m=mk(1);const a=add(m,'Constant',{Value:'6'}),b=add(m,'Constant',{Value:'3'});const p=add(m,'Product',{Inputs:'2'});const s=add(m,'Scope');wire(m,a,p,0);wire(m,b,p,1);wire(m,p,s);check('Product (2 inputs)',m,s,[[0.5,18]]);}
{const m=mk(1);const a=add(m,'Constant',{Value:'-3'});const g=add(m,'Abs');const s=add(m,'Scope');wire(m,a,g);wire(m,g,s);check('Abs',m,s,[[0.5,3]]);}
// 14 Discontinuities
{const m=mk(4);const c=add(m,'Ramp',{slope:'1',start:'0',InitialOutput:'-1'});const g=add(m,'Saturation',{UpperLimit:'1',LowerLimit:'-0.5'});const s=add(m,'Scope');wire(m,c,g);wire(m,g,s);check('Saturation',m,s,[[0,-0.5],[0.25,-0.5],[1.2,0.2],[3,1]]);}
{const m=mk(4);const c=add(m,'Ramp',{slope:'1',start:'0',InitialOutput:'-2'});const g=add(m,'DeadZone',{LowerValue:'-0.5',UpperValue:'0.5'});const s=add(m,'Scope');wire(m,c,g);wire(m,g,s);check('Dead Zone',m,s,[[0,-1.5],[1.8,0],[2.2,0],[3.5,1]]);}
// 14b Relay
// sin(t) with switch-on 0.5 / switch-off −0.5: starts off, on at t = π/6, stays on through the band, off at t = 7π/6, on again at 13π/6
{const m=mk(8,'','0.001');const c=add(m,'Sine');const r=add(m,'Relay',{OnSwitchValue:'0.5',OffSwitchValue:'-0.5',OnOutputValue:'1',OffOutputValue:'-1'});const s=add(m,'Scope');wire(m,c,r);wire(m,r,s);
 check('Relay (hysteresis)',m,s,[[0,-1],[0.3,-1],[0.6,1],[1.5,1],[3.4,1],[3.75,-1],[5,-1],[6.5,-1],[6.9,1]]);}
{const m=mk(2);const c=add(m,'Constant',{Value:'2'});const r=add(m,'Relay',{OnSwitchValue:'1',OffSwitchValue:'0',OnOutputValue:'5',OffOutputValue:'0'});const s=add(m,'Scope');wire(m,c,r);wire(m,r,s);check('Relay (starts on)',m,s,[[0,5],[1,5]]);}
{const m=mk(2);const c=add(m,'Constant',{Value:'0.5'});const r=add(m,'Relay',{OnSwitchValue:'1',OffSwitchValue:'0'});const s=add(m,'Scope');wire(m,c,r);wire(m,r,s);check('Relay (inside band, starts off)',m,s,[[0,0],[1,0]]);}
// On-off loop: the relay drives 1/s from the error, band ±0.1 around 1. The output rises at slope 1 to 1.1, then
// falls at slope −1 to 0.9, and so on: a triangle wave between 0.9 and 1.1. With a fixed step the relay switches at
// the first step past each switching point, so the phase drifts slightly; the test checks the first peak and the band.
{const m=mk(3,'','0.001');const sp=add(m,'Constant',{Value:'1'});const su=add(m,'Sum',{Inputs:'|+-'});const r=add(m,'Relay',{OnSwitchValue:'0.1',OffSwitchValue:'-0.1',OnOutputValue:'1',OffOutputValue:'-1'});const i=add(m,'Integrator');const s=add(m,'Scope');
 wire(m,sp,su,0);wire(m,su,r);wire(m,r,i);wire(m,i,su,1);wire(m,i,s);
 try{const res=simulate(m).scopes[s.id];let hi=-Infinity,lo=Infinity;res.t.forEach((t,k)=>{if(t>1.2){hi=Math.max(hi,res.ys[0][k]);lo=Math.min(lo,res.ys[0][k]);}});
  const v05=sample({scopes:{[s.id]:res}},s,0,0.5),err=Math.max(Math.abs(hi-1.1),Math.abs(lo-0.9),Math.abs(v05-0.5));
  out.push(['Relay on-off loop (limit cycle)',err<=3e-3?'PASS':'FAIL',`band ${lo.toFixed(4)}…${hi.toFixed(4)}, max error ${err.toExponential(2)}`]);}
 catch(e){out.push(['Relay on-off loop (limit cycle)','FAIL','error: '+e.message]);}}
{const m=mk(2);const c=add(m,'Constant');const r=add(m,'Relay',{OnSwitchValue:'-1',OffSwitchValue:'1'});const s=add(m,'Scope');wire(m,c,r);wire(m,r,s);try{simulate(m);out.push(['Relay bad switch points rejected','FAIL','no error']);}catch(e){out.push(['Relay bad switch points rejected',/switch-off point/.test(e.message)?'PASS':'FAIL',e.message]);}}
// Model variables: a ';' inside a comment must not split the line
{const m=mk(1);m.settings.ws='K = 3;   % gain (V); see notes\nB = K*2; C = 1';const c=add(m,'Constant',{Value:'B+C'});const s=add(m,'Scope');wire(m,c,s);check('Variables: ; in comment',m,s,[[0,7],[1,7]]);}
// 14c Sample and hold around a continuous PI (ZOH on the measurement and on the controller output) must match the
// Forward Euler difference equation built from a Unit Delay: I[k+1] = I[k] + Ki·Ts·e[k], u[k] = Kp·e[k] + I[k].
// The held error is integrated over one sample period, which adds exactly Ts·e[k] to the integral.
{const m=mk(20,'Ts = 0.5','0.02');
 const sp=add(m,'Constant',{Value:'1'});
 const s1=add(m,'Sum',{Inputs:'|+-'}),pi=add(m,'PID',{Controller:'PI',P:'2',I:'1'}),dac=add(m,'ZOH',{SampleTime:'Ts'}),g1=add(m,'TransferFcn',{Numerator:'[1]',Denominator:'[1 2 1]'}),adc=add(m,'ZOH',{SampleTime:'Ts'});
 wire(m,sp,s1,0);wire(m,s1,pi);wire(m,pi,dac);wire(m,dac,g1);wire(m,g1,adc);wire(m,adc,s1,1);
 const s2=add(m,'Sum',{Inputs:'|+-'}),z=add(m,'ZOH',{SampleTime:'Ts'}),kp=add(m,'Gain',{Gain:'2'}),ki=add(m,'Gain',{Gain:'1*Ts'}),acc=add(m,'Sum',{Inputs:'|++'}),ud=add(m,'UnitDelay',{SampleTime:'Ts'}),us=add(m,'Sum',{Inputs:'|++'}),g2=add(m,'TransferFcn',{Numerator:'[1]',Denominator:'[1 2 1]'});
 wire(m,sp,s2,0);wire(m,s2,z);wire(m,z,kp);wire(m,z,ki);wire(m,ki,acc,0);wire(m,ud,acc,1);wire(m,acc,ud);wire(m,kp,us,0);wire(m,ud,us,1);wire(m,us,g2);wire(m,g2,s2,1);
 const sc=add(m,'Scope',{NumInputPorts:'2'});wire(m,g1,sc,0);wire(m,g2,sc,1);
 try{const r=simulate(m).scopes[sc.id];let err=0;for(let i=0;i<r.t.length;i++)err=Math.max(err,Math.abs(r.ys[0][i]-r.ys[1][i]));
  out.push(['ZOH + PI + ZOH = difference equation',err<=1e-6?'PASS':'FAIL',`max difference ${err.toExponential(2)}`]);}
 catch(e){out.push(['ZOH + PI + ZOH = difference equation','FAIL','error: '+e.message]);}}
// 14d PID integrator limit (clamping). Error +1 until t = 3, then −1, I controller with I = 1, so u = ∫e dt.
//  Saturation after the PID, upper limit 1:  the integral keeps growing to 3 (windup) while the actuator is stuck
//                                             at 1; the actuator leaves the limit only at t = 5
//  integrator limited to 1:                   the integral stops at 1 at t = 1, so u = 1 − (t − 3) as soon as the error turns
{const pi=(p,sat)=>{const m=mk(6,'','0.001');const c=add(m,'Step',{Time:'3',Before:'1',After:'-1'});
   const g=add(m,'PID',Object.assign({Controller:'I',I:'1'},p));const s=add(m,'Scope');wire(m,c,g);
   if(sat){const st=add(m,'Saturation',{UpperLimit:'1',LowerLimit:'-inf'});wire(m,g,st);wire(m,st,s);}else wire(m,g,s);return[m,s];};
 {const[m,s]=pi({},true);check('PID with external saturation, windup',m,s,[[0.5,0.5],[2,1],[4,1],[4.9,1],[5.5,0.5],[6,0]],2e-3);}
 {const[m,s]=pi({LimitIntegrator:'on',IntegratorUpperLimit:'1'});check('PID integrator limit (clamping)',m,s,[[0.5,0.5],[2,1],[3.5,0.5],[4,0],[5,-1]],2e-3);}
}
// PI, P = 1, I = 1, constant error 1: u = 1 + min(t, 0.5) with the integral limited to 0.5, and additionally cut to 1.2
// by a Saturation block after the PID
{const pi=(sat)=>{const m=mk(2,'','0.001');const c=add(m,'Constant',{Value:'1'});const g=add(m,'PID',{Controller:'PI',P:'1',I:'1',LimitIntegrator:'on',IntegratorUpperLimit:'0.5'});const s=add(m,'Scope');wire(m,c,g);
   if(sat){const st=add(m,'Saturation',{UpperLimit:'1.2',LowerLimit:'-inf'});wire(m,g,st);wire(m,st,s);}else wire(m,g,s);return[m,s];};
 {const[m,s]=pi(false);check('PID integrator limit only',m,s,[[0.25,1.25],[1,1.5],[2,1.5]],2e-3);}
 {const[m,s]=pi(true);check('PID integrator limit and Saturation',m,s,[[0.1,1.1],[0.5,1.2],[2,1.2]],2e-3);}
}
// The integrator limits apply to ∫e dt itself, before the gain, as in integral = constrain(integral, 0, 0.2):
// I = 5, e = 1, so ∫e = t stops at 0.2 (t = 0.2) and the integral term stops at 5·0.2 = 1
{const m=mk(1,'','0.001');const c=add(m,'Constant',{Value:'1'});const g=add(m,'PID',{Controller:'I',I:'5',LimitIntegrator:'on',IntegratorUpperLimit:'0.2',IntegratorLowerLimit:'0'});const s=add(m,'Scope');wire(m,c,g);wire(m,g,s);
 check('PID integrator limit on the integral, not on I times it',m,s,[[0.1,0.5],[0.5,1],[1,1]],2e-3);}
{const m=mk(1);const c=add(m,'Constant');const g=add(m,'PID',{LimitIntegrator:'on',IntegratorUpperLimit:'-1',IntegratorLowerLimit:'1'});const s=add(m,'Scope');wire(m,c,g);wire(m,g,s);
 try{simulate(m);out.push(['PID bad integrator limits rejected','FAIL','no error']);}catch(e){out.push(['PID bad integrator limits rejected',/lower limit/.test(e.message)?'PASS':'FAIL',e.message]);}}
// 15 Switch
for(const [cr,lab,f] of [['u2 >= Threshold','u2 ≥ threshold',t=>t>=2?1:-1],['u2 > Threshold','u2 > threshold',t=>t>2?1:-1],['u2 ~= 0','u2 ≠ 0',t=>t!==0?1:-1]]){
 const m=mk(4,'','0.5');const a=add(m,'Constant',{Value:'1'}),c=add(m,'Clock'),b=add(m,'Constant',{Value:'-1'});const sw=add(m,'Switch',{Criteria:cr,Threshold:'2'});const s=add(m,'Scope');
 wire(m,a,sw,0);wire(m,c,sw,1);wire(m,b,sw,2);wire(m,sw,s);check('Switch ('+lab+')',m,s,[0,1,2,3].map(t=>[t,f(t)]));}
// 16 Fcn
{const m=mk(4,'k=3','0.001');const a=add(m,'Constant',{Value:'2'});const f=add(m,'Fcn',{Expr:'u^2 + k*sin(t)'});const s=add(m,'Scope');wire(m,a,f);wire(m,f,s);check('Fcn (u^2 + k*sin(t))',m,s,[1,2.5,4].map(t=>[t,4+3*Math.sin(t)]));}
{const m=mk(4);const a=add(m,'Constant',{Value:'2'});const f=add(m,'Fcn',{Expr:'exp(-u(1))*abs(-u)'});const s=add(m,'Scope');wire(m,a,f);wire(m,f,s);check('Fcn (u(1) syntax)',m,s,[[1,2*Math.exp(-2)]]);}
// 17 Display and multi-input Scope
{const m=mk(3);const a=add(m,'Constant',{Value:'7'});const d=add(m,'Display');wire(m,a,d);try{const r=simulate(m);out.push(['Display',Math.abs(r.displays[d.id]-7)<1e-12?'PASS':'FAIL','shows '+r.displays[d.id]]);}catch(e){out.push(['Display','FAIL',e.message]);}}
{const m=mk(2);const a=add(m,'Constant',{Value:'1'}),b=add(m,'Constant',{Value:'2'}),c=add(m,'Constant',{Value:'3'});const s=add(m,'Scope',{NumInputPorts:'3'});wire(m,a,s,0);wire(m,b,s,1);wire(m,c,s,2);check('Scope with 3 inputs',m,s,[[1,1,0],[1,2,1],[1,3,2]]);}
// 18 Closed loop with Euler solver
{const m=mk(5,'','0.001');m.settings.solver='ode1';const c=add(m,'Step',{Time:'0'});const su=add(m,'Sum',{Inputs:'|+-'});const i=add(m,'Integrator');const s=add(m,'Scope');wire(m,c,su,0);wire(m,su,i);wire(m,i,su,1);wire(m,i,s);check('Closed loop 1/(s+1) with ode1 (Euler)',m,s,[1,2,4].map(t=>[t,1-Math.exp(-t)]),2e-3);}
// 19 Error handling
{const m=mk(2);const g=add(m,'Gain');const su=add(m,'Sum',{Inputs:'++'});const c=add(m,'Constant');wire(m,c,su,0);wire(m,su,g);wire(m,g,su,1);try{simulate(m);out.push(['Algebraic loop detection','FAIL','no error raised']);}catch(e){out.push(['Algebraic loop detection',/Algebraic loop/.test(e.message)?'PASS':'FAIL',e.message.slice(0,60)]);}}
{const m=mk(2);const g=add(m,'Gain');const s=add(m,'Scope');wire(m,g,s);const r=simulate(m);out.push(['Unconnected input warning',r.warns.length===1?'PASS':'FAIL',r.warns.map(w=>w.msg).join('; ')]);}
{const m=mk(2);const c=add(m,'Constant',{Value:'Kx'});const s=add(m,'Scope');wire(m,c,s);try{simulate(m);out.push(['Undefined variable error','FAIL','no error']);}catch(e){out.push(['Undefined variable error',/undefined variable/.test(e.message)?'PASS':'FAIL',e.message]);}}
{const m=mk(2);const c=add(m,'Step',{Time:'0'});const f=add(m,'TransferFcn',{Numerator:'[1 0 0]',Denominator:'[1 1]'});const s=add(m,'Scope');wire(m,c,f);wire(m,f,s);try{simulate(m);out.push(['Improper TF rejected','FAIL','no error']);}catch(e){out.push(['Improper TF rejected','PASS',e.message.slice(0,70)]);}}
// 19b Random Number: statistics of 20000 samples (standard error 0.014 for the mean, 0.04 for the variance of 4), hold, seed
{const rnd=(p,stop,step)=>{const m=mk(stop,'',step);const c=add(m,'RandomNumber',p),s=add(m,'Scope');wire(m,c,s);return simulate(m).scopes[s.id].ys[0];};
 try{const y=rnd({Mean:'3',Variance:'4',SampleTime:'0.01'},200,'0.01'),n=y.length,mu=y.reduce((a,b)=>a+b)/n,v=y.reduce((a,b)=>a+(b-mu)**2,0)/n,in1=y.filter(x=>Math.abs(x-mu)<2).length/n;
  out.push(['Random Number: mean, variance, normal shape',Math.abs(mu-3)<0.06&&Math.abs(v-4)<0.2&&Math.abs(in1-0.683)<0.015?'PASS':'FAIL',`mean ${mu.toFixed(3)}, variance ${v.toFixed(3)}, ${(in1*100).toFixed(1)} % within one σ`]);
  const h=rnd({SampleTime:'0.1'},1,'0.01');out.push(['Random Number: held between samples',new Set(h).size===11&&h.slice(0,10).every(x=>x===h[0])?'PASS':'FAIL',`${new Set(h).size} values in 1 s at Ts = 0.1`]);
  const a=rnd({Seed:'1'},5).join(),b=rnd({Seed:'1'},5).join(),c=rnd({Seed:'2'},5).join();out.push(['Random Number: repeatable by seed',a===b&&a!==c?'PASS':'FAIL','same seed same sequence, other seed other sequence']);}
 catch(e){out.push(['Random Number','FAIL','error: '+e.message]);}}
// 20 Automatic step size, sample times and pulses
function maxErr(name,m,sc,f,tol){try{const d=simulate(m).scopes[sc.id];let e=0;d.t.forEach((t,i)=>{e=Math.max(e,Math.abs(d.ys[0][i]-f(t)));});
  out.push([name,e<=tol?'PASS':'FAIL',`max error ${e.toExponential(2)}, ${d.t.length-1} steps`]);}catch(e){out.push([name,'FAIL','error: '+e.message]);}}
// Lightly damped second-order system: the automatic step must follow ωn, not only 2ζωn
for(const w of [100,300,1000]){const z=0.01,wd=w*Math.sqrt(1-z*z),m=mk(10);const c=add(m,'Step',{Time:'0'}),f=add(m,'TransferFcn',{Numerator:`[${w*w}]`,Denominator:`[1 ${2*z*w} ${w*w}]`}),s=add(m,'Scope');wire(m,c,f);wire(m,f,s);
 maxErr(`Auto step: resonance at ${w} rad/s`,m,s,t=>1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t)),1e-2);}
// The same when the fast mode exists only in the closed loop: x'' = −300²·x, x(0) = 1, built from two integrators.
// With 0.2 rad per step, Runge–Kutta lags by 0.2⁴/120 of the phase: 0.04 rad after 3000 rad, hence the tolerance
{const m=mk(10);const g=add(m,'Gain',{Gain:'-300^2'}),v=add(m,'Integrator'),x=add(m,'Integrator',{InitialCondition:'1'}),s=add(m,'Scope');wire(m,g,v);wire(m,v,x);wire(m,x,g);wire(m,x,s);
 maxErr('Auto step: oscillator built from integrators',m,s,t=>Math.cos(300*t),4.5e-2);}
// 100 Hz PWM, 30 % duty: its integral after 10 s is 3
{const m=mk(10);const c=add(m,'Pulse',{Period:'0.01',PulseWidth:'30'}),i=add(m,'Integrator'),s=add(m,'Scope');wire(m,c,i);wire(m,i,s);check('Auto step: 100 Hz PWM average',m,s,[[5,1.5],[10,3]],1e-3);}
{const m=mk(5,'','0.01');const c=add(m,'Pulse',{Period:'0.1',PulseWidth:'20'}),s=add(m,'Scope');wire(m,c,s);maxErr('Pulse edges fall on the right step',m,s,t=>Math.round(t*100)%10<2?1:0,0);}
// Two sample times: both must be hit, although neither is a multiple of the other
{const m=mk(1000);const c=add(m,'Clock'),a=add(m,'ZOH',{SampleTime:'0.2'}),b=add(m,'ZOH',{SampleTime:'0.3'}),s=add(m,'Scope',{NumInputPorts:'2'});wire(m,c,a);wire(m,c,b);wire(m,a,s,0);wire(m,b,s,1);
 check('Auto step: sample times 0.2 and 0.3',m,s,[[0.3,0.2,0],[0.3,0.3,1],[0.5,0.4,0],[0.5,0.3,1],[900.1,900,0],[900.1,900,1]],1e-6);}
// Ts = 0.05 with step 0.02: every period is sampled, at the next step, and a warning is given
{const m=mk(1,'','0.02');const c=add(m,'Clock'),z=add(m,'ZOH',{SampleTime:'0.05'}),s=add(m,'Scope');wire(m,c,z);wire(m,z,s);const r=simulate(m),v=[...new Set(r.scopes[s.id].ys[0].map(x=>+x.toFixed(3)))].slice(0,5).join(' ');
 out.push(['Sample time not a multiple of the step',v==='0 0.06 0.1 0.16 0.2'&&r.warns.length===1?'PASS':'FAIL',`samples at ${v}; ${r.warns.map(w=>w.msg).join('; ')}`]);}
pid('PID: I only, ideal form',{Controller:'I',Form:'Ideal',P:'2',I:'0.5'},t=>t);
// 21 Simulink import: settings without an equivalent are reported, extra inputs make a block unsupported
{const imp=(bt,ps,extra)=>buildFromSystem(parseXml(`<System><Block BlockType="${bt}" Name="X" SID="1">${extra||''}${Object.entries(ps).map(([k,v])=>`<P Name="${k}">${v}</P>`).join('')}</Block></System>`).documentElement,{},null,'x.slx');
 const t=(name,r,ok)=>out.push([name,ok(r)?'PASS':'FAIL',r.unknown.length?'unsupported: '+r.model.blocks[0].p.BlockType:r.notes.map(n=>n[1]).join('; ')||'no notes']);
 const pidRef={SourceBlock:'slpidlib/PID Controller',SourceType:'PID 1dof'};
 t('Import: plain Integrator',imp('Integrator',{Ports:'[1, 1]'}),r=>!r.unknown.length&&!r.notes.length);
 t('Import: limited Integrator',imp('Integrator',{LimitOutput:'on',UpperSaturationLimit:'5',LowerSaturationLimit:'0'}),r=>/0 to 5/.test(r.notes[0]));
 t('Import: Integrator with reset',imp('Integrator',{ExternalReset:'rising',Ports:'[2, 1]'}),r=>r.unknown.length===1);
 t('Import: Integrator with reset (PortCounts)',imp('Integrator',{ExternalReset:'rising'},'<PortCounts in="2" out="1"/>'),r=>r.unknown.length===1&&r.model.blocks[0].ports[0]===2);
 t('Import: Random Number',imp('RandomNumber',{Variance:'0.2',SampleTime:'0.05'}),r=>r.model.blocks[0].type==='RandomNumber'&&r.model.blocks[0].p.Variance==='0.2');
 t('Import: PID integrator limit divided by I',imp('Reference',{...pidRef,I:'4',LimitIntegrator:'on',UpperIntegratorSaturationLimit:'2',LowerIntegratorSaturationLimit:'-inf'}),r=>evalParam(r.model.blocks[0].p.IntegratorUpperLimit,{})===0.5&&r.model.blocks[0].p.IntegratorLowerLimit==='-inf');
 t('Import: ZOH without a sample time means 1',imp('ZeroOrderHold',{}),r=>r.model.blocks[0].p.SampleTime==='1');
 {const m=emptyModel();m.blocks=[['sign(u)*pow(abs(u),2)','A'],['mod(u,2)+t','B']].map(([Expr,name],i)=>({id:'f'+i,type:'Fcn',name,x:0,y:i*60,w:60,h:34,p:{Expr}}));
  const S=slxSystem(m,{});out.push(['Export: Fcn expressions',S.xml.includes('sgn(u)*power(abs(u),2)')&&S.notes.length===1&&/mod, t/.test(S.notes[0][1])?'PASS':'FAIL',JSON.stringify(S.notes)]);}
 // Export: the workspace read back, and every built-in example rebuilt from its own system XML
 {const v={C:0.001,R:1000,den:[1,2,1]},w=parseMx(writeMx(v).buffer);out.push(['Export: model workspace',JSON.stringify(v)===JSON.stringify(w)?'PASS':'FAIL',JSON.stringify(w)]);}
 {const keep=model;let bad=[];for(const e of EXAMPLES){try{model=JSON.parse(JSON.stringify(e.m));
   const inst='<InstanceData>'+['Controller','Form','P','I','D','N','LimitIntegrator','UpperIntegratorSaturationLimit','LowerIntegratorSaturationLimit'].map(k=>`<P Name="${k}"></P>`).join('')+'</InstanceData>';
   const S=slxSystem(model,{pid:inst,pi:inst}),r=buildFromSystem(parseXml(S.xml).documentElement,S.ws,null,'x.slx').model;r.settings={...model.settings,ws:r.settings.ws};
   const a=Object.values(simulate(model).scopes),b=Object.values(simulate(r).scopes);if(!a.every((s,i)=>s.ys.every((y,k)=>y.every((v,j)=>Math.abs(v-b[i].ys[k][j])<1e-9))))bad.push(e.t);}catch(x){bad.push(e.t+': '+x.message);}}
  model=keep;out.push(['Export: examples give the same result after a round trip',bad.length?'FAIL':'PASS',bad.join('; ')||EXAMPLES.length+' models']);}
 t('Import: plain PID',imp('Reference',{...pidRef,Ports:'[1, 1]'}),r=>r.model.blocks[0].type==='PID'&&!r.notes.length);
 t('Import: discrete PID',imp('Reference',{...pidRef,TimeDomain:'Discrete-time',SampleTime:'0.1'}),r=>/discrete-time/.test(r.notes[0]));
 t('Import: 2DOF PID',imp('Reference',{SourceBlock:'slpidlib/PID Controller (2DOF)',SourceType:'PID 2dof'}),r=>r.unknown.length===1&&r.model.blocks[0].ports[0]===2);}
console.table(out.map(([test,result,details])=>({test,result,details})));
const passed=out.filter(r=>r[1]==='PASS').length;
console.log(`${passed} of ${out.length} tests passed`);
return `${passed} of ${out.length} tests passed`;
})();
