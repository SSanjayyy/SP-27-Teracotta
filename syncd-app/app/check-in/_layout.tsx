import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';
import { CheckInProvider } from '@/context/checkin';

// Check-in modal: song (step 1) -> mood + note (step 2) -> result.
export default function CheckInLayout() {
  return (
    <CheckInProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.void } }}>
        <Stack.Screen name="song" />
        <Stack.Screen name="mood" />
        <Stack.Screen name="result" />
      </Stack>
    </CheckInProvider>
  );
}
