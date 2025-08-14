import React from "react";
import { View, Text, Button } from "react-native";
import { useRouter } from "expo-router";

export default function HomeScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Go to /temp.</Text>
      <Button
        title="Temp Page"
        onPress={async () => {
          router.replace("/temp");
        }}
      />
    </View>
  );
}
