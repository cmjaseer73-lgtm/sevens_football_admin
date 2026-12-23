export const sections=s=>(s?.sections||'').split(',').map(x=>x.split(':')).filter(x=>x[1]).map(([n,c])=>({name:n.trim(),count:+c}));
export const capacity=s=>sections(s).reduce((a,x)=>a+x.count,0);
export const money=n=>'₹'+n.toLocaleString('en-IN');
export const live=db=>db.bookings.filter(b=>b.status!=='Cancelled');
export function info(db,m){
 const team=id=>db.teams.find(t=>t.id===id),stadium=db.stadiums.find(s=>s.id===m.stadiumId);
 const bs=live(db).filter(b=>b.matchId===m.id),booked=bs.reduce((a,b)=>a+b.seats.length,0);
 const manual=Object.keys(db.flags).filter(k=>k.startsWith(m.id+':')).length,total=capacity(stadium);
 return {title:`${team(m.homeId)?.name} vs ${team(m.awayId)?.name}`,stadium,total,booked,available:Math.max(0,total-booked-manual),revenue:bs.filter(b=>b.status!=='Pending').reduce((a,b)=>a+b.amount,0)};
}
export function csv(name,rows){
 if(!rows.length)return;
 const q=v=>`"${String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`;
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([[Object.keys(rows[0]),...rows.map(Object.values)].map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}));
 a.download=name+'.csv';a.click();
}

// name: [seat ID prefix, seats per row, maximum seats, default price]
export const STAND={'North Stand':['N',24,240,120],'South Stand':['S',24,240,120],'East Stand':['E',16,128,100],'West Stand':['W',16,128,100],'VIP Gallery':['V',18,90,300]};
export const seatIds=(name,count)=>Array.from({length:count},(_,i)=>`${STAND[name][0]}${Math.floor(i/STAND[name][1])+1}-${i%STAND[name][1]+1}`);
export const priceOf=(m,name)=>+m.prices?.[name]||STAND[name][3];
