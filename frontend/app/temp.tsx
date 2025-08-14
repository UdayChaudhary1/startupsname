import React, { useContext } from "react";
import { View, Text, Button } from "react-native";
import { AuthContext } from "../context/AuthContext";
import { useRouter } from "expo-router";

export default function TempScreen() {
  const { logout } = useContext(AuthContext);
  const router = useRouter();

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Welcome! You are logged in.</Text>
      <Button
        title="Logout"
        onPress={async () => {
          await logout();
          router.replace("/");
        }}
      />

      <Text>Go to home page.</Text>
      <Button
        title="home"
        onPress={async () => {
          router.replace("/home");
        }}
      />
    </View>
  );
}
