import React, { useEffect, useState } from "react";
import { ActivityIndicator, SafeAreaView, StyleSheet } from "react-native";
import { AuthUser, subscribeToAuthChanges } from "./src/services/authService";
import { HomeScreen } from "./src/screens/HomeScreen";
import { SignInScreen } from "./src/screens/SignInScreen";
import { SignUpScreen } from "./src/screens/SignUpScreen";

type AuthScreen = "signIn" | "signUp";

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authScreen, setAuthScreen] = useState<AuthScreen>("signIn");

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((nextUser) => {
      setUser(nextUser);
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  if (initializing) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (user) {
    return (
      <SafeAreaView style={styles.container}>
        <HomeScreen email={user.email} uid={user.uid} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {authScreen === "signIn" ? (
        <SignInScreen onGoToSignUp={() => setAuthScreen("signUp")} />
      ) : (
        <SignUpScreen onGoToSignIn={() => setAuthScreen("signIn")} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
