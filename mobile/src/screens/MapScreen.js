import {useState} from 'react';
import {View,Text,TouchableOpacity,ScrollView,Alert} from 'react-native';
import {C,S,stockColor,stockLabel} from '../theme';
import {pharmacies} from '../data';
export default function MapScreen(){
 const [r,setR]=useState(5);
 return(<ScrollView style={S.screen} contentContainerStyle={S.pad}>
  <View style={{flexDirection:'row',gap:6,marginBottom:10}}>{[1,3,5].map(k=><TouchableOpacity key={k} onPress={()=>setR(k)}
   style={{flex:1,padding:9,alignItems:'center',borderRadius:10,borderWidth:1.5,borderColor:C.green,backgroundColor:r===k?C.green:'#fff'}}>
   <Text style={{color:r===k?'#fff':C.green,fontWeight:'700'}}>{k} km</Text></TouchableOpacity>)}</View>
  {/* TODO: replace with react-native-maps <MapView> and a <Marker> per pharmacy (use PostGIS ST_DWithin results) */}
  <View style={{height:160,borderRadius:10,backgroundColor:'#CFE3D4',alignItems:'center',justifyContent:'center',marginBottom:12}}><Text style={S.mut}>Map: nearby botikas</Text></View>
  {pharmacies.filter(p=>p.km<=r).map(p=><View key={p.name} style={S.card}>
   <View style={S.row}><Text style={{fontWeight:'700',flex:1}}>{p.name}</Text><Text style={[S.pill,{backgroundColor:stockColor(p.stock)}]}>{stockLabel(p.stock)}</Text></View>
   <View style={[S.row,{marginTop:6}]}><Text style={S.mut}>{p.km} km away</Text>
    {p.stock!=='Out'&&<TouchableOpacity style={S.btn} onPress={()=>Alert.alert('Reserved','Waiting for pharmacist review.')}><Text style={S.btnTx}>Reserve</Text></TouchableOpacity>}</View></View>)}
 </ScrollView>);}
