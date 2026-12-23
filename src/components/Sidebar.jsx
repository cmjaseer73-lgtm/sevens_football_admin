import {NavLink} from 'react-router-dom';
import {LayoutDashboard,Calendar,Shield,Landmark,Armchair,Ticket,Users,IndianRupee,BarChart3,History} from 'lucide-react';

export const navigation = [['','Dashboard',LayoutDashboard],['matches','Matches',Calendar],['teams','Teams',Shield],['stadiums','Stadiums',Landmark],['seats','Seating',Armchair],['bookings','Bookings',Ticket],['customers','Customers',Users],['pricing','Pricing',IndianRupee],['reports','Reports',BarChart3],['activity','Activity',History]];

export default function Sidebar({isOpen = false, onNavigate}) {
  return <aside className={`${isOpen?'':'hidden'} fixed inset-y-0 left-0 z-30 w-52 overflow-auto bg-navy p-3 text-slate-300 md:block`}>
    <p className="mb-4 text-lg font-semibold text-white">Sevens Ops</p>
    {navigation.map(([path,label,Icon])=><NavLink key={path} to={'/'+path} end onClick={onNavigate} className={({isActive})=>`mb-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${isActive?'bg-blue-600 text-white':'hover:bg-white/10'}`}><Icon size={16}/>{label}</NavLink>)}
  </aside>;
}
