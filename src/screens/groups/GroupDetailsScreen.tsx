import React from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { GroupsStackParamList } from "../../types";

type Props = NativeStackScreenProps<GroupsStackParamList, "GroupDetails">;

const GroupDetailsScreen: React.FC<Props> = ({ route }) => {
  const { groupId } = route.params;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-center items-center">
        <Text className="text-xl">Group Details Screen</Text>
        <Text className="text-gray-600 mt-2">Group ID: {groupId}</Text>
      </View>
    </SafeAreaView>
  );
};

export default GroupDetailsScreen;