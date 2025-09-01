import React, { useEffect } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, Text } from "react-native";
import useAuthStore from "../state/authStore";
import { notificationService } from "../services/notificationService";
import AuthNavigator from "./AuthNavigator";
import MainTabNavigator from "./MainTabNavigator";
import { RootStackParamList } from "../types";

const Stack = createNativeStackNavigator<RootStackParamList>();

const LoadingScreen = () => (
  <View className="flex-1 items-center justify-center bg-white">
    <Text className="text-lg text-gray-600">Loading...</Text>
  </View>
);

const AppNavigator: React.FC = () => {
  const { user, isLoading, isAuthenticated, initialize } = useAuthStore();

  useEffect(() => {
    // Initialize auth state listener
    const unsubscribe = initialize();
    
    // Initialize notifications
    notificationService.initialize();

    return unsubscribe;
  }, [initialize]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated && user ? (
        <Stack.Screen name="Main" component={MainTabNavigator} />
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;