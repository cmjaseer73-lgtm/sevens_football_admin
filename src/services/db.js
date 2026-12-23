// Swap these two functions for API calls when the shared backend exists.
import seed from '../data/seed';
const KEY='sevens-db-v2';
export const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||seed()}catch{return seed()}};
export const save=db=>localStorage.setItem(KEY,JSON.stringify(db));
