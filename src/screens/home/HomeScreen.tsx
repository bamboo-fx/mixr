import React, { useEffect } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useAuthStore from "../../state/authStore";
import useMixersStore from "../../state/mixersStore";
import useGroupsStore from "../../state/groupsStore";

const HomeScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { currentProposals, highlights, leaderboard, isLoading, loadUserMixers } = useMixersStore();
  const { groups, loadUserGroups } = useGroupsStore();

  useEffect(() => {
    if (user) {
      loadUserMixers(user.id);
      loadUserGroups(user.id);
    }
  }, [user, loadUserMixers, loadUserGroups]);

  const handleRefresh = async () => {
    if (user) {
      await Promise.all([
        loadUserMixers(user.id),
        loadUserGroups(user.id)
      ]);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
      >
        <View className="px-4 py-6">
          <Text className="text-2xl font-bold text-gray-900 mb-6">
            Welcome back, {user?.firstName}!
          </Text>

          {/* Current Proposals Section */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-3">
              Current Proposals
            </Text>
            {currentProposals.length > 0 ? (
              <View className="space-y-3">
                {currentProposals.slice(0, 3).map((mixer) => (
                  <View
                    key={mixer.id}
                    className="bg-white p-4 rounded-lg shadow-sm border border-gray-200"
                  >
                    <Text className="font-semibold text-gray-900">{mixer.name}</Text>
                    <Text className="text-gray-600 text-sm mt-1">{mixer.theme}</Text>
                    <Text className="text-blue-600 text-sm mt-2">
                      {mixer.participatingGroups.length} groups invited
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View className="bg-white p-6 rounded-lg border border-gray-200">
                <Text className="text-gray-500 text-center">
                  No current proposals
                </Text>
              </View>
            )}
          </View>

          {/* Highlights Section */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-3">
              Highlights
            </Text>
            {highlights.length > 0 ? (
              <View className="space-y-3">
                {highlights.slice(0, 2).map((mixer) => (
                  <View
                    key={mixer.id}
                    className="bg-white p-4 rounded-lg shadow-sm border border-gray-200"
                  >
                    <Text className="font-semibold text-gray-900">{mixer.name}</Text>
                    <Text className="text-gray-600 text-sm mt-1">{mixer.theme}</Text>
                    <View className="flex-row items-center mt-2">
                      <Text className="text-yellow-600 text-sm">
                        ⭐ {mixer.averageRating.toFixed(1)}
                      </Text>
                      <Text className="text-gray-500 text-sm ml-2">
                        {new Date(mixer.date).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View className="bg-white p-6 rounded-lg border border-gray-200">
                <Text className="text-gray-500 text-center">
                  No highlights yet
                </Text>
              </View>
            )}
          </View>

          {/* Mixers of the Week Leaderboard */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-3">
              Mixers of the Week
            </Text>
            {leaderboard.length > 0 ? (
              <View className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                {leaderboard.slice(0, 5).map((mixer, index) => (
                  <View
                    key={mixer.id}
                    className={`p-4 flex-row items-center justify-between ${
                      index < leaderboard.length - 1 ? "border-b border-gray-100" : ""
                    }`}
                  >
                    <View className="flex-1">
                      <View className="flex-row items-center">
                        <Text className="text-lg font-bold text-gray-900 mr-3">
                          #{index + 1}
                        </Text>
                        <View>
                          <Text className="font-semibold text-gray-900">
                            {mixer.name}
                          </Text>
                          <Text className="text-gray-600 text-sm">
                            {mixer.theme}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <Text className="text-yellow-600 font-semibold">
                      ⭐ {mixer.averageRating.toFixed(1)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View className="bg-white p-6 rounded-lg border border-gray-200">
                <Text className="text-gray-500 text-center">
                  No leaderboard data yet
                </Text>
              </View>
            )}
          </View>

          {/* Quick Stats */}
          <View className="bg-white p-4 rounded-lg border border-gray-200">
            <Text className="text-lg font-semibold text-gray-900 mb-3">
              Quick Stats
            </Text>
            <View className="flex-row justify-around">
              <View className="items-center">
                <Text className="text-2xl font-bold text-blue-600">
                  {groups.length}
                </Text>
                <Text className="text-gray-600 text-sm">Groups</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-green-600">
                  {currentProposals.length}
                </Text>
                <Text className="text-gray-600 text-sm">Proposals</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-purple-600">
                  {highlights.length}
                </Text>
                <Text className="text-gray-600 text-sm">Highlights</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;