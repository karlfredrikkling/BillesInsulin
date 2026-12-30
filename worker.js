const ZONE='Europe/Stockholm';
const ORIGIN='https://karlfredrikkling.github.io';
const names=new Set(['Mamma','Pappa','Emil','Boende']);
const slots=new Set(['morning','evening']);
function dateKey(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
function cors(){return {'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};}
function json(value,status=200){return Response.json(value,{status,headers:cors()})}
async function state(db,date){
 const {results}=await db.prepare('SELECT slot,person,at FROM today WHERE day=?').bind(date).all();
 const out={date,morning:null,evening:null};for(const r of results){out[r.slot]={person:r.person,at:r.at}}return out;
}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname!=='/api/today')return json({error:'Not found'},404);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors()});
 if(!env.SHARED_KEY||req.headers.get('Authorization')!=='Bearer '+env.SHARED_KEY)return json({error:'Unauthorized'},401);
 try{
 const now=new Date(),date=dateKey(now);
 if(req.method==='GET'){
 await env.DB.prepare('DELETE FROM today WHERE day < ?').bind(date).run();
 return json(await state(env.DB,date));
 }
 if(req.method==='POST'){
 const body=await req.json();
 if(!slots.has(body.slot)||!names.has(body.person)||typeof body.date!=='string')return json({error:'Invalid request'},400);
 if(body.date!==date)return json({...await state(env.DB,date),dateChanged:true});
 // Each slot has a unique key. A repeat on the same day never overwrites the first acknowledgement.
 const res=await env.DB.prepare('INSERT INTO today(slot,day,person,at) VALUES (?,?,?,?) ON CONFLICT(slot) DO UPDATE SET day=excluded.day,person=excluded.person,at=excluded.at WHERE today.day < excluded.day').bind(body.slot,date,body.person,now.toISOString()).run();
 await env.DB.prepare('DELETE FROM today WHERE day < ?').bind(date).run();
 return json({...await state(env.DB,date),alreadyRecorded:res.meta.changes===0});
 }
 return json({error:'Method not allowed'},405);
 }catch{return json({error:'Unable to verify status'},503)}
}};