const ZONE='Europe/Stockholm';
const ORIGIN='https://karlfredrikkling.github.io';
const names=new Set(['Mamma','Pappa','Emil','Boende']);
const slots=new Set(['morning','evening']);
function dateKey(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
function validDate(date){if(typeof date!=='string'||!/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.test(date))return false;const d=new Date(date+'T12:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===date}
function cors(){return {'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};}
function json(value,status=200){return Response.json(value,{status,headers:cors()})}
async function state(db,date){
 const {results}=await db.prepare('SELECT slot,person,at,revision,undone_at FROM acknowledgments WHERE day=?').bind(date).all();
 const out={date,morning:null,evening:null};for(const r of results){out[r.slot]={person:r.person,at:r.at,revision:r.revision,undoneAt:r.undone_at}}return out;
}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname!=='/api/day')return json({error:'Not found'},404);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors()});
 if(!env.SHARED_KEY||req.headers.get('Authorization')!=='Bearer '+env.SHARED_KEY)return json({error:'Unauthorized'},401);
 try{
 const now=new Date(),today=dateKey(now),date=url.searchParams.get('date')||today;
 if(!validDate(date))return json({error:'Invalid date'},400);
 if(req.method==='GET')return json(await state(env.DB,date));
 if(req.method==='POST'){
 const body=await req.json();
 if(body.date!==date||date>today||!slots.has(body.slot)||!['ack','undo'].includes(body.action)||!(body.expectedRevision===null||typeof body.expectedRevision==='string'))return json({error:'Invalid request'},400);
 const revision=crypto.randomUUID(),at=now.toISOString();let res;
 if(body.action==='ack'){
 if(!names.has(body.person))return json({error:'Invalid person'},400);
 if(body.expectedRevision===null){
 res=await env.DB.prepare('INSERT INTO acknowledgments(day,slot,person,at,revision,undone_at) VALUES (?,?,?,?,?,NULL) ON CONFLICT(day,slot) DO NOTHING').bind(date,body.slot,body.person,at,revision).run();
 }else{
 res=await env.DB.prepare('UPDATE acknowledgments SET person=?,at=?,revision=?,undone_at=NULL WHERE day=? AND slot=? AND revision=? AND undone_at IS NOT NULL').bind(body.person,at,revision,date,body.slot,body.expectedRevision).run();
 }
 }else{
 if(!body.expectedRevision)return json({error:'Missing revision'},400);
 res=await env.DB.prepare('UPDATE acknowledgments SET undone_at=?,revision=? WHERE day=? AND slot=? AND revision=? AND undone_at IS NULL').bind(at,revision,date,body.slot,body.expectedRevision).run();
 }
 return json({...await state(env.DB,date),conflict:res.meta.changes===0});
 }
 return json({error:'Method not allowed'},405);
 }catch{return json({error:'Unable to verify status'},503)}
}};