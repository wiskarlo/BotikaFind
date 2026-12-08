import {useState} from 'react';
import {View,Text,TextInput,ScrollView} from 'react-native';
import {C,S} from '../theme';
import {medicines} from '../data';
export default function SearchScreen(){
 const [q,setQ]=useState('');
 const res=medicines.filter(m=>(m.brand+' '+m.generic).toLowerCase().includes(q.toLowerCase()));
 return(<ScrollView style={S.screen} contentContainerStyle={S.pad} keyboardShouldPersistTaps="handled">
  <TextInput style={S.input} placeholder="Search brand or generic" value={q} onChangeText={setQ}/>
  {!res.length&&<Text style={S.mut}>No match. Try Amoxil, Norvasc or Biogesic.</Text>}
  {res.map(m=><View key={m.brand}><Text style={[S.mut,{marginVertical:6}]}>Brand: {m.brand} ₱{m.brandPrice.toFixed(2)} per piece</Text>
   {m.options.map(([n,p])=><View key={n} style={S.card}><Text style={{fontWeight:'700'}}>{n}</Text>
    <View style={S.row}><Text>₱{p.toFixed(2)} per piece</Text><Text style={[S.pill,{backgroundColor:C.ok}]}>Save {Math.round(100-p/m.brandPrice*100)}%</Text></View>
    <Text style={S.mut}>FDA certified, PNDF listed</Text></View>)}</View>)}</ScrollView>);}
