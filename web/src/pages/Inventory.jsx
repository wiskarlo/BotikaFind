import {STOCK_LABEL} from '../data';
export default function Inventory({inv,setInv}){
 const set=(id,stock)=>setInv(inv.map(m=>m.id===id?{...m,stock}:m));
 const csv=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{ // format: name,In|Low|Out
  const rows=t.trim().split('\n').slice(1).map((l,i)=>{const [name,stock]=l.split(',');return{id:Date.now()+i,name:name.trim(),stock:stock.trim()}});
  setInv(rows);});};
 return(<><div className="row" style={{marginBottom:10}}><h3>Branch stock</h3>
  <label className="primary" style={{padding:'9px 14px',borderRadius:10,cursor:'pointer'}}>Upload CSV<input type="file" accept=".csv" hidden onChange={csv}/></label></div>
  <table><thead><tr><th>Medicine</th><th>Status</th><th>Change</th></tr></thead><tbody>
  {inv.map(m=><tr key={m.id}><td>{m.name}</td><td><span className={'pill '+m.stock}>{STOCK_LABEL[m.stock]}</span></td>
   <td>{['In','Low','Out'].map(s=><button key={s} className={m.stock===s?'primary':''} style={{marginRight:4,border:'1.5px solid var(--g)',background:m.stock===s?undefined:'none'}} onClick={()=>set(m.id,s)}>{s}</button>)}</td></tr>)}
  </tbody></table></>);}
