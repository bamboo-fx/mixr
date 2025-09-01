import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { MainTabParamList } from "../types";
import GroupsNavigator from "./GroupsNavigator";
import HomeScreen from "../screens/home/HomeScreen";
import MixersNavigator from "./MixersNavigator";
import AccountNavigator from "./AccountNavigator";

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === "MyGroups") {
            iconName = focused ? "people" : "people-outline";
          } else if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Mixers") {
            iconName = focused ? "calendar" : "calendar-outline";
          } else if (route.name === "Account") {
            iconName = focused ? "person" : "person-outline";
          } else {
            iconName = "help-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#007AFF",
        tabBarInactiveTintColor: "gray",
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="MyGroups" 
        component={GroupsNavigator}
        options={{ tabBarLabel: "My Groups" }}
      />
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ tabBarLabel: "Home" }}
      />
      <Tab.Screen 
        name="Mixers" 
        component={MixersNavigator}
        options={{ tabBarLabel: "Mixers" }}
      />
      <Tab.Screen 
        name="Account" 
        component={AccountNavigator}
        options={{ tabBarLabel: "Account" }}
      />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;