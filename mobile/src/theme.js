import {Text,StyleSheet} from 'react-native';
export const C={green:'#1E3B2F',sage:'#7F8C6A',tan:'#C8B48A',cream:'#F5F0E6',ok:'#2E7D32',warn:'#D97706',err:'#DC2626',text:'#18221D',text2:'#525E57'};
export const stockColor=s=>s==='In'?C.ok:s==='Low'?C.warn:C.err;
export const stockLabel=s=>s==='In'?'In stock':s==='Low'?'Low stock':'Out of stock';
export const Logo=({size=22})=>(<Text style={{fontSize:size,fontWeight:'800',color:C.sage}}>botika<Text style={{color:'#DDA460'}}>find</Text></Text>);
export const S=StyleSheet.create({
 screen:{flex:1,backgroundColor:C.cream},pad:{padding:16},
 card:{backgroundColor:'#fff',borderColor:C.green,borderWidth:1.5,borderRadius:12,padding:12,marginBottom:10},
 input:{backgroundColor:'#fff',borderColor:C.sage,borderWidth:1.5,borderRadius:10,padding:11,marginBottom:10,fontSize:15},
 btn:{backgroundColor:C.green,borderRadius:10,paddingVertical:12,paddingHorizontal:16,alignItems:'center'},
 btnTx:{color:C.cream,fontWeight:'700'},h:{fontSize:22,fontWeight:'700',color:C.text},mut:{color:C.text2,fontSize:12},
 row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},
 pill:{color:'#fff',fontSize:12,fontWeight:'600',paddingHorizontal:9,paddingVertical:2,borderRadius:99,overflow:'hidden'}});
