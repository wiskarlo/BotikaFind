import {demand} from '../data';
export default function Analytics(){return(<><h3>Most searched in Barangay Sta. Lucia this week</h3>
 <div style={{marginTop:12}}>{demand.map(([n,v])=><div key={n} className="row" style={{marginBottom:8}}>
  <span style={{width:160}}>{n}</span><div style={{flex:1}}><div className="bar" style={{width:`${v*2}%`}}/></div><b>{v}</b></div>)}</div>
 <p className="mut">Frequently searched items that are out of stock here are good restock candidates.</p></>);}
