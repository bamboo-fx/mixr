import React from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CreateMixerScreen: React.FC = () => {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-center items-center">
        <Text className="text-xl">Create Mixer Screen</Text>
      </View>
    </SafeAreaView>
  );
};

export default CreateMixerScreen;
