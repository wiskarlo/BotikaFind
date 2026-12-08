import {useState} from 'react';
import {StatusBar} from 'expo-status-bar';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Ionicons} from '@expo/vector-icons';
import {C,Logo} from './src/theme';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import ScanScreen from './src/screens/ScanScreen';
import MapScreen from './src/screens/MapScreen';
import ProfileScreen from './src/screens/ProfileScreen';
const Tab=createBottomTabNavigator();
const icons={Home:'home',Search:'search','Scan Rx':'scan',Maps:'location',Profile:'person'};
export default function App(){
 const [user,setUser]=useState(null);
 if(!user)return(<><StatusBar style="dark"/><LoginScreen onLogin={setUser}/></>);
 return(<NavigationContainer><StatusBar style="light"/>
  <Tab.Navigator screenOptions={({route})=>({headerStyle:{backgroundColor:C.green},headerTitle:()=><Logo/>,
   tabBarStyle:{backgroundColor:C.green},tabBarActiveTintColor:C.tan,tabBarInactiveTintColor:C.cream,
   tabBarIcon:({color,size})=><Ionicons name={icons[route.name]} size={size} color={color}/>})}>
   <Tab.Screen name="Home" component={HomeScreen}/><Tab.Screen name="Search" component={SearchScreen}/>
   <Tab.Screen name="Scan Rx" component={ScanScreen}/><Tab.Screen name="Maps" component={MapScreen}/>
   <Tab.Screen name="Profile">{()=><ProfileScreen user={user} onLogout={()=>setUser(null)}/>}</Tab.Screen>
  </Tab.Navigator></NavigationContainer>);}
