import React from "react";
import { Button, SafeAreaView, Text } from "react-native";

type Props = { children: React.ReactNode };
type State = { hasError: boolean; message: string };

export class AppErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error): void {
    console.error("AppErrorBoundary caught an error", error);
  }

  reset = () => {
    this.setState({ hasError: false, message: "" });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <SafeAreaView
          style={{ flex: 1, justifyContent: "center", padding: 24 }}
        >
          <Text style={{ fontSize: 20, fontWeight: "600", marginBottom: 8 }}>
            Something went wrong.
          </Text>
          <Text style={{ marginBottom: 16 }}>{this.state.message}</Text>
          <Button title="Try again" onPress={this.reset} />
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}
