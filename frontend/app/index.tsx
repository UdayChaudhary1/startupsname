import React, { useState } from "react";
import {
  StyleSheet,
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import API from "../utils/api";

const INPUT_OFFSET = 50;

export default function PhoneInputScreen() {
  const [phone, setPhone] = useState("");
  const router = useRouter();

  const sendOtp = async () => {
    console.log(phone);
    try {
      await API.post("/auth/send-otp", { phoneNumber: phone });
      router.push({ pathname: "/otp", params: { phone } });
    } catch (err: any) {
      console.log("Error full object:", JSON.stringify(err, null, 2));
      console.log("Error response:", err.response?.data);
      Alert.alert("Error", err.response?.data?.message || "Failed to send OTP");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F4EFF3" }}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Enter your phone</Text>
          <Text style={styles.subtitle}>
            You will receive a 4 digit code to verify your account
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Phone Input */}
          <View style={styles.input}>
            <Text style={styles.inputLabel}>+91</Text>
            <TextInput
              clearButtonMode="while-editing"
              keyboardType="phone-pad"
              onChangeText={(text) => setPhone(text)}
              placeholder="Phone number"
              placeholderTextColor="#505060"
              returnKeyType="done"
              style={styles.inputControl}
              value={phone}
            />
          </View>

          {/* Continue Button */}
          <View style={styles.formAction}>
            <TouchableOpacity onPress={sendOtp}>
              <View style={styles.btn}>
                <View style={{ width: 32 }} />
                <Text style={styles.btnText}>Continue</Text>
                <MaterialCommunityIcons
                  color="#fff"
                  name="arrow-right"
                  size={20}
                  style={{ marginLeft: 12 }}
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
  header: {
    marginVertical: 36,
  },
  title: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#181818",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "500",
    color: "#889797",
  },
  form: {
    marginBottom: 24,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
  },
  formAction: {
    marginVertical: 12,
  },
  input: {
    marginBottom: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
  },
  inputLabel: {
    // backgroundColor: "#f3eff6",
    position: "absolute",
    width: INPUT_OFFSET,
    lineHeight: 44,
    top: 0,
    left: 0,
    bottom: 0,
    marginHorizontal: 12,
    fontSize: 15,
    fontWeight: "500",
    color: "#222",
    paddingLeft: 5,
  },
  inputControl: {
    height: 44,
    // color: "transparent",
    paddingLeft: INPUT_OFFSET,
    paddingRight: 24,
    borderRadius: 12,
    fontSize: 15,
    fontWeight: "500",
    borderWidth: 1,
    borderColor: "transparent",
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 1,
    backgroundColor: "#F82E08",
    borderColor: "#F82E08",
  },
  btnText: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "bold",
    color: "#fff",
  },
});
