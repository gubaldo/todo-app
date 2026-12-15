import React, { useState } from "react";
import { Alert, Button, StyleSheet, Text, View } from "react-native";
import { createTodo, listTodosForOwner } from "../services/todoService";
import { signOutUser } from "../services/authService";
import { doc, getDoc, getFirestore } from "@react-native-firebase/firestore";

type Props = { email: string | null; uid: string };

export function HomeScreen({ email, uid }: Props) {
  const [busy, setBusy] = useState(false);

  const onSmokeTest = async () => {
    setBusy(true);
    try {
      await createTodo(uid, "first todo");
      const todos = await listTodosForOwner(uid);
      Alert.alert(
        "Firestore smoke test",
        `Created/read ${todos.length} todo(s) for this user.`,
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Smoke test failed";
      Alert.alert("Smoke test failed", message);
    } finally {
      setBusy(false);
    }
  };

  const onSignOut = async () => {
    try {
      await signOutUser();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Sign out failed";
      Alert.alert("Sign out failed", message);
    }
  };

  const onCrossUserReadTest = async () => {
    try {
      const db = getFirestore();
      const snap = await getDoc(doc(db, "todos", "pDs4h9Hg2Axv60AB48Uq"));
      const data = snap.data() as { ownerId?: string } | undefined;
      Alert.alert(
        "UNEXPECTED: read succeeded",
        `ownerId=${data?.ownerId ?? "unknown"}`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      Alert.alert("EXPECTED: denied", message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>To-Do App</Text>
      <Text style={styles.subtitle}>Signed in as: {email ?? "unknown"}</Text>
      <Button
        title={busy ? "Working..." : "Run Firestore smoke test"}
        onPress={onSmokeTest}
        disabled={busy}
      />
      <View style={styles.spacer} />
      <Button title="Sign out" onPress={onSignOut} />
      <View style={styles.spacer} />
      <Button title="Dev: read User A todo" onPress={onCrossUserReadTest} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24 },
  title: { fontSize: 28, fontWeight: "600", marginBottom: 12 },
  subtitle: { fontSize: 16, marginBottom: 24 },
  spacer: { height: 12 },
});
