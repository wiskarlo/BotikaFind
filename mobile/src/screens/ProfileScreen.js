import {View,Text,TouchableOpacity,ScrollView} from 'react-native';
import {C,S} from '../theme';
const Row=({k,v})=><View style={[S.card,S.row]}><Text>{k}</Text><Text style={{fontWeight:'600'}}>{v}</Text></View>;
export default function ProfileScreen({user,onLogout}){
 return(<ScrollView style={S.screen} contentContainerStyle={S.pad}>
  <View style={{alignItems:'center',marginBottom:16}}><View style={{width:72,height:72,borderRadius:36,backgroundColor:C.green,marginBottom:8}}/>
   <Text style={S.h}>{user.name}</Text><Text style={S.mut}>{user.email}</Text></View>
  <Row k="Mobile no." v="+63 917 123 4567"/><Row k="Address" v="Makati City"/><Row k="Senior / PWD ID" v="Optional"/>
  <TouchableOpacity style={[S.btn,{marginTop:8}]} onPress={onLogout}><Text style={S.btnTx}>Log out</Text></TouchableOpacity></ScrollView>);}
