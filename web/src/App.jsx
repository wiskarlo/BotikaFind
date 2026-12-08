import {useState} from 'react';
import SignIn from './pages/SignIn';import RxQueue from './pages/RxQueue';
import Inventory from './pages/Inventory';import Analytics from './pages/Analytics';
import {initialQueue,initialInventory} from './data';
const tabs=[['queue','Rx queue',RxQueue],['inventory','Inventory manager',Inventory],['analytics','Analytics',Analytics]];
export default function App(){
 const [user,setUser]=useState(null),[tab,setTab]=useState('queue');
 const [queue,setQueue]=useState(initialQueue),[inv,setInv]=useState(initialInventory);
 if(!user)return <SignIn onSignIn={setUser}/>;
 const Page=tabs.find(t=>t[0]===tab)[2];
 return(<div className="web">
  <header><span className="logo">botika<b>find</b></span>
   <div style={{textAlign:'right',fontSize:12}}><b>{user.email}</b><br/>RPh #{user.prc}<br/>
   <a href="#" style={{color:'var(--tan)'}} onClick={e=>{e.preventDefault();setUser(null)}}>Sign out</a></div></header>
  <nav>{tabs.map(([k,l])=><button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{l}</button>)}</nav>
  <main><Page queue={queue} setQueue={setQueue} inv={inv} setInv={setInv} user={user}/></main></div>);}
