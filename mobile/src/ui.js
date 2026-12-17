import { useEffect, useRef } from "react";
import { View, Text, Image, TouchableOpacity, Animated } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { C, shadow } from "./theme";

export const LogoText = ({ h = 26 }) => (
  <Image
    source={require("../assets/logo-text.png")}
    style={{ height: h, aspectRatio: 6.508 }}
    resizeMode="contain"
  />
);

export const LogoFull = ({ w = 200 }) => (
  <Image
    source={require("../assets/logo-full.png")}
    style={{ width: w, height: Math.round(w / 1.104) }}
    resizeMode="contain"
  />
);

export function TopToast({ toast, onHide }) {
  const { top } = useSafeAreaInsets();
  const slide = useRef(new Animated.Value(-140)).current;

  useEffect(() => {
    if (!toast) return;
    Animated.spring(slide, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 10,
    }).start();

    const t = setTimeout(() => {
      Animated.timing(slide, {
        toValue: -140,
        duration: 240,
        useNativeDriver: true,
      }).start(() => onHide && onHide());
    }, 3800);

    return () => clearTimeout(t);
  }, [toast?.key]);

  if (!toast) return null;
  const bg =
    toast.type === "warn" ? "#92400E" : toast.type === "err" ? C.err : C.green;

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: top + 8,
        left: 14,
        right: 14,
        zIndex: 9999,
        transform: [{ translateY: slide }],
        backgroundColor: bg,
        borderRadius: 18,
        padding: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderWidth: 1.5,
        borderColor: C.tan,
        ...shadow,
      }}
    >
      <Ionicons
        name={toast.type === "warn" ? "alert-circle" : "checkmark-circle"}
        size={26}
        color={C.tan}
      />
      <View style={{ flex: 1 }}>
        <Text style={{ color: "#fff", fontWeight: "800", fontSize: 13 }}>
          {toast.title}
        </Text>
        <Text style={{ color: C.cream, fontSize: 12, marginTop: 2 }}>
          {toast.message}
        </Text>
      </View>
      <TouchableOpacity onPress={onHide}>
        <Ionicons name="close" size={20} color={C.cream} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export function Header() {
  const { top } = useSafeAreaInsets();
  return (
    <View
      style={{
        backgroundColor: C.green,
        paddingTop: top + 10,
        paddingBottom: 16,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 26,
        borderBottomRightRadius: 26,
        ...shadow,
      }}
    >
      <LogoText />
    </View>
  );
}

const ICON = {
  Home: ["home", "home-outline"],
  Search: ["search", "search-outline"],
  Scan: ["scan", "scan"],
  History: ["time", "time-outline"],
  Profile: ["person", "person-outline"],
};

export function TabBar({ state, navigation }) {
  const { bottom } = useSafeAreaInsets();
  const dark = state.routes[state.index].name === "Scan"; 
  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingBottom: bottom + 8,
        backgroundColor: dark ? "#000" : C.bg,
      }}
    >
      <View style={{ height: 98, justifyContent: "flex-end" }}>
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 66,
            borderRadius: 33,
            backgroundColor: C.green,
            ...shadow,
          }}
        />
        <View
          style={{
            height: 98,
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "space-around",
          }}
        >
          {state.routes.map((r, i) => {
            const on = state.index === i,
              go = () => navigation.navigate(r.name),
              [a, b] = ICON[r.name] || ["ellipse", "ellipse-outline"];
            if (r.name === "Scan")
              return (
                <TouchableOpacity
                  key={r.key}
                  onPress={go}
                  accessibilityLabel="Scan prescription"
                  style={{
                    marginBottom: 20,
                    width: 70,
                    height: 70,
                    borderRadius: 35,
                    backgroundColor: C.tan,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 5,
                    borderColor: dark ? "#000" : C.bg,
                    ...shadow,
                  }}
                >
                  <Ionicons name="scan" size={32} color={C.green} />
                </TouchableOpacity>
              );
            return (
              <TouchableOpacity
                key={r.key}
                onPress={go}
                accessibilityLabel={r.name}
                style={{
                  height: 66,
                  width: 56,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name={on ? a : b}
                  size={26}
                  color={on ? C.tan : C.cream}
                />
                {on && (
                  <View
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 3,
                      backgroundColor: C.tan,
                      marginTop: 4,
                    }}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}
