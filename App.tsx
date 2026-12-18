import React, { useState } from "react";
import { ActivityIndicator, SafeAreaView } from "react-native";
import { AppProviders } from "./src/providers/AppProviders";
import { useAuthSession } from "./src/contexts/AuthSessionContext";
import { TodoScreen } from "./src/screens/TodoScreen";
import { SignInScreen } from "./src/screens/SignInScreen"; // your M06 screen name/props
import { SignUpScreen } from "./src/screens/SignUpScreen"; // your M06 screen name/props
import { AppErrorBoundary } from "./src/components/AppErrorBoundary";

function Root(): React.JSX.Element {
  const { user, initializing } = useAuthSession();
  const [authScreen, setAuthScreen] = useState<"signIn" | "signUp">("signIn");

  if (initializing) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  // if (user) return <TodoScreen />;

  if (user) {
    return (
      <AppErrorBoundary>
        <TodoScreen />
      </AppErrorBoundary>
    );
  }

  return authScreen === "signIn" ? (
    <SignInScreen onGoToSignUp={() => setAuthScreen("signUp")} />
  ) : (
    <SignUpScreen onGoToSignIn={() => setAuthScreen("signIn")} />
  );
}

export default function App(): React.JSX.Element {
  return (
    <AppProviders>
      <Root />
    </AppProviders>
  );
}
