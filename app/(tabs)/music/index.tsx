import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MusicScreen() {
  return (
    <SafeAreaView className="flex-1 bg-surface-900">
      <View className="flex-1 p-4">
        <Text className="text-2xl font-bold text-white mb-4">Music Library</Text>
        <Text className="text-surface-400">
          Your local music library will appear here.
        </Text>
      </View>
    </SafeAreaView>
  );
}
