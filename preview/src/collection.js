// Only store discovered species IDs on this browser; no account, analytics or server.
export const COLLECTION_KEY='forest-explorer:discovered:v1';
export function createCollection(ids,storage){
 const known=new Set(ids),discovered=new Set();
 try{
  if(storage===undefined)storage=globalThis.localStorage;
  const saved=JSON.parse(storage?.getItem(COLLECTION_KEY)??'[]');
  if(Array.isArray(saved))for(const id of saved)if(known.has(id))discovered.add(id);
 }catch{/* Private mode or invalid saved data: start clean. */}
 return {
  ids:()=>[...discovered],
  clear(){
   discovered.clear();
   try{storage?.removeItem(COLLECTION_KEY);}catch{/* Reset the current session even when storage is blocked. */}
  },
  add(id){
   if(!known.has(id)||discovered.has(id))return false;
   discovered.add(id);
   try{storage?.setItem(COLLECTION_KEY,JSON.stringify([...discovered]));}catch{/* Continue for this session. */}
   return true;
  }
 };
}
