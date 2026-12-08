import {useState} from 'react';
export default function SignIn({onSignIn}){
 const [f,setF]=useState({email:'',password:'',prc:''}),[err,setErr]=useState('');
 const set=k=>e=>setF({...f,[k]:e.target.value});
 const submit=e=>{e.preventDefault();
  if(!/^\d{6,8}$/.test(f.prc.trim()))return setErr('Enter your 6 to 8 digit PRC license number.');
  // TODO: supabase.auth.signInWithPassword, then verify prc in pharmacist_profiles
  onSignIn({email:f.email,prc:f.prc.trim()});};
 return(<div className="login"><div className="side"><span className="logo">botika<b>find</b></span>
  <h2>Review prescriptions. Keep every dispense accountable.</h2>
  <p style={{margin:0,color:'var(--tan)'}}>Only licensed pharmacists and registered drugstore staff can sign in. Every approval is logged with your PRC number (RA 10918).</p></div>
  <form onSubmit={submit}><h2 style={{marginBottom:16}}>Sign in</h2>
  <label htmlFor="e">Email</label><input id="e" type="email" required value={f.email} onChange={set('email')}/>
  <label htmlFor="p">Password</label><input id="p" type="password" required value={f.password} onChange={set('password')}/>
  <label htmlFor="l">PRC license number</label><input id="l" inputMode="numeric" required value={f.prc} onChange={set('prc')}/>
  <div className="err" role="alert">{err}</div><button className="primary">Sign in</button></form></div>);}
