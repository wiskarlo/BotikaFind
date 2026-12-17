import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { C, S } from "../theme";
import { updateUserProfile } from "../api";

function DetailRow({
  label,
  value,
  placeholder,
  editing,
  keyboardType,
  onChangeText,
}) {
  return (
    <View style={[S.card, S.row, { paddingVertical: 12, marginBottom: 10 }]}>
      <Text style={{ fontWeight: "800" }}>{label}:</Text>
      {editing ? (
        <TextInput
          style={{
            flex: 1,
            textAlign: "right",
            fontSize: 13,
            paddingVertical: 2,
          }}
          value={value}
          placeholder={placeholder}
          keyboardType={keyboardType || "default"}
          onChangeText={onChangeText}
        />
      ) : (
        <Text style={{ fontSize: 13, flex: 1, textAlign: "right" }}>
          {value || placeholder}
        </Text>
      )}
    </View>
  );
}

export default function ProfileScreen({ user, setUser, showToast, onLogout }) {
  const [edit, setEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [d, setD] = useState({
    mobile: user?.mobile || user?.mobile_no || "",
    address: user?.address || "",
    id: user?.seniorPwdId || user?.senior_pwd_id || "",
  });

  const handleToggleSave = async () => {
    if (!edit) {
      setEdit(true);
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: user.name,
        mobile: d.mobile.trim(),
        address: d.address.trim(),
        seniorPwdId: d.id.trim(),
      };
      const updated = await updateUserProfile(user.id, payload);
      if (setUser) {
        setUser(updated ? { ...user, ...updated } : { ...user, ...payload });
      }
      setEdit(false);
      if (showToast) {
        showToast("Profile Saved", "Your details were updated in SQLite.");
      }
    } catch (e) {
      if (showToast) {
        showToast("Save Failed", e.message || "Could not reach server.", "err");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={S.screen}
        contentContainerStyle={[S.pad, { alignItems: "stretch" }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ alignItems: "center", marginVertical: 10 }}>
          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: 42,
              backgroundColor: C.green,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="person" size={50} color="#fff" />
          </View>
          <Text style={[S.h, { marginTop: 10 }]}>{user.name}</Text>
          <Text style={{ color: C.text2 }}>{user.email}</Text>
        </View>

        <Text
          style={{
            fontWeight: "800",
            fontSize: 12,
            letterSpacing: 1,
            marginVertical: 10,
          }}
        >
          PERSONAL DETAILS
        </Text>

        <DetailRow
          label="Mobile Number"
          value={d.mobile}
          placeholder="Add mobile number"
          editing={edit}
          keyboardType="phone-pad"
          onChangeText={(v) => setD((prev) => ({ ...prev, mobile: v }))}
        />
        <DetailRow
          label="Address"
          value={d.address}
          placeholder="Add address"
          editing={edit}
          onChangeText={(v) => setD((prev) => ({ ...prev, address: v }))}
        />
        <DetailRow
          label="Senior / PWD ID"
          value={d.id}
          placeholder="Optional"
          editing={edit}
          onChangeText={(v) => setD((prev) => ({ ...prev, id: v }))}
        />

        <View style={{ flexDirection: "row", gap: 12, marginTop: 20 }}>
          <TouchableOpacity
            style={[S.btn, { flex: 1 }]}
            onPress={handleToggleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={S.btnTx}>{edit ? "SAVE" : "EDIT INFO"}</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={[S.btn, { flex: 1 }]} onPress={onLogout}>
            <Text style={S.btnTx}>LOG OUT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
