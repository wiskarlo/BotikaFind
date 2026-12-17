import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { C, S } from "../theme";
import { LogoFull } from "../ui";
import { authUser } from "../api";

export default function LoginScreen({ onLogin }) {
  const [reg, setReg] = useState(false),
    [name, setName] = useState(""),
    [id, setId] = useState(""),
    [pw, setPw] = useState(""),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!id.trim() || !pw)
      return setErr("Enter your email and password.");
    setBusy(true);
    setErr("");
    try {
      const account = await authUser({
        isRegister: reg,
        name: name.trim(),
        email: id.trim(),
        password: pw,
      });
      onLogin(account);
    } catch (e) {
      setErr(e.message || "Could not connect to server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 28,
            paddingVertical: 24,
            alignItems: "center",
            flexGrow: 1,
            justifyContent: "center",
          }}
          keyboardShouldPersistTaps="handled"
        >
          <LogoFull w={175} />
          <Text
            style={{
              fontStyle: "italic",
              fontWeight: "700",
              color: C.text2,
              fontSize: 12.5,
              marginTop: 10,
              marginBottom: 22,
            }}
          >
            Gamot na abot-kaya, sigurado sa botika.
          </Text>

          <View
            style={{
              width: "100%",
              backgroundColor: C.green,
              borderRadius: 14,
              paddingHorizontal: 20,
              paddingTop: 34,
              paddingBottom: 38,
              gap: 20,
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontSize: 22,
                fontWeight: "800",
                textAlign: "center",
                letterSpacing: 0.8,
                marginBottom: 6,
              }}
            >
              {reg ? "CREATE ACCOUNT" : "SIGN IN"}
            </Text>

            {reg && (
              <TextInput
                style={[
                  S.input,
                  {
                    borderRadius: 10,
                    paddingVertical: 15,
                    paddingHorizontal: 14,
                  },
                ]}
                placeholder="Full name"
                placeholderTextColor={C.text2}
                value={name}
                onChangeText={setName}
              />
            )}

            <TextInput
              style={[
                S.input,
                {
                  borderRadius: 10,
                  paddingVertical: 15,
                  paddingHorizontal: 14,
                },
              ]}
              placeholder="Email Address"
              placeholderTextColor={C.text2}
              autoCapitalize="none"
              value={id}
              onChangeText={setId}
            />

            <View>
              <TextInput
                style={[
                  S.input,
                  {
                    borderRadius: 10,
                    paddingVertical: 15,
                    paddingHorizontal: 14,
                  },
                ]}
                placeholder="Password"
                placeholderTextColor={C.text2}
                secureTextEntry
                value={pw}
                onChangeText={setPw}
              />
              {!reg && (
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert(
                      "Forgot password",
                      "Contact your pharmacist or register a new account.",
                    )
                  }
                >
                  <Text
                    style={{
                      color: C.cream,
                      fontSize: 10.5,
                      textAlign: "right",
                      marginTop: 8,
                      textDecorationLine: "underline",
                    }}
                  >
                    Forgot Password
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {!!err && (
              <Text
                style={{ color: "#FECACA", textAlign: "center" }}
                accessibilityRole="alert"
              >
                {err}
              </Text>
            )}

            <TouchableOpacity
              style={[
                S.btn,
                {
                  backgroundColor: C.sage,
                  alignSelf: "center",
                  minWidth: 195,
                  borderRadius: 8,
                  paddingVertical: 14,
                  marginTop: 8,
                },
              ]}
              onPress={submit}
              disabled={busy}
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={S.btnTx}>{reg ? "REGISTER →" : "LOG IN →"}</Text>
              )}
            </TouchableOpacity>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              marginTop: 22,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: C.text }}>
              {reg ? "Already have an account?" : "Don't have an account yet?"}
            </Text>
            <TouchableOpacity
              style={[
                S.btn,
                {
                  paddingVertical: 7,
                  paddingHorizontal: 14,
                  borderRadius: 99,
                },
              ]}
              onPress={() => {
                setReg(!reg);
                setErr("");
              }}
            >
              <Text style={[S.btnTx, { fontSize: 10.5 }]}>
                {reg ? "LOG IN →" : "REGISTER →"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
