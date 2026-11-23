import { Screen, TabHeader, EmptyState } from '@/components/ui';
import { isDemoMode } from '@/lib/mockData';

// My Week: placeholder tab. The weekly pet diary screen is scheduled for after test fixes
// (by Mon Nov 30): mood calendar + template diary from getMyCheckIns() in lib/pet.ts.
export default function WeekScreen() {
  return (
    <Screen>
      <TabHeader title="My Week" demo={isDemoMode} />
      <EmptyState message="Your weekly diary is coming soon. Keep checking in and it will fill up here." />
    </Screen>
  );
}
