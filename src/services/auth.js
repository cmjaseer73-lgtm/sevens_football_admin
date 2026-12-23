// Demo only: real authentication and role checks must run on the server.
const KEY='sevens-session';
export const session=()=>{const s=JSON.parse(sessionStorage.getItem(KEY)||'null');return s&&s.expires>Date.now()&&s.role==='admin'?s:null};
export const login=(email,password)=>{if(email!=='admin@gmail.com'||password!=='123456')return false;sessionStorage.setItem(KEY,JSON.stringify({email,role:'admin',expires:Date.now()+36e5}));return true};
export const logout=()=>sessionStorage.removeItem(KEY);
