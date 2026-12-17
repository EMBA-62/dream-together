"""Does a nightly 'dream' beat a good day-one arrangement? Invented loads, rules fixed before any run.
Six applications, three servers in Kansas City, the backup for St. Louis, capacity 100 each. Each app's size drifts by a daily random walk
(2% a day, kept between 0.6x and 1.5x of day one). Day-one plan: best all-round arrangement on day one, never changed.
Normal-day scheduler: each night rebalances for the normal day only (one move or swap).
Dream: each night replays that day with St. Louis lost, and makes at most one move or swap if it helps.
Every plan is judged on the NEXT day's loads. Measure: share of days when losing St. Louis would overload a server."""
from itertools import product
import random, json, sys
BASE={"web-1":(30,60),"web-2":(25,50),"api":(20,40),"batch":(35,35),"db":(30,45),"cache":(20,30)}
N=list(BASE); H=3; DAYS=365
ALL=[a for a in product(range(H),repeat=6)]
def peak(a,load,s):
    u=[0]*H
    for i,h in enumerate(a): u[h]+=load[i][s]
    return max(u)
def near(a):
    yield a
    for i in range(6):
        for h in range(H):
            if h!=a[i]: yield a[:i]+(h,)+a[i+1:]
        for j in range(i+1,6):
            if a[i]!=a[j]: b=list(a); b[i],b[j]=b[j],b[i]; yield tuple(b)
def year(seed,keep=False):
    r=random.Random(seed); f=[1.0]*6
    ld=lambda:[(BASE[n][0]*x,BASE[n][1]*x) for n,x in zip(N,f)]
    L=ld(); b=[min(peak(a,L,s) for a in ALL) for s in (0,1)]
    day1=min(ALL,key=lambda a:max(peak(a,L,s)/b[s] for s in (0,1))); normal=dream=day1; rows=[]
    for d in range(DAYS):
        normal=min(near(normal),key=lambda a:(peak(a,L,0),a!=normal))
        dream=min(near(dream),key=lambda a:(round(peak(a,L,1),6),peak(a,L,0),a!=dream))
        f=[min(1.5,max(.6,x*(1+r.gauss(0,.02)))) for x in f]; L=ld()
        best=min(peak(a,L,1) for a in ALL) if keep or d%30==29 else None
        rows.append([peak(a,L,1) for a in(day1,normal,dream)]+[peak(a,L,0) for a in(day1,normal,dream)]+[best]+([[x for x in L],day1,dream] if keep else []))
    return rows
if __name__=="__main__":
    Y=200; R=[year(s) for s in range(Y)]
    for k,n in enumerate(("day-one plan","normal-day scheduler","dream")):
        print(f"{n:22} days at risk {sum(x[k]>100 for y in R for x in y)/Y/DAYS:6.1%}  avg busiest server if St. Louis lost {sum(x[k] for y in R for x in y)/Y/DAYS:6.1f}  normal day {sum(x[k+3] for y in R for x in y)/Y/DAYS:5.1f}")
    b=[x for y in R for x in y if x[6] is not None]
    print(f"impossible for ANY arrangement: {sum(x[6]>100 for x in b)/len(b):.1%}")
    w=[sum(x[2]>100 for x in y)<sum(x[0]>100 for x in y) for y in R]; t=[sum(x[2]>100 for x in y)==sum(x[0]>100 for x in y) for y in R]
    print("years dream better",sum(w),"tied",sum(t),"worse",Y-sum(w)-sum(t))
    for q in range(4): print("quarter",q+1,[f"{sum(x[k]>100 for y in R for x in y[q*91:(q+1)*91])/Y/91:.0%}" for k in (0,1,2)])
