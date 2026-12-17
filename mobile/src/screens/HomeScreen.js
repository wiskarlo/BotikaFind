import { useCallback, useRef, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { C, S, shadow } from "../theme";
import { getScanHistory } from "../api";

const tiles = [
  ["Search", "Search", "search", "Find generics"],
  ["Scan Rx", "Scan", "scan", "Read a prescription"],
  ["History", "History", "time", "Scanned Rx logs"],
  ["Profile", "Profile", "person", "Your details"],
];

export default function HomeScreen({ navigation, user, showToast }) {
  const [history, setHistory] = useState([]);
  const prevStatusRef = useRef({});

  useFocusEffect(
    useCallback(() => {
      getScanHistory(user?.email)
        .then((list) => {
          list.forEach((s) => {
            const prev = prevStatusRef.current[s.id];
            if (prev === "Pending review" && s.status !== prev && showToast) {
              showToast(
                `Prescription ${s.status}`,
                `${s.id} was reviewed${s.pharmacistNote ? `: ${s.pharmacistNote}` : "."}`,
                s.status === "Rejected" ? "err" : "ok",
              );
            }
            prevStatusRef.current[s.id] = s.status;
          });
          setHistory(list);
        })
        .catch(() => {});
    }, [user?.email]),
  );

  const openScanInSearch = (scan) => {
    const readable = scan.items.filter(
      (i) => i.readable !== false && i.n.trim(),
    );
    const pending = scan.items.filter((i) => i.readable === false);
    navigation.navigate("Search", {
      scannedItems: readable.length ? readable : scan.items,
      pendingItems: pending,
      rxId: scan.id,
    });
  };

  const firstName = user?.name ? user.name.split(" ")[0] : "User";

  return (
    <ScrollView style={S.screen} contentContainerStyle={S.pad}>
      <LinearGradient
        colors={[C.green, C.green2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 28, padding: 22, ...shadow }}
      >
        <Text
          style={{
            color: C.tan,
            fontWeight: "800",
            fontSize: 11,
            letterSpacing: 1.5,
          }}
        >
          MABUHAY
        </Text>
        <Text
          style={{
            color: "#fff",
            fontSize: 27,
            fontWeight: "800",
            marginTop: 4,
            letterSpacing: -0.5,
          }}
        >
          Welcome back, {firstName}
        </Text>
        <Text style={{ color: C.cream, opacity: 0.8, marginTop: 2 }}>
          Gamot na abot-kaya, sigurado sa botika.
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate("Search")}
          activeOpacity={0.9}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            backgroundColor: "rgba(255,255,255,.95)",
            borderRadius: 16,
            padding: 14,
            marginTop: 18,
          }}
        >
          <Ionicons name="search" size={20} color={C.green} />
          <Text style={{ color: C.text2, fontWeight: "600" }}>
            Search brand, generic, or symptom...
          </Text>
        </TouchableOpacity>
      </LinearGradient>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 12,
          marginVertical: 18,
        }}
      >
        {tiles.map(([l, r, i, sub]) => (
          <TouchableOpacity
            key={r}
            onPress={() => navigation.navigate(r)}
            activeOpacity={0.85}
            style={{
              width: "47.5%",
              backgroundColor: "#fff",
              borderRadius: 22,
              padding: 16,
              ...shadow,
            }}
          >
            <View
              style={{
                width: 46,
                height: 46,
                borderRadius: 15,
                backgroundColor: C.cream,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <Ionicons name={i} size={24} color={C.green} />
            </View>
            <Text style={{ fontWeight: "800", color: C.text, fontSize: 15 }}>
              {l}
            </Text>
            <Text style={S.mut}>{sub}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={S.sec}>PHARMACIST VERIFICATION TRACKER</Text>
      {history.length === 0 ? (
        <View style={S.card}>
          <Text style={S.mut}>
            No prescriptions scanned yet. Tap "Scan Rx" to start.
          </Text>
        </View>
      ) : (
        <TouchableOpacity
          style={S.card}
          activeOpacity={0.9}
          onPress={() => openScanInSearch(history[0])}
        >
          <View style={S.row}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ fontWeight: "800" }}>
                {history[0].id} ·{" "}
                {history[0].items
                  .map((i) => `${i.n} ${i.d} ×${i.q}`)
                  .join(", ")}
              </Text>
              <Text style={S.mut}>
                {history[0].pharmacistNote
                  ? `RPh note: ${history[0].pharmacistNote}`
                  : "Tap to compare generic alternatives"}
              </Text>
            </View>
            <Text
              style={[
                S.pill,
                {
                  backgroundColor:
                    history[0].status === "Approved" ||
                    history[0].status === "Readable · Ready"
                      ? C.ok
                      : history[0].status === "Rejected"
                        ? C.err
                        : C.sage,
                },
              ]}
            >
              {history[0].status}
            </Text>
          </View>
        </TouchableOpacity>
      )}

      <Text style={[S.sec, { marginTop: 6 }]}>RECENT PRESCRIPTION SCANS</Text>
      {history.length === 0 ? (
        <Text style={[S.mut, { marginBottom: 14 }]}>
          Your scan history will appear here.
        </Text>
      ) : (
        history.slice(0, 4).map((scan) => (
          <TouchableOpacity
            key={scan.id}
            style={S.card}
            activeOpacity={0.9}
            onPress={() => openScanInSearch(scan)}
          >
            <View style={S.row}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "800" }}>
                  {scan.items.map((i) => `${i.n} ${i.d}`).join(", ")}
                </Text>
                <Text style={S.mut}>
                  {new Date(scan.createdAt).toLocaleDateString()} ·{" "}
                  {scan.status}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={C.green} />
            </View>
          </TouchableOpacity>
        ))
      )}

      <Text style={[S.mut, { textAlign: "center", marginTop: 8 }]}>
        Connected to BotikaFind database.
      </Text>
    </ScrollView>
  );
}
