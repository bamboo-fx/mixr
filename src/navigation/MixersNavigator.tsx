import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MixersStackParamList } from "../types";
import MixersScreen from "../screens/mixers/MixersScreen";
import MixerDetailsScreen from "../screens/mixers/MixerDetailsScreen";
import CreateMixerScreen from "../screens/mixers/CreateMixerScreen";
import EditMixerScreen from "../screens/mixers/EditMixerScreen";

const Stack = createNativeStackNavigator<MixersStackParamList>();

const MixersNavigator: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="MixersList" 
        component={MixersScreen}
        options={{ title: "Mixers" }}
      />
      <Stack.Screen 
        name="MixerDetails" 
        component={MixerDetailsScreen}
        options={{ title: "Mixer Details" }}
      />
      <Stack.Screen 
        name="CreateMixer" 
        component={CreateMixerScreen}
        options={{ title: "Create Mixer", presentation: "modal" }}
      />
      <Stack.Screen 
        name="EditMixer" 
        component={EditMixerScreen}
        options={{ title: "Edit Mixer", presentation: "modal" }}
      />
    </Stack.Navigator>
  );
};

export default MixersNavigator;