import {useState} from 'react';
import {View,Text,TextInput,TouchableOpacity,ScrollView,Image,Alert} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {C,S} from '../theme';
export default function ScanScreen(){
 const [uri,setUri]=useState(null),[chips,setChips]=useState([]);
 const capture=async(fromCamera)=>{
  const perm=fromCamera?await ImagePicker.requestCameraPermissionsAsync():await ImagePicker.requestMediaLibraryPermissionsAsync();
  if(!perm.granted)return Alert.alert('Permission needed','Please allow access to scan your prescription.');
  const r=await (fromCamera?ImagePicker.launchCameraAsync:ImagePicker.launchImageLibraryAsync)({quality:0.6});
  if(r.canceled)return;setUri(r.assets[0].uri);
  // TODO: upload r.assets[0].uri to Supabase Storage, call /api/scan-rx (Vision AI + PNDF fuzzy match), set chips from the JSON
  setChips([{n:'Amoxicillin',d:'500mg',q:'15'},{n:'Amlodipine',d:'5mg',q:'30'}]);};
 const edit=(i,k,v)=>setChips(chips.map((c,j)=>j===i?{...c,[k]:v}:c));
 return(<ScrollView style={S.screen} contentContainerStyle={S.pad} keyboardShouldPersistTaps="handled">
  <View style={{height:150,borderRadius:10,borderWidth:1.5,borderColor:C.green,backgroundColor:'#E7E1D0',alignItems:'center',justifyContent:'center',overflow:'hidden',marginBottom:12}}>
   {uri?<Image source={{uri}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>:<Text style={S.mut}>Prescription photo preview</Text>}</View>
  {!chips.length?<>
   <TouchableOpacity style={S.btn} onPress={()=>capture(true)}><Text style={S.btnTx}>Take photo and read it</Text></TouchableOpacity>
   <TouchableOpacity style={[S.btn,{backgroundColor:C.sage,marginTop:8}]} onPress={()=>capture(false)}><Text style={S.btnTx}>Choose from gallery</Text></TouchableOpacity>
   <Text style={[S.mut,{marginTop:8}]}>Hold the prescription flat in good light. You can fix anything we misread.</Text></>:<>
   <Text style={{fontWeight:'700'}}>Check what we read</Text><Text style={[S.mut,{marginBottom:8}]}>Correct any wrong name, dose or quantity.</Text>
   {chips.map((c,i)=><View key={i} style={S.card}>
    <TextInput style={S.input} value={c.n} onChangeText={v=>edit(i,'n',v)} accessibilityLabel="Drug name"/>
    <View style={{flexDirection:'row',gap:8}}><TextInput style={[S.input,{flex:1,marginBottom:0}]} value={c.d} onChangeText={v=>edit(i,'d',v)} accessibilityLabel="Dosage"/>
     <TextInput style={[S.input,{width:80,marginBottom:0}]} value={c.q} keyboardType="number-pad" onChangeText={v=>edit(i,'q',v)} accessibilityLabel="Quantity"/></View></View>)}
   <TouchableOpacity style={S.btn} onPress={()=>{setChips([]);setUri(null);Alert.alert('Sent','Your prescription is with a licensed pharmacist for review.')}}><Text style={S.btnTx}>Send for pharmacist review</Text></TouchableOpacity></>}
 </ScrollView>);}
