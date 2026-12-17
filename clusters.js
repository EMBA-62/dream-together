// Three ways to run the Kansas City cluster. Same six shared applications in each. All numbers are invented.
// Each app is [name, load on a normal day, load when St. Louis is lost]. "Local" apps run only in Kansas City.
// Every app is promised 1.3 times its busiest expected load. Oversubscribed means more is promised than exists.
const SHARED=[["Web 1",30,60],["Web 2",25,50],["API",20,40],["Batch",35,35],["Database",30,45],["Cache",20,30]],LOCAL=[["Reports",30,30],["Email",25,25],["Testing",20,20]];
const KINDS={dedicated:{name:"Dedicated",servers:4,apps:SHARED},mixed:{name:"Mixed",servers:5,apps:SHARED.concat(LOCAL)},over:{name:"Mixed and oversubscribed",servers:4,apps:SHARED.concat(LOCAL)}};
const cLoads=(k,f)=>k.apps.map((a,i)=>[a[1]*f[i],a[2]*f[i]]);
function cTotals(k,a,L,s){const u=Array(k.servers).fill(0);for(let i=0;i<a.length;i++)u[a[i]]+=L[i][s];return u}
const cPeak=(k,a,L,s)=>Math.max(...cTotals(k,a,L,s));
const promised=k=>1.3*k.apps.reduce((t,a)=>t+Math.max(a[1],a[2]),0)/(k.servers*100);
const used=(k,s)=>k.apps.reduce((t,a)=>t+a[1+s],0)/(k.servers*100);
// One move or swap that most improves the score. look=0 sees only the normal day, look=1 rehearses losing St. Louis.
function improve(k,a,L,look){const n=a.length,sc=x=>[cPeak(k,x,L,look),cPeak(k,x,L,1-look)];let b=a,q=sc(a);const t=x=>{const p=sc(x);if(p[0]<q[0]-1e-6||(Math.abs(p[0]-q[0])<=1e-6&&look===1&&p[1]<q[1]-1e-6)){b=x;q=p}};
 for(let i=0;i<n;i++){for(let h=0;h<k.servers;h++)if(h!==a[i]){const x=a.slice();x[i]=h;t(x)}for(let j=i+1;j<n;j++)if(a[i]!==a[j]){const x=a.slice();x[i]=a[j];x[j]=a[i];t(x)}}return b}
// A scheduler's first placement: each app goes to the emptiest server, in the order the apps happen to arrive.
function arrive(k,L,r){const o=k.apps.map((_,i)=>i);for(let i=o.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}const a=[],u=Array(k.servers).fill(0);for(const i of o){let m=0;for(let h=1;h<k.servers;h++)if(u[h]<u[m]-1e-9)m=h;a[i]=m;u[m]+=L[i][0]}return a}
function settle(k,a,L,look){for(let n=0;n<40;n++){const b=improve(k,a,L,look);if(b===a)break;a=b}return a}
// The same random year for all three approaches. Returns the share of days losing St. Louis would overload a server.
function cYear(k,seed,speed=.02){const r=rng(seed);let f=k.apps.map(()=>1),L=cLoads(k,f);let sched=settle(k,arrive(k,L,r),L,0),pin=settle(k,sched,L,1),dream=pin;const bad=[0,0,0];
 for(let d=0;d<DAYS;d++){if(cPeak(k,sched,L,0)>80)sched=improve(k,sched,L,0);dream=improve(k,dream,L,1);f=drift(f,r,speed);L=cLoads(k,f);[sched,pin,dream].forEach((a,i)=>bad[i]+=cPeak(k,a,L,1)>100)}return bad.map(b=>b/DAYS)}
if(typeof module!=="undefined")module.exports={KINDS,cYear,promised,used,cLoads,cTotals,arrive,settle};
