import { useEffect, useRef } from "react";
import { Animated, Image, Modal, StyleSheet, Text, View } from "react-native";
import { C } from "../theme";

export default function OpeningSplash({ userName, mode = "login", onFinish }) {
  const overlayOpacity = useRef(new Animated.Value(1)).current;
  const overlayTranslateY = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.72)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const barScaleX = useRef(new Animated.Value(0)).current;

  const isLogout = mode === "logout";
  const firstName = userName ? userName.split(" ")[0] : "";

  useEffect(() => {
    Animated.sequence([

      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 75,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(barScaleX, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(overlayTranslateY, {
          toValue: -28,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      if (onFinish) onFinish();
    });
  }, []);

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.overlay,
          {
            opacity: overlayOpacity,
            transform: [{ translateY: overlayTranslateY }],
          },
        ]}
      >
        <Animated.View
          style={{
            alignItems: "center",
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          }}
        >
          <Image
            source={require("../../assets/logo-full.png")}
            style={{ width: 175, height: 158 }}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View
          style={{ alignItems: "center", opacity: textOpacity, marginTop: 18 }}
        >
          {!isLogout && (
            <>
              <Text style={styles.welcome}>
                Mabuhay{firstName ? `, ${firstName}` : ""}!
              </Text>
              <Text style={styles.tagline}>
                Gamot na abot-kaya, sigurado sa botika.
              </Text>
            </>
          )}

          <View style={styles.track}>
            <Animated.View
              style={[
                styles.fill,
                {
                  transform: [
                    {
                      translateX: barScaleX.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-90, 0],
                      }),
                    },
                    { scaleX: barScaleX },
                  ],
                },
              ]}
            />
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    width: "100%",
    height: "100%",
    backgroundColor: C.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  welcome: {
    fontSize: 20,
    fontWeight: "800",
    color: C.green,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 13,
    fontStyle: "italic",
    fontWeight: "600",
    color: C.text2,
    marginBottom: 20,
  },
  track: {
    width: 180,
    height: 5,
    borderRadius: 99,
    backgroundColor: "#E4DEC9",
    overflow: "hidden",
  },
  fill: {
    width: 180,
    height: 5,
    borderRadius: 99,
    backgroundColor: C.green,
  },
});
