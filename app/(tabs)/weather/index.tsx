import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WeatherScreen() {
  return (
    <SafeAreaView className="flex-1 bg-surface-900">
      <View className="flex-1 p-4">
        <Text className="text-2xl font-bold text-white mb-4">Weather</Text>
        <Text className="text-surface-400">
          Current weather and forecast will appear here.
        </Text>
      </View>
    </SafeAreaView>
  );
}
