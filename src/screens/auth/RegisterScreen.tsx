import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList, RegisterForm } from "../../types";
import useAuthStore from "../../state/authStore";
import { cn } from "../../utils/cn";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const [form, setForm] = useState<RegisterForm>({
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastInitial: "",
    phoneNumber: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const { signUp } = useAuthStore();

  const handleRegister = async () => {
    if (!form.email || !form.password || !form.firstName || !form.lastInitial) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    if (form.password !== form.confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    if (form.password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    const result = await signUp(form);
    setIsLoading(false);

    if (!result.success) {
      Alert.alert("Registration Failed", result.error || "An error occurred");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 justify-center px-6 py-8">
            <View className="mb-8">
              <Text className="text-3xl font-bold text-center text-gray-900 mb-2">
                Create Account
              </Text>
              <Text className="text-lg text-center text-gray-600">
                Join the mixer community
              </Text>
            </View>

            <View className="space-y-4">
              <View className="flex-row space-x-3">
                <View className="flex-1">
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    First Name *
                  </Text>
                  <TextInput
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                    placeholder="First name"
                    value={form.firstName}
                    onChangeText={(text) => setForm({ ...form, firstName: text })}
                    autoCapitalize="words"
                  />
                </View>
                <View className="w-20">
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Last Initial *
                  </Text>
                  <TextInput
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-center"
                    placeholder="L"
                    value={form.lastInitial}
                    onChangeText={(text) => setForm({ ...form, lastInitial: text.charAt(0).toUpperCase() })}
                    maxLength={1}
                    autoCapitalize="characters"
                  />
                </View>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Email *
                </Text>
                <TextInput
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                  placeholder="Enter your email"
                  value={form.email}
                  onChangeText={(text) => setForm({ ...form, email: text })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Phone Number (Optional)
                </Text>
                <TextInput
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                  placeholder="Enter your phone number"
                  value={form.phoneNumber}
                  onChangeText={(text) => setForm({ ...form, phoneNumber: text })}
                  keyboardType="phone-pad"
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Password *
                </Text>
                <TextInput
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                  placeholder="Create a password"
                  value={form.password}
                  onChangeText={(text) => setForm({ ...form, password: text })}
                  secureTextEntry
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </Text>
                <TextInput
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChangeText={(text) => setForm({ ...form, confirmPassword: text })}
                  secureTextEntry
                />
              </View>

              <Pressable
                onPress={handleRegister}
                disabled={isLoading}
                className={cn(
                  "w-full py-3 rounded-lg mt-6",
                  isLoading ? "bg-gray-400" : "bg-blue-600"
                )}
              >
                <Text className="text-white text-center font-semibold text-lg">
                  {isLoading ? "Creating Account..." : "Create Account"}
                </Text>
              </Pressable>

              <View className="flex-row justify-center items-center mt-6">
                <Text className="text-gray-600">Already have an account? </Text>
                <Pressable onPress={() => navigation.navigate("Login")}>
                  <Text className="text-blue-600 font-semibold">Sign In</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default RegisterScreen;