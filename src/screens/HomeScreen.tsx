import { Alert, Button, StyleSheet, Text, View } from "react-native";
import { signOutUser } from "../services/authService";

type Props = { email: string | null; uid: string };

export function HomeScreen({ email, uid }: Props) {
  const onSignOut = async () => {
    try {
      await signOutUser();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Sign out failed";
      Alert.alert("Sign out failed", message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>To-Do App</Text>
      <Text style={styles.subtitle}>Signed in as: {email ?? "unknown"}</Text>
      <Button title="Sign out" onPress={onSignOut} />
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24 },
  title: { fontSize: 28, fontWeight: "600", marginBottom: 12 },
  subtitle: { fontSize: 16, marginBottom: 24 },
  spacer: { height: 12 },
});
