import {useNavigate} from 'react-router-dom';
import {login} from '../services/auth';
import {useStore} from '../hooks/useStore';
import loginBg from "../assets/sevens-2.jpg";
export default function Login(){
 const go=useNavigate(),{notify}=useStore();
 const submit=e=>{e.preventDefault();const f=new FormData(e.target);login(f.get('email'),f.get('password'))?go('/'):notify('Wrong email or password',true)};
 return <div className="relative grid min-h-screen place-items-center bg-cover bg-center p-4" style={{backgroundImage:`url(${loginBg})`}}><div className="absolute inset-0 bg-slate-900/30"/><form onSubmit={submit} className="border border-gray-400 rounded-2xl relative z-10 grid w-full max-w-md gap-3 p-5 space-y-4 bg-white/0 shadow-xl backdrop-blur-sm"><h1 className="text-2xl text-white font-bold text-center">Login</h1><input className="inp py-2.5 outline-none text-[16px]" name="email" type="email" placeholder="Email" required/><input className="inp py-2.5 outline-none text-[16px]" name="password" type="password" placeholder="Password" required/><button className="btn py-2.5">Log in</button><p className="text-[15px] text-white">Demo: admin@gmail.com / 123456</p></form></div>;
}