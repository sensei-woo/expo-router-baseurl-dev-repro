import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export default function Index() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <Text testID="title">Home</Text>
      {/* With experiments.baseUrl = "/embed", this anchor's href is
          "/embed/about" in the exported site but "/about" in development. */}
      <Link href="/about" testID="about-link">
        <Text>Go to /about</Text>
      </Link>
    </View>
  );
}
