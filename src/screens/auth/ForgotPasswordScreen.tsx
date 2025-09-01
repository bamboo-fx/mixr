import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { AuthStackParamList } from "../../types";
import useAuthStore from "../../state/authStore";
import { cn } from "../../utils/cn";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;

const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const { resetPassword } = useAuthStore();

  const handleResetPassword = async () => {
    if (!email) {
      Alert.alert("Error", "Please enter your email address");
      return;
    }

    setIsLoading(true);
    const result = await resetPassword(email);
    setIsLoading(false);

    if (result.success) {
      setEmailSent(true);
      Alert.alert(
        "Email Sent",
        "Password reset instructions have been sent to your email address.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("Login"),
          },
        ]
      );
    } else {
      Alert.alert("Error", result.error || "Failed to send reset email");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 px-6">
          <Pressable
            onPress={() => navigation.goBack()}
            className="flex-row items-center py-4"
          >
            <Ionicons name="arrow-back" size={24} color="#374151" />
            <Text className="ml-2 text-gray-700 text-lg">Back</Text>
          </Pressable>

          <View className="flex-1 justify-center">
            <View className="mb-8">
              <Text className="text-3xl font-bold text-center text-gray-900 mb-2">
                Reset Password
              </Text>
              <Text className="text-lg text-center text-gray-600 px-4">
                Enter your email address and we'll send you instructions to reset your password
              </Text>
            </View>

            {!emailSent ? (
              <View className="space-y-6">
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </Text>
                  <TextInput
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                    placeholder="Enter your email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <Pressable
                  onPress={handleResetPassword}
                  disabled={isLoading}
                  className={cn(
                    "w-full py-3 rounded-lg",
                    isLoading ? "bg-gray-400" : "bg-blue-600"
                  )}
                >
                  <Text className="text-white text-center font-semibold text-lg">
                    {isLoading ? "Sending..." : "Send Reset Email"}
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View className="items-center space-y-4">
                <Ionicons name="mail" size={64} color="#10B981" />
                <Text className="text-xl font-semibold text-gray-900 text-center">
                  Email Sent!
                </Text>
                <Text className="text-gray-600 text-center px-4">
                  Check your email for password reset instructions
                </Text>
                <Pressable
                  onPress={() => navigation.navigate("Login")}
                  className="bg-blue-600 px-6 py-3 rounded-lg mt-4"
                >
                  <Text className="text-white font-semibold">Back to Login</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPasswordScreen;