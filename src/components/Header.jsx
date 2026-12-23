import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Bell,Menu} from 'lucide-react';
import {navigation} from './Sidebar';

export default function Header({user, notifications = [], onLogout, onMenuClick}) {
  const go = useNavigate();
  const [bell,setBell] = useState(false);
  const [query,setQuery] = useState('');
  const found = query ? navigation.filter(item=>item[1].toLowerCase().includes(query.toLowerCase())) : [];

  return <header className="relative flex items-center gap-2 border-b bg-white p-3">
    <button className="alt md:hidden" aria-label="Menu" onClick={onMenuClick}><Menu size={16}/></button>
    <div className="relative"><input className="inp w-36 sm:w-64" placeholder="Find a section" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<div className="card absolute z-20 w-full">{found.map(item=><button key={item[1]} className="block" onClick={()=>{go('/'+item[0]);setQuery('')}}>{item[1]}</button>)}{!found.length&&'No section found'}</div>}</div>
    <button className="alt ml-auto flex gap-1" aria-label="Notifications" onClick={()=>setBell(!bell)}><Bell size={16}/>{notifications.length}</button><span className="hidden text-sm sm:block">{user.email}</span><button className="alt" onClick={onLogout}>Log out</button>
    {bell&&<div className="card absolute right-3 top-14 z-20 max-h-80 w-72 overflow-auto shadow-xl">{notifications.map((note,index)=><p key={index} className="border-b py-1 text-sm">{note}</p>)}</div>}
  </header>;
}
