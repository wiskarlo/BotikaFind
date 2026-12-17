import { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { C, S } from "../theme";
import { scanPrescriptionWithGemini, saveScanHistory } from "../api";

const Corner = ({ s }) => (
  <View
    style={[
      {
        position: "absolute",
        width: 48,
        height: 48,
        borderColor: "#fff",
        borderRadius: 6,
      },
      s,
    ]}
  />
);

export default function ScanScreen({ navigation, user, showToast }) {
  const [perm, ask] = useCameraPermissions();
  const focused = useIsFocused();
  const cam = useRef(null);

  const [uri, setUri] = useState(null);
  const [imgBase64, setImgBase64] = useState(null);
  const [chips, setChips] = useState([]);
  const [torch, setTorch] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [readingAi, setReadingAi] = useState(false);

  const processImage = async (asset) => {
    setUri(asset.uri);
    setImgBase64(asset.base64 || null);
    setReadingAi(true);
    try {
      const extracted = await scanPrescriptionWithGemini(
        asset.base64,
        "image/jpeg",
      );
      setChips(extracted);
    } catch (e) {
      Alert.alert("AI Scan Error", e.message || "Could not read prescription.");
      setChips([
        { n: "", d: "", q: "1", readable: false, note: "Manual entry needed" },
      ]);
    } finally {
      setReadingAi(false);
    }
  };

  const shoot = async () => {
    if (!cam.current || !ready || busy) return;
    setBusy(true);
    try {
      const p = await cam.current.takePictureAsync({
        quality: 0.6,
        base64: true,
        skipProcessing: false,
      });
      await processImage(p);
    } catch (e) {
      Alert.alert(
        "Camera error",
        "Could not take the photo. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({
      quality: 0.6,
      base64: true,
    });
    if (!r.canceled) await processImage(r.assets[0]);
  };

  const edit = (i, k, v) =>
    setChips(chips.map((c, j) => (j === i ? { ...c, [k]: v } : c)));

  const toggleReadable = (i) =>
    setChips(
      chips.map((c, j) => (j === i ? { ...c, readable: !c.readable } : c)),
    );

  const removeChip = (i) => setChips(chips.filter((_, j) => j !== i));

  const addChip = () =>
    setChips([...chips, { n: "", d: "", q: "1", readable: true, note: "" }]);

  const handleConfirm = async () => {
    const readableItems = chips.filter(
      (c) => c.readable && c.n.trim().length > 0,
    );
    const unreadableItems = chips.filter((c) => !c.readable);

    if (!readableItems.length && !unreadableItems.length) {
      return Alert.alert(
        "Missing details",
        "Please enter a medicine name or flag an item for pharmacist review.",
      );
    }

    const savedRx = await saveScanHistory(
      [...readableItems, ...unreadableItems],
      imgBase64,
      user?.email || "guest",
    );
    setUri(null);
    setImgBase64(null);
    setChips([]);

    if (showToast) {
      showToast(
        savedRx.needsPharmacist
          ? "Sent for Pharmacist Review"
          : "Prescription Scanned",
        savedRx.synced
          ? `${savedRx.id} saved successfully to BotikaFind database.`
          : `${savedRx.id} saved locally (check server IP).`,
        savedRx.needsPharmacist ? "warn" : "ok",
      );
    }

    if (unreadableItems.length > 0 && readableItems.length > 0) {
      navigation.navigate("Search", {
        scannedItems: readableItems,
        pendingItems: unreadableItems,
        rxId: savedRx.id,
      });
    } else if (unreadableItems.length > 0) {
      navigation.navigate("History");
    } else {
      navigation.navigate("Search", {
        scannedItems: readableItems,
        pendingItems: [],
        rxId: savedRx.id,
      });
    }
  };

  if (uri) {
    const hasUnreadable = chips.some((c) => !c.readable);
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: C.bg }}
        contentContainerStyle={S.pad}
        keyboardShouldPersistTaps="handled"
      >
        <Image
          source={{ uri }}
          style={{ height: 190, borderRadius: 22, marginBottom: 16 }}
        />
        <Text style={S.h}>Check what Gemini read</Text>
        <Text style={[S.mut, { marginBottom: 12 }]}>
          Readable items go straight to generic search. Unclear items are routed
          to a licensed pharmacist.
        </Text>

        {readingAi ? (
          <View
            style={[S.card, { alignItems: "center", padding: 24, gap: 10 }]}
          >
            <ActivityIndicator size="large" color={C.green} />
            <Text style={{ fontWeight: "700", color: C.green }}>
              Gemini AI is reading your prescription...
            </Text>
          </View>
        ) : (
          <>
            {chips.map((c, i) => (
              <View
                key={i}
                style={[
                  S.card,
                  {
                    gap: 8,
                    borderLeftWidth: 5,
                    borderLeftColor: c.readable ? C.ok : C.tan,
                  },
                ]}
              >
                <View style={S.row}>
                  <Text
                    style={{
                      fontWeight: "800",
                      fontSize: 11,
                      color: c.readable ? C.ok : "#B45309",
                    }}
                  >
                    {c.readable
                      ? "READABLE · READY"
                      : "UNCLEAR · FOR PHARMACIST"}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <TouchableOpacity onPress={() => toggleReadable(i)}>
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "700",
                          color: C.green,
                          textDecorationLine: "underline",
                        }}
                      >
                        {c.readable ? "Flag for RPh" : "Mark Readable"}
                      </Text>
                    </TouchableOpacity>
                    {chips.length > 1 && (
                      <TouchableOpacity onPress={() => removeChip(i)}>
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color={C.err}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                {!c.readable && !!c.note && (
                  <Text style={{ fontSize: 12, color: "#92400E" }}>
                    AI Note: {c.note}
                  </Text>
                )}

                <TextInput
                  style={S.input}
                  placeholder={
                    c.readable
                      ? "Drug name"
                      : "Optional guess (or leave for pharmacist)"
                  }
                  value={c.n}
                  onChangeText={(v) => edit(i, "n", v)}
                  accessibilityLabel="Drug name"
                />
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <TextInput
                    style={[S.input, { flex: 1 }]}
                    placeholder="Dosage (e.g. 500mg)"
                    value={c.d}
                    onChangeText={(v) => edit(i, "d", v)}
                    accessibilityLabel="Dosage"
                  />
                  <TextInput
                    style={[S.input, { width: 84 }]}
                    placeholder="Qty"
                    value={c.q}
                    keyboardType="number-pad"
                    onChangeText={(v) => edit(i, "q", v)}
                    accessibilityLabel="Quantity"
                  />
                </View>
              </View>
            ))}

            <TouchableOpacity
              onPress={addChip}
              style={{
                alignItems: "center",
                paddingVertical: 10,
                marginBottom: 8,
              }}
            >
              <Text style={{ color: C.green, fontWeight: "800" }}>
                + Add another medicine
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={S.btn} onPress={handleConfirm}>
              <Text style={S.btnTx}>
                {hasUnreadable
                  ? "SUBMIT FOR RPh REVIEW & FIND GENERICS →"
                  : "FIND GENERIC ALTERNATIVES →"}
              </Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          style={{ alignItems: "center", padding: 14 }}
          onPress={() => {
            setUri(null);
            setImgBase64(null);
            setChips([]);
          }}
        >
          <Text style={{ color: C.green, fontWeight: "700" }}>
            Retake photo
          </Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (!perm) return <View style={{ flex: 1, backgroundColor: "#000" }} />;
  if (!perm.granted) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#000",
          alignItems: "center",
          justifyContent: "center",
          padding: 32,
          gap: 14,
        }}
      >
        <Ionicons name="camera-outline" size={56} color={C.tan} />
        <Text
          style={{
            color: "#fff",
            fontSize: 20,
            fontWeight: "800",
            textAlign: "center",
          }}
        >
          Allow camera access
        </Text>
        <Text style={{ color: "#cfcfcf", textAlign: "center" }}>
          BotikaFind uses your camera to read your prescription. Unclear items
          go only to a licensed pharmacist.
        </Text>
        <TouchableOpacity
          style={[S.btn, { backgroundColor: C.tan }]}
          onPress={perm.canAskAgain ? ask : Linking.openSettings}
        >
          <Text style={[S.btnTx, { color: C.green }]}>
            {perm.canAskAgain ? "ALLOW CAMERA" : "OPEN SETTINGS"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={pick}>
          <Text style={{ color: C.tan, fontWeight: "700" }}>
            Upload from gallery instead
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#000",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: "80%",
          aspectRatio: 0.74,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {focused && (
          <CameraView
            ref={cam}
            style={{
              width: "92%",
              height: "94%",
              borderRadius: 10,
              overflow: "hidden",
            }}
            facing="back"
            enableTorch={torch}
            onCameraReady={() => setReady(true)}
          />
        )}
        <Corner
          s={{ top: 0, left: 0, borderTopWidth: 5, borderLeftWidth: 5 }}
        />
        <Corner
          s={{ top: 0, right: 0, borderTopWidth: 5, borderRightWidth: 5 }}
        />
        <Corner
          s={{ bottom: 0, left: 0, borderBottomWidth: 5, borderLeftWidth: 5 }}
        />
        <Corner
          s={{ bottom: 0, right: 0, borderBottomWidth: 5, borderRightWidth: 5 }}
        />
      </View>
      <Text
        style={{
          color: "#fff",
          opacity: 0.8,
          marginTop: 14,
          fontWeight: "600",
        }}
      >
        Fit the whole prescription inside the frame
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-around",
          width: "80%",
          marginTop: 18,
        }}
      >
        <TouchableOpacity
          onPress={pick}
          accessibilityLabel="Choose from gallery"
        >
          <Ionicons name="image" size={30} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={shoot}
          disabled={busy}
          accessibilityLabel="Take photo"
          style={{
            width: 70,
            height: 70,
            borderRadius: 35,
            backgroundColor: C.cream,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 4,
            borderColor: C.tan,
          }}
        >
          {busy ? (
            <ActivityIndicator color={C.green} />
          ) : (
            <Ionicons name="camera" size={32} color={C.green} />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setTorch(!torch)}
          accessibilityLabel="Flash"
        >
          <Ionicons
            name={torch ? "flash" : "flash-off"}
            size={30}
            color={torch ? C.tan : "#fff"}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}
