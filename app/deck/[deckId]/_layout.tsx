import { Stack } from 'expo-router';

export default function DeckStackLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: '카드 목록',
          headerBackTitle: '덱',
        }}
      />
      <Stack.Screen
        name="study"
        options={{
          title: '학습',
        }}
      />
    </Stack>
  );
}
