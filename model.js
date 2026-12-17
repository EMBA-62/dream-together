// Six applications on three servers in Kansas City. Each has a normal-day load and a load when St. Louis is lost.
// All numbers are invented. Same rules as dream_model.py.
const APPS=[["Web 1",30,60],["Web 2",25,50],["API",20,40],["Batch",35,35],["Database",30,45],["Cache",20,30]],SERVERS=3,DAYS=365;
const ALL=[];for(let n=0;n<SERVERS**6;n++){const a=[];let k=n;for(let i=0;i<6;i++){a.push(k%SERVERS);k=Math.floor(k/SERVERS)}ALL.push(a)}
function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function bell(r){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}
const loads=f=>APPS.map((a,i)=>[a[1]*f[i],a[2]*f[i]]);
function totals(a,L,s){const u=Array(SERVERS).fill(0);a.forEach((h,i)=>u[h]+=L[i][s]);return u}
const peak=(a,L,s)=>Math.max(...totals(a,L,s));
const bestPossible=(L,s)=>{let m=1e9;for(const a of ALL){const p=peak(a,L,s);if(p<m)m=p}return m};
function drift(f,r,speed){return f.map(x=>Math.min(1.5,Math.max(.6,x*(1+speed*bell(r)))))}
function nearby(a){const out=[a];for(let i=0;i<6;i++){for(let h=0;h<SERVERS;h++)if(h!==a[i]){const b=a.slice();b[i]=h;out.push(b)}for(let j=i+1;j<6;j++)if(a[i]!==a[j]){const b=a.slice();b[i]=a[j];b[j]=a[i];out.push(b)}}return out}
// One night's dream. Replay today with St. Louis lost, and make at most one move or swap if it helps.
function dreamNight(a,L){let best=a,k=[peak(a,L,1),peak(a,L,0)];for(const b of nearby(a)){const p=peak(b,L,1),q=peak(b,L,0);if(p<k[0]-1e-6||(Math.abs(p-k[0])<=1e-6&&q<k[1]-1e-6)){best=b;k=[p,q]}}return best}
if(typeof module!=="undefined")module.exports={APPS,ALL,DAYS,rng,loads,peak,totals,bestPossible,drift,dreamNight};
