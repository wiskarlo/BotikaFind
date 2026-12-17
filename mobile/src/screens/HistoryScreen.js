import { useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
  Modal,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { C, S } from "../theme";
import { getScanHistory, deleteScanHistory } from "../api";

export default function HistoryScreen({ navigation, user }) {
  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedScan, setSelectedScan] = useState(null);

  const loadHistory = useCallback(async () => {
    try {
      const list = await getScanHistory(user?.email);
      setHistory(list);
    } catch (e) {}
  }, [user?.email]);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const handleDelete = (scanId) => {
    Alert.alert("Delete Prescription", `Remove ${scanId} from your history?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const updated = await deleteScanHistory(scanId, user?.email);
          setHistory(updated);
          if (selectedScan?.id === scanId) setSelectedScan(null);
        },
      },
    ]);
  };

  const searchSingleMed = (medName) => {
    const clean = (medName || "").trim();
    if (!clean) return;
    setSelectedScan(null);
    navigation.navigate("Search", { query: clean, ts: Date.now() });
  };

  const badgeColor = (status) => {
    if (status === "Approved" || status === "Readable · Ready") return C.ok;
    if (status === "Rejected") return C.err;
    return C.sage;
  };

  return (
    <>
      <ScrollView
        style={S.screen}
        contentContainerStyle={[S.pad, { paddingBottom: 110 }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={C.green}
          />
        }
      >
        <Text style={S.h}>Prescription History</Text>
        <Text style={[S.mut, { marginBottom: 14 }]}>
          Pull down to check pharmacist verification updates or tap any scan to
          pick a medicine to compare.
        </Text>

        {history.length === 0 ? (
          <View
            style={[S.card, { alignItems: "center", padding: 28, gap: 10 }]}
          >
            <Ionicons name="document-text-outline" size={44} color={C.green} />
            <Text style={{ fontWeight: "800", fontSize: 16 }}>
              No scanned prescriptions yet
            </Text>
            <Text style={[S.mut, { textAlign: "center" }]}>
              Scan a prescription to compare FDA-certified generic prices or
              send unclear handwriting to a pharmacist.
            </Text>
            <TouchableOpacity
              style={[S.btn, { marginTop: 6, paddingHorizontal: 24 }]}
              onPress={() => navigation.navigate("Scan")}
            >
              <Text style={S.btnTx}>SCAN PRESCRIPTION</Text>
            </TouchableOpacity>
          </View>
        ) : (
          history.map((scan) => (
            <TouchableOpacity
              key={scan.id}
              style={S.card}
              activeOpacity={0.9}
              onPress={() => setSelectedScan(scan)}
            >
              <View style={[S.row, { marginBottom: 8 }]}>
                <Text
                  style={{ fontWeight: "800", color: C.green, fontSize: 13 }}
                >
                  {scan.id} ·{" "}
                  {new Date(scan.createdAt).toLocaleDateString("en-PH", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </Text>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <Text
                    style={[
                      S.pill,
                      { backgroundColor: badgeColor(scan.status) },
                    ]}
                  >
                    {scan.status}
                  </Text>
                  <TouchableOpacity
                    onPress={() => handleDelete(scan.id)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="trash-outline" size={20} color={C.err} />
                  </TouchableOpacity>
                </View>
              </View>

              {scan.items.map((item, idx) => (
                <View
                  key={idx}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingVertical: 3,
                  }}
                >
                  <Text style={{ fontWeight: "700", flex: 1 }}>
                    {item.n || "Unreadable medicine"} {item.d}
                  </Text>
                  <Text style={S.mut}>
                    Qty {item.q}{" "}
                    {item.readable === false ? "· Pending RPh" : ""}
                  </Text>
                </View>
              ))}

              {!!scan.pharmacistNote && (
                <View
                  style={{
                    marginTop: 8,
                    padding: 8,
                    borderRadius: 10,
                    backgroundColor: C.cream,
                  }}
                >
                  <Text
                    style={{ fontSize: 12, fontWeight: "700", color: C.green }}
                  >
                    {scan.verifiedBy || "Pharmacist"} Note:{" "}
                    {scan.pharmacistNote}
                  </Text>
                </View>
              )}

              <Text
                style={{
                  fontSize: 11.5,
                  color: C.text2,
                  textAlign: "right",
                  marginTop: 8,
                  fontWeight: "600",
                }}
              >
                Tap to select a medicine →
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <Modal
        visible={!!selectedScan}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedScan(null)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setSelectedScan(null)}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.45)",
            justifyContent: "center",
            padding: 22,
          }}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={{
              backgroundColor: "#fff",
              borderRadius: 22,
              padding: 20,
              gap: 12,
            }}
          >
            <View style={S.row}>
              <View>
                <Text
                  style={{ fontSize: 17, fontWeight: "800", color: C.green }}
                >
                  {selectedScan?.id}
                </Text>
                <Text style={S.mut}>
                  Tap an arrow to search generic options for that medicine.
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedScan(null)}>
                <Ionicons name="close-circle" size={26} color={C.text2} />
              </TouchableOpacity>
            </View>

            {(selectedScan?.items || []).map((item, idx) => (
              <View
                key={idx}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: C.cream,
                  borderRadius: 14,
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  gap: 10,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontWeight: "800", fontSize: 14.5, color: C.text }}
                  >
                    {item.n || "Unreadable medicine"}
                  </Text>
                  <Text style={S.mut}>
                    {item.d ? `${item.d} · ` : ""}Qty {item.q}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => searchSingleMed(item.n)}
                  disabled={!item.n?.trim()}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    backgroundColor: item.n?.trim() ? C.green : C.sage,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="arrow-forward" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
