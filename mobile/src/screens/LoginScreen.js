import {useState} from 'react';
import {View,Text,TextInput,TouchableOpacity,SafeAreaView,KeyboardAvoidingView,Platform} from 'react-native';
import {C,S,Logo} from '../theme';
export default function LoginScreen({onLogin}){
 const [id,setId]=useState(''),[pw,setPw]=useState(''),[err,setErr]=useState('');
 const submit=()=>{ // TODO: supabase.auth.signInWithPassword({email:id,password:pw})
  if(!id.trim()||!pw)return setErr('Enter your email or mobile number and password.');
  onLogin({name:'Juan Dela Cruz',email:id.trim()});};
 return(<SafeAreaView style={S.screen}><KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{flex:1,justifyContent:'center',padding:24}}>
  <View style={{alignItems:'center',marginBottom:24}}><Logo size={38}/>
   <Text style={{fontStyle:'italic',color:C.text2,marginTop:6}}>Gamot na abot-kaya, sigurado sa botika.</Text></View>
  <View style={{backgroundColor:C.green,borderRadius:14,padding:20}}>
   <Text style={{color:'#fff',fontSize:20,fontWeight:'700',textAlign:'center',marginBottom:14}}>Sign in</Text>
   <TextInput style={S.input} placeholder="Email or mobile number" autoCapitalize="none" value={id} onChangeText={setId}/>
   <TextInput style={S.input} placeholder="Password" secureTextEntry value={pw} onChangeText={setPw}/>
   {!!err&&<Text style={{color:'#FECACA',marginBottom:8}} accessibilityRole="alert">{err}</Text>}
   <TouchableOpacity style={[S.btn,{backgroundColor:C.sage}]} onPress={submit}><Text style={S.btnTx}>Log in</Text></TouchableOpacity></View>
 </KeyboardAvoidingView></SafeAreaView>);}
