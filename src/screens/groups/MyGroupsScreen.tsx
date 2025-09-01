import React, { useEffect } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { GroupsStackParamList } from "../../types";
import useAuthStore from "../../state/authStore";
import useGroupsStore from "../../state/groupsStore";

type Props = NativeStackScreenProps<GroupsStackParamList, "MyGroupsList">;

const MyGroupsScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuthStore();
  const { groups, isLoading, loadUserGroups } = useGroupsStore();

  useEffect(() => {
    if (user) {
      loadUserGroups(user.id);
    }
  }, [user, loadUserGroups]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1">
        <View className="flex-row justify-between items-center px-4 py-3 bg-white border-b border-gray-200">
          <Text className="text-xl font-bold text-gray-900">My Groups</Text>
          <Pressable
            onPress={() => navigation.navigate("CreateGroup")}
            className="bg-blue-600 px-4 py-2 rounded-lg"
          >
            <Text className="text-white font-semibold">Create</Text>
          </Pressable>
        </View>

        <ScrollView className="flex-1 px-4 py-4">
          {isLoading ? (
            <View className="flex-1 justify-center items-center">
              <Text className="text-gray-500">Loading groups...</Text>
            </View>
          ) : groups.length > 0 ? (
            <View className="space-y-4">
              {groups.map((group) => (
                <Pressable
                  key={group.id}
                  onPress={() => navigation.navigate("GroupDetails", { groupId: group.id })}
                  className="bg-white p-4 rounded-xl shadow-sm border border-gray-200"
                >
                  <View className="flex-row items-center">
                    <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center mr-3">
                      <Ionicons name="people" size={24} color="#3B82F6" />
                    </View>
                    <View className="flex-1">
                      <Text className="font-semibold text-gray-900 text-lg">
                        {group.name}
                      </Text>
                      <Text className="text-gray-600 text-sm mt-1">
                        {group.description}
                      </Text>
                      <View className="flex-row items-center mt-2">
                        <Text className="text-blue-600 text-sm">
                          {group.members.length} members
                        </Text>
                        <Text className="text-gray-400 mx-2">•</Text>
                        <Text className="text-yellow-600 text-sm">
                          ⭐ {group.mixerScore.toFixed(1)}
                        </Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <View className="flex-1 justify-center items-center py-12">
              <Ionicons name="people-outline" size={64} color="#9CA3AF" />
              <Text className="text-xl font-semibold text-gray-900 mt-4">
                No Groups Yet
              </Text>
              <Text className="text-gray-600 text-center mt-2 px-8">
                Create your first group to start organizing mixers with friends
              </Text>
              <Pressable
                onPress={() => navigation.navigate("CreateGroup")}
                className="bg-blue-600 px-6 py-3 rounded-lg mt-6"
              >
                <Text className="text-white font-semibold">Create Group</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default MyGroupsScreen;