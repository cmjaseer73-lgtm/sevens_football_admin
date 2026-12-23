import {useState} from 'react';
import {Navigate,Outlet,useLocation,useNavigate} from 'react-router-dom';
import {session,logout} from '../services/auth';
import {useStore} from '../hooks/useStore';
import {info} from '../utils';
import Modal from '../components/Modal';
import Sidebar,{navigation} from '../components/Sidebar';
import Header from '../components/Header';
export default function Layout(){
 const {db}=useStore(),{pathname}=useLocation(),go=useNavigate(),[menu,setMenu]=useState(false),[confirmLogout,setConfirmLogout]=useState(false);
 const user=session();
 if(!user)return <Navigate to="/login" replace/>;
 const notes=[...db.matches.filter(m=>m.status==='Upcoming').flatMap(m=>{const i=info(db,m);return [`Upcoming: ${i.title} on ${m.date}`,...(i.available<i.total*.15?[`Low availability: ${i.title}, ${i.available} left`]:[])]}),...db.logs.slice(0,5).map(l=>l.text),...db.bookings.slice(-3).map(b=>`${b.status==='Cancelled'?'Cancellation':b.status==='Pending'?'New booking':'Payment received'}: ${b.id}`)];
 const title=navigation.find(n=>'/'+n[0]===pathname)?.[1];
 return <div className="min-h-screen md:pl-52">
  <Sidebar isOpen={menu} onNavigate={()=>setMenu(false)}/>
  <Header user={user} notifications={notes} onMenuClick={()=>setMenu(!menu)} onLogout={()=>setConfirmLogout(true)}/>
  <main className="p-4"><h1 className="mb-4 text-2xl font-bold">{title}</h1><Outlet/></main>
  {confirmLogout&&<Modal title="Confirm logout" onClose={()=>setConfirmLogout(false)}>
   <p className="mb-5 text-sm text-slate-600">Are you sure you want to log out?</p>
   <div className="flex justify-end gap-2">
    <button className="alt" onClick={()=>setConfirmLogout(false)}>Cancel</button>
    <button className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700" onClick={()=>{logout();setConfirmLogout(false);go('/login')}}>Log out</button>
   </div>
  </Modal>}</div>;
}
