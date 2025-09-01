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
import { AuthStackParamList, LoginForm } from "../../types";
import useAuthStore from "../../state/authStore";
import { cn } from "../../utils/cn";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const { signIn } = useAuthStore();

  const handleLogin = async () => {
    if (!form.email || !form.password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    const result = await signIn(form);
    setIsLoading(false);

    if (!result.success) {
      Alert.alert("Login Failed", result.error || "An error occurred");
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
          <View className="flex-1 justify-center px-6">
            <View className="mb-8">
              <Text className="text-3xl font-bold text-center text-gray-900 mb-2">
                Welcome Back
              </Text>
              <Text className="text-lg text-center text-gray-600">
                Sign in to your account
              </Text>
            </View>

            <View className="space-y-4">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Email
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
                  Password
                </Text>
                <TextInput
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                  placeholder="Enter your password"
                  value={form.password}
                  onChangeText={(text) => setForm({ ...form, password: text })}
                  secureTextEntry
                />
              </View>

              <Pressable
                onPress={() => navigation.navigate("ForgotPassword")}
                className="self-end"
              >
                <Text className="text-blue-600 text-sm">Forgot Password?</Text>
              </Pressable>

              <Pressable
                onPress={handleLogin}
                disabled={isLoading}
                className={cn(
                  "w-full py-3 rounded-lg mt-6",
                  isLoading ? "bg-gray-400" : "bg-blue-600"
                )}
              >
                <Text className="text-white text-center font-semibold text-lg">
                  {isLoading ? "Signing In..." : "Sign In"}
                </Text>
              </Pressable>

              <View className="flex-row justify-center items-center mt-6">
                <Text className="text-gray-600">Don't have an account? </Text>
                <Pressable onPress={() => navigation.navigate("Register")}>
                  <Text className="text-blue-600 font-semibold">Sign Up</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;