import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AccountStackParamList } from "../types";
import AccountScreen from "../screens/account/AccountScreen";
import EditProfileScreen from "../screens/account/EditProfileScreen";
import SettingsScreen from "../screens/account/SettingsScreen";
import NotificationsScreen from "../screens/account/NotificationsScreen";

const Stack = createNativeStackNavigator<AccountStackParamList>();

const AccountNavigator: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="AccountMain" 
        component={AccountScreen}
        options={{ title: "Account" }}
      />
      <Stack.Screen 
        name="EditProfile" 
        component={EditProfileScreen}
        options={{ title: "Edit Profile" }}
      />
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ title: "Settings" }}
      />
      <Stack.Screen 
        name="Notifications" 
        component={NotificationsScreen}
        options={{ title: "Notifications" }}
      />
    </Stack.Navigator>
  );
};

export default AccountNavigator;