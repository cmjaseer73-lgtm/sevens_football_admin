import {createContext,useContext,useState,useEffect} from 'react';
import {load,save} from '../services/db';
const Ctx=createContext();
export const useStore=()=>useContext(Ctx);
export function Store({children}){
 const [db,setDb]=useState(load),[toast,setToast]=useState();
 const notify=(text,bad)=>{setToast({text,bad});setTimeout(()=>setToast(),3000)};
 useEffect(()=>{try{save(db)}catch{notify('Storage is full. Use smaller logos.',true)}},[db]);
 useEffect(()=>{const sync=()=>setDb(load());addEventListener('storage',sync);return()=>removeEventListener('storage',sync)},[]);
 const update=(patch,log)=>{setDb(d=>({...d,...patch,logs:[{text:log,at:new Date().toLocaleString()},...d.logs].slice(0,100)}));notify(log)};
 return <Ctx.Provider value={{db,update,notify}}>{children}{toast&&<div role="status" className={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-2 text-white shadow-lg ${toast.bad?'bg-red-600':'bg-emerald-600'}`}>{toast.text}</div>}</Ctx.Provider>;
}
