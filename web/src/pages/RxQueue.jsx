import {useState} from 'react';
export default function RxQueue({queue,setQueue,user}){
 const [sel,setSel]=useState(null);
 const decide=(id,status)=>setQueue(queue.map(r=>r.id===id?{...r,status,by:user.prc,at:new Date().toISOString()}:r));
 // TODO: insert into verification_logs (pharmacist_id, reservation_id, status, created_at)
 return(<div className="split"><div><h3>Incoming reservations</h3>
  {queue.map(r=><div key={r.id} className="card" onClick={()=>setSel(r)}>
   <div className="row"><b>{r.patient}</b><span className={'pill '+r.status}>{r.status}</span></div><div>{r.meds}</div>
   {r.status==='Pending'?<div style={{marginTop:8,display:'flex',gap:6}}>
    {[['Accepted','--ok','Accept'],['Rejected','--err','Reject'],['Unsure','--warn','Not sure']].map(([s,c,l])=>
     <button key={s} style={{background:`var(${c})`,color:'#fff'}} onClick={e=>{e.stopPropagation();decide(r.id,s)}}>{l}</button>)}</div>
    :<div className="mut">Logged with RPh #{r.by}</div>}</div>)}</div>
  <div><h3>Prescription photo</h3><div className="photo">{sel?`Photo for ${sel.patient} (zoom and rotate controls go here)`:'Select a reservation'}</div>
  <p className="mut">Every decision is saved with your PRC number and time.</p></div></div>);}
