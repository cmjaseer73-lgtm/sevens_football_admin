import {STAND,seatIds} from '../utils';
const day=n=>new Date(Date.now()+n*864e5).toLocaleDateString('en-CA');
const names=['Royal Strikers','Malabar United','Town Challengers','Coastal FC'];
const prices=Object.fromEntries(Object.entries(STAND).map(([n,v])=>[n,v[3]]));
const all=Object.entries(STAND).map(([n,v])=>`${n}:${v[2]}`).join(', ');
export default function seed(){
 const teams=names.map((name,i)=>({id:'T'+(i+1),name,location:['Thrissur','Malappuram','Kozhikode','Kannur'][i],description:'Sevens side',contact:'900000000'+i,logo:''}));
 const stadiums=[{id:'S1',name:'Municipal Ground',location:'Thrissur',sections:all},{id:'S2',name:'Fort Maidan',location:'Malappuram',sections:all}];
 const matches=[[0,1,'S1',3,'Upcoming'],[2,3,'S2',0,'Live'],[1,2,'S1',-6,'Completed'],[3,0,'S2',9,'Upcoming']].map(([h,a,s,d,status],i)=>({id:'M'+(i+1),homeId:teams[h].id,awayId:teams[a].id,stadiumId:s,date:day(d),time:'19:30',status,prices:{...prices}}));
 const customers=['Anil Kumar','Fathima Rahman','Joseph Mathew','Meera Nair','Shameer Ali'].map((name,i)=>({id:'C'+(i+1),name,email:name.split(' ')[0].toLowerCase()+'@example.com',phone:'98470000'+(10+i),registered:day(-60+i*9),status:'Active'}));
 const bookings=Array.from({length:18},(_,i)=>{const n=1+i%3,sec=i%5?'North Stand':'VIP Gallery';return {id:'BK'+(1001+i),customerId:'C'+(1+i%5),matchId:'M'+(1+i%4),seats:seatIds(sec,60).slice(Math.floor(i/4)*3,Math.floor(i/4)*3+n),amount:n*prices[sec],date:day(-(i*2)%30),status:['Confirmed','Confirmed','Pending','Used','Confirmed','Cancelled'][i%6]}});
 return {teams,stadiums,matches,customers,bookings,flags:{},logs:[]};
}
