import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GroupsStackParamList } from "../types";
import MyGroupsScreen from "../screens/groups/MyGroupsScreen";
import GroupDetailsScreen from "../screens/groups/GroupDetailsScreen";
import CreateGroupScreen from "../screens/groups/CreateGroupScreen";
import EditGroupScreen from "../screens/groups/EditGroupScreen";

const Stack = createNativeStackNavigator<GroupsStackParamList>();

const GroupsNavigator: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="MyGroupsList" 
        component={MyGroupsScreen}
        options={{ title: "My Groups" }}
      />
      <Stack.Screen 
        name="GroupDetails" 
        component={GroupDetailsScreen}
        options={{ title: "Group Details" }}
      />
      <Stack.Screen 
        name="CreateGroup" 
        component={CreateGroupScreen}
        options={{ title: "Create Group", presentation: "modal" }}
      />
      <Stack.Screen 
        name="EditGroup" 
        component={EditGroupScreen}
        options={{ title: "Edit Group", presentation: "modal" }}
      />
    </Stack.Navigator>
  );
};

export default GroupsNavigator;