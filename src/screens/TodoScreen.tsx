import React, { useMemo, useState } from "react";
import {
  Button,
  FlatList,
  Pressable,
  SafeAreaView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuthSession } from "../contexts/AuthSessionContext";
import { useTheme } from "../contexts/ThemeContext";
import {
  useCreateTodoMutation,
  useDeleteTodoMutation,
  useTodosQuery,
  useUpdateTodoMutation,
} from "../hooks/useTodos";
import { useTodoFilter, useTodoUiActions } from "../stores/todoUiStore";
import { setSimulateTodoWriteFailure } from "../services/todoService";
import { useNetworkStatus } from "../hooks/useNetworkStatus";

export function TodoScreen(): React.JSX.Element {
  const { user, signOut } = useAuthSession();
  const { theme, toggleTheme } = useTheme();
  const ownerId = user?.uid ?? "";
  const todosQuery = useTodosQuery(ownerId);
  const { syncMeta } = todosQuery;
  const createTodo = useCreateTodoMutation(ownerId);
  const updateTodo = useUpdateTodoMutation(ownerId);
  const deleteTodo = useDeleteTodoMutation(ownerId);
  const filter = useTodoFilter();
  const { setFilter } = useTodoUiActions();
  const [title, setTitle] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const visibleTodos = useMemo(() => {
    const todos = todosQuery.data ?? [];
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [todosQuery.data, filter]);

  const onAdd = async () => {
    setActionError(null);
    try {
      await createTodo.mutateAsync({ title, ownerId });
      setTitle("");
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not create todo",
      );
    }
  };

  const onToggle = async (id: string, completed: boolean) => {
    setActionError(null);
    try {
      await updateTodo.mutateAsync({ id, input: { completed: !completed } });
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not update todo",
      );
    }
  };

  const onDelete = async (id: string) => {
    setActionError(null);
    try {
      await deleteTodo.mutateAsync(id);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not delete todo",
      );
    }
  };

  const [shouldThrow, setShouldThrow] = useState(false);

  const [simulateFailure, setSimulateFailure] = useState(false);

  const toggleFailure = () => {
    const next = !simulateFailure;
    setSimulateFailure(next);
    setSimulateTodoWriteFailure(next);
  };

  if (shouldThrow) {
    throw new Error("Demo render error");
  }

  const { isConnected, isInternetReachable } = useNetworkStatus();
  const offline = isConnected === false || isInternetReachable === false;

  return (
    <SafeAreaView
      style={{
        flex: 1,
        padding: 16,
        backgroundColor: theme === "dark" ? "#111" : "#fff",
      }}
    >
      <View>
        <Text>{offline ? "Offline" : "Online"}</Text>
      </View>
      <Text
        style={{
          fontSize: 24,
          fontWeight: "600",
          color: theme === "dark" ? "#fff" : "#111",
        }}
      >
        Todos
      </Text>
      <Text style={{ color: theme === "dark" ? "#ddd" : "#333" }}>
        Signed in as {user?.email ?? ownerId}
      </Text>
      <Text style={{ color: theme === "dark" ? "#ddd" : "#333" }}>
        {syncMeta.hasPendingWrites ? "Pending sync…" : "Synced"}
      </Text>
      <View style={{ marginVertical: 8 }}>
        <Button
          title="Throw render error (dev)"
          onPress={() => setShouldThrow(true)}
        />
        <Button
          title={
            simulateFailure ? "Simulated failure: ON" : "Simulated failure: OFF"
          }
          onPress={toggleFailure}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginVertical: 8 }}>
        <Button title={`Theme: ${theme}`} onPress={toggleTheme} />
        <Button title="Sign out" onPress={() => void signOut()} />
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginVertical: 8 }}>
        <Button title="All" onPress={() => setFilter("all")} />
        <Button title="Active" onPress={() => setFilter("active")} />
        <Button title="Done" onPress={() => setFilter("completed")} />
      </View>
      <Text style={{ color: theme === "dark" ? "#ddd" : "#333" }}>
        Filter: {filter}
      </Text>

      <View style={{ flexDirection: "row", gap: 8, marginVertical: 12 }}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="New todo title"
          placeholderTextColor="#888"
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: "#999",
            padding: 8,
            color: theme === "dark" ? "#fff" : "#111",
          }}
        />
        <Button
          title={createTodo.isPending ? "Adding..." : "Add"}
          onPress={() => void onAdd()}
        />
      </View>

      {todosQuery.isLoading ? <Text>Loading todos...</Text> : null}
      {todosQuery.error ? <Text>Could not load todos.</Text> : null}
      {actionError ? (
        <Text style={{ color: "crimson" }}>Error: {actionError}</Text>
      ) : null}
      {updateTodo.error ? (
        <Text style={{ color: "crimson" }}>
          Save failed and was rolled back.
        </Text>
      ) : null}

      <FlatList
        data={visibleTodos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={{
              paddingVertical: 8,
              borderBottomWidth: 1,
              borderColor: "#ddd",
            }}
          >
            <Pressable onPress={() => void onToggle(item.id, item.completed)}>
              <Text style={{ color: theme === "dark" ? "#fff" : "#111" }}>
                {item.completed ? "✅" : "⬜️"} {item.title}
              </Text>
            </Pressable>
            <Button title="Delete" onPress={() => void onDelete(item.id)} />
          </View>
        )}
        ListEmptyComponent={
          !todosQuery.isLoading ? <Text>No todos yet.</Text> : undefined
        }
      />
    </SafeAreaView>
  );
}
