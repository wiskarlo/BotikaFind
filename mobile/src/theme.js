import { StyleSheet } from "react-native";
export const C = {
  green: "#1E3B2F",
  green2: "#2f6650",
  sage: "#7F8C6A",
  tan: "#C8B48A",
  cream: "#F5F0E6",
  ok: "#2E7D32",
  warn: "#D97706",
  err: "#DC2626",
  text: "#18221D",
  text2: "#525E57",
  field: "#E8E4D6",
  bg: "#FAF8F3",
};
export const stockColor = (s) =>
  s === "In" ? C.ok : s === "Low" ? C.warn : C.err;
export const stockLabel = (s) =>
  s === "In" ? "In stock" : s === "Low" ? "Low stock" : "Out of stock";
export const shadow = {
  shadowColor: "#1E3B2F",
  shadowOpacity: 0.14,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 4,
};
export const S = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  pad: { padding: 18, paddingBottom: 30 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
    ...shadow,
  },
  input: {
    backgroundColor: C.field,
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    fontWeight: "600",
    color: C.text,
  },
  btn: {
    backgroundColor: C.green,
    borderRadius: 99,
    paddingVertical: 14,
    paddingHorizontal: 22,
    alignItems: "center",
    ...shadow,
  },
  btnTx: { color: C.cream, fontWeight: "800", letterSpacing: 0.6 },
  h: { fontSize: 26, fontWeight: "800", color: C.text, letterSpacing: -0.5 },
  mut: { color: C.text2, fontSize: 12 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  sec: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.2,
    color: C.text2,
    marginTop: 6,
    marginBottom: 10,
  },
  pill: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    overflow: "hidden",
  },
});
