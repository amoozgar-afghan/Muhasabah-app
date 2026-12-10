import { StyleSheet, Text, View } from 'react-native';

// T01 placeholder; T04 replaces this with the onboarding/tabs redirect.
export default function Index() {
  return (
    <View style={styles.container}>
      <Text>Muhasabah</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
