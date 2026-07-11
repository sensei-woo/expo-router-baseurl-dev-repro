import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export default function About() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <Text testID="title">About</Text>
      <Link href="/" testID="home-link">
        <Text>Back home</Text>
      </Link>
    </View>
  );
}
