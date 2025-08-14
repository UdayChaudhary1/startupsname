import React, { useState, useContext } from "react";
import {
  StyleSheet,
  SafeAreaView,
  View,
  TouchableOpacity,
  Text,
  TextInput,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import API from "../utils/api";
import { AuthContext } from "../context/AuthContext";

export default function OtpScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [code, setCode] = useState("");
  const router = useRouter();
  const { login } = useContext(AuthContext);

  const verifyOtp = async () => {
    try {
      const res = await API.post("/auth/verify-otp", {
        phoneNumber: phone,
        code,
      });
      await login(res.data.accessToken, res.data.refreshToken);
      router.replace("/home");
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || "Invalid OTP");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F4EFF3" }}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerAction}
        >
          <Feather color="#F82E08" name="arrow-left" size={24} />
        </TouchableOpacity>

        <Text style={styles.title}>Enter Code</Text>

        <Text style={styles.subtitle}>
          We sent a code to <Text style={{ color: "#222" }}>{phone}</Text>,
          please enter it to continue.
        </Text>
      </View>

      <View style={styles.form}>
        <View style={styles.formInput}>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus={true}
            caretHidden={true}
            keyboardType="number-pad"
            onChangeText={(value) => setCode(value.slice(0, 6))}
            returnKeyType="done"
            style={styles.formInputControl}
            value={code}
          />

          <View style={styles.formInputOverflow}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Text key={index} style={styles.formInputChar}>
                {code[index] || (
                  <Text style={styles.formInputCharEmpty}>-</Text>
                )}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.formAction}>
          <TouchableOpacity onPress={verifyOtp}>
            <View style={styles.btn}>
              <Text style={styles.btnText}>Submit</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity onPress={() => console.log("Resend OTP")}>
        <Text style={styles.formFooter}>
          {" "}
          Didn&apos;t get the code?{" "}
          <Text style={styles.formLink}>Resend code</Text>
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  /** Header */
  header: {
    paddingHorizontal: 24,
    marginBottom: 28,
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffdada",
    marginBottom: 16,
  },
  /** Form */
  form: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    paddingHorizontal: 24,
  },
  formInput: {
    position: "relative",
    backgroundColor: "#fff",
    borderRadius: 12,
  },
  formInputControl: {
    height: 60,
    color: "transparent",
    paddingHorizontal: 16,
    zIndex: 2,
  },
  formInputOverflow: {
    zIndex: 1,
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
    bottom: 0,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 16,
  },
  formInputChar: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    lineHeight: 60,
    fontSize: 34,
    textAlign: "center",
    fontWeight: "600",
  },
  formInputCharEmpty: {
    color: "#BBB9BC",
    fontWeight: "400",
  },
  formAction: {
    marginVertical: 24,
  },
  formFooter: {
    marginTop: "auto",
    marginBottom: 24,
    paddingHorizontal: 24,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "400",
    color: "#9fa5af",
    textAlign: "center",
  },
  formLink: {
    textAlign: "right",
    fontWeight: "600",
    color: "#F82E08",
    textDecorationLine: "underline",
    textDecorationColor: "#F82E08",
    textDecorationStyle: "solid",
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
