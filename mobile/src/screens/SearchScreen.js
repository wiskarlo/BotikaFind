import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { C, S } from "../theme";
import { searchMedicines } from "../api";
import { hasDb } from "../lib/supabase";

const SUGG = [
  "Fever",
  "Headache",
  "High blood",
  "Amoxil",
  "Norvasc",
  "Biogesic",
];

export default function SearchScreen({ route }) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (route?.params?.query) {
      setQ(route.params.query);
    }
  }, [route?.params?.query, route?.params?.ts]);

  useEffect(() => {
    let live = true;
    setBusy(true);
    const t = setTimeout(async () => {
      try {
        const r = await searchMedicines(q.trim());
        if (live) {
          setRows(r);
          setErr("");
        }
      } catch (e) {
        live &&
          setErr(
            "Could not reach the database. Check your connection and server.",
          );
      } finally {
        live && setBusy(false);
      }
    }, 300);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [q]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const r = await searchMedicines(q.trim());
      setRows(r);
      setErr("");
    } catch (e) {
      setErr("Could not reach the database. Check your connection and server.");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <ScrollView
      style={S.screen}
      contentContainerStyle={[S.pad, { paddingBottom: 110 }]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={C.green}
        />
      }
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#fff",
          borderRadius: 18,
          paddingHorizontal: 14,
          marginBottom: 12,
          shadowColor: C.green,
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 3,
        }}
      >
        <Ionicons name="search" size={20} color={C.green} />
        <TextInput
          style={{ flex: 1, padding: 15, fontSize: 15, fontWeight: "600" }}
          placeholder="Search brand, generic, or symptom..."
          placeholderTextColor={C.text2}
          value={q}
          onChangeText={setQ}
          autoCorrect={false}
        />
        {!!q && (
          <TouchableOpacity onPress={() => setQ("")}>
            <Ionicons name="close-circle" size={20} color={C.text2} />
          </TouchableOpacity>
        )}
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          backgroundColor: "#EBF4EF",
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 10,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: "#CBE0D5",
        }}
      >
        <Ionicons name="medkit-outline" size={18} color={C.green} />
        <Text
          style={{ flex: 1, fontSize: 12, color: C.green, fontWeight: "600" }}
        >
          Note: Always follow your doctor's prescribed dosage on the medicine,
          even when choosing a generic alternative.
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 14 }}
      >
        {SUGG.map((s) => (
          <TouchableOpacity
            key={s}
            onPress={() => setQ(s)}
            style={{
              backgroundColor: C.cream,
              borderRadius: 99,
              paddingHorizontal: 14,
              paddingVertical: 8,
              marginRight: 8,
            }}
          >
            <Text style={{ color: C.green, fontWeight: "700" }}>{s}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {!hasDb && (
        <Text style={[S.mut, { marginBottom: 10 }]}>
          Local catalog mode active (supports brand, generic & symptom search).
        </Text>
      )}
      {busy && (
        <ActivityIndicator color={C.green} style={{ marginVertical: 20 }} />
      )}
      {!!err && <Text style={{ color: C.err, fontWeight: "600" }}>{err}</Text>}
      {!busy && !err && !rows.length && (
        <Text style={S.mut}>
          No match. Try a brand, generic name, or symptom.
        </Text>
      )}

      {rows.map((r) => {
        const pct =
            r.isGeneric && r.brandPrice
              ? Math.round(100 - (r.price / r.brandPrice) * 100)
              : 0,
          k = String(r.id);
        return (
          <TouchableOpacity
            key={k}
            style={S.card}
            activeOpacity={0.9}
            onPress={() => setOpen(open === k ? null : k)}
          >
            <View style={S.row}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "800", fontSize: 16 }}>
                  {r.name}
                </Text>
                <Text
                  style={{ fontWeight: "800", color: C.green, fontSize: 15 }}
                >
                  ₱{r.price.toFixed(2)}{" "}
                  <Text style={{ fontWeight: "500", color: C.text2 }}>
                    per piece
                  </Text>
                </Text>
                <Text style={S.mut}>
                  {r.isGeneric
                    ? "Generic · FDA certified, PNDF listed"
                    : "Brand name · reference price"}
                </Text>
              </View>
              {pct > 0 ? (
                <View
                  style={{
                    backgroundColor: "#E3F1E4",
                    borderRadius: 14,
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{ color: C.ok, fontWeight: "900", fontSize: 16 }}
                  >
                    -{pct}%
                  </Text>
                  <Text
                    style={{ color: C.ok, fontSize: 10, fontWeight: "700" }}
                  >
                    SAVE
                  </Text>
                </View>
              ) : (
                <View
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    backgroundColor: C.cream,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="arrow-forward" size={17} color={C.green} />
                </View>
              )}
            </View>
            {open === k && (
              <View
                style={{
                  marginTop: 12,
                  paddingTop: 12,
                  borderTopWidth: 1,
                  borderColor: C.field,
                  gap: 3,
                }}
              >
                <Text style={S.mut}>Active ingredient: {r.generic}</Text>
                {!!r.brandPrice && r.isGeneric && (
                  <Text style={{ fontWeight: "700", color: C.ok }}>
                    You save ₱{(r.brandPrice - r.price).toFixed(2)} per piece vs
                    the brand (₱{r.brandPrice.toFixed(2)})
                  </Text>
                )}
                {!!r.fda && <Text style={S.mut}>FDA reg. no: {r.fda}</Text>}
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
