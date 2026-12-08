import {View,Text,TouchableOpacity,ScrollView} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {C,S} from '../theme';
const tiles=[['Search','search'],['Scan Rx','scan'],['Maps','location'],['Profile','person']];
export default function HomeScreen({navigation}){
 return(<ScrollView style={S.screen} contentContainerStyle={S.pad}>
  <Text style={S.h}>Welcome back, Juan</Text><Text style={S.mut}>Gamot na abot-kaya, sigurado sa botika.</Text>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:10,marginVertical:14}}>
   {tiles.map(([n,i])=><TouchableOpacity key={n} onPress={()=>navigation.navigate(n)} style={{width:'48%',alignItems:'center',paddingVertical:22,borderWidth:1.5,borderColor:C.green,borderRadius:12}}>
    <Ionicons name={i} size={30} color={C.green}/><Text style={{fontWeight:'700',color:C.green,marginTop:6}}>{n.toUpperCase()}</Text></TouchableOpacity>)}</View>
  <View style={S.card}><Text style={{fontWeight:'700'}}>Reservation tracker</Text>
   <View style={[S.row,{marginTop:6}]}><Text>Amoxicillin 500mg × 15</Text><Text style={[S.pill,{backgroundColor:C.sage}]}>Pending review</Text></View>
   <Text style={S.mut}>Stock held for 1h 52m</Text></View></ScrollView>);}
