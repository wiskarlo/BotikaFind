import { useState } from "react";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { Header, TabBar, TopToast } from "./src/ui";
import LoginScreen from "./src/screens/LoginScreen";
import HomeScreen from "./src/screens/HomeScreen";
import SearchScreen from "./src/screens/SearchScreen";
import ScanScreen from "./src/screens/ScanScreen";
import HistoryScreen from "./src/screens/HistoryScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import OpeningSplash from "./src/components/OpeningSplash";

const Tab = createBottomTabNavigator();

export default function App() {
  const [user, setUser] = useState(null);
  const [splash, setSplash] = useState(null); 
  const [toast, setToast] = useState(null);

  const showToast = (title, message, type = "ok") => {
    setToast({ title, message, type, key: Date.now() });
  };

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setSplash({ mode: "login", name: loggedInUser?.name || "" });
  };

  const handleLogout = () => {
    setSplash({ mode: "logout", name: "" });
    setTimeout(() => {
      setUser(null);
    }, 450);
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={user && !splash ? "light" : "dark"} />
      <TopToast toast={toast} onHide={() => setToast(null)} />
      <View style={{ flex: 1 }}>
        {!user ? (
          <LoginScreen onLogin={handleLogin} />
        ) : (
          <NavigationContainer>
            <Tab.Navigator
              tabBar={(p) => <TabBar {...p} />}
              screenOptions={({ route }) => ({
                header: () => (route.name === "Scan" ? null : <Header />),
              })}
            >
              <Tab.Screen name="Home">
                {(props) => (
                  <HomeScreen {...props} user={user} showToast={showToast} />
                )}
              </Tab.Screen>
              <Tab.Screen name="Search" component={SearchScreen} />
              <Tab.Screen name="Scan">
                {(props) => (
                  <ScanScreen {...props} user={user} showToast={showToast} />
                )}
              </Tab.Screen>
              <Tab.Screen
                name="History"
                options={{
                  tabBarIcon: ({ color, size }) => (
                    <Ionicons name="time" size={size} color={color} />
                  ),
                }}
              >
                {(props) => <HistoryScreen {...props} user={user} />}
              </Tab.Screen>
              <Tab.Screen name="Profile">
                {(props) => (
                  <ProfileScreen
                    {...props}
                    user={user}
                    setUser={setUser}
                    showToast={showToast}
                    onLogout={handleLogout}
                  />
                )}
              </Tab.Screen>
            </Tab.Navigator>
          </NavigationContainer>
        )}

        {splash && (
          <OpeningSplash
            userName={splash.name}
            mode={splash.mode}
            onFinish={() => setSplash(null)}
          />
        )}
      </View>
    </SafeAreaProvider>
  );
}
