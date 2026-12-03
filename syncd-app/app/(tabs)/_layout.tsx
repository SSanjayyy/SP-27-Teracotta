import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { colors } from '@/constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

// Exactly 3 tabs after the pivot: Pet, My Week, Settings. Other screens (check-in, adopt,
// connect-spotify, legal) live outside the tabs in app/.
const TABS: { name: string; title: string; icon: IconName; iconActive: IconName }[] = [
  { name: 'index', title: 'Pet', icon: 'happy-outline', iconActive: 'happy' },
  { name: 'week', title: 'My Week', icon: 'calendar-outline', iconActive: 'calendar' },
  { name: 'settings', title: 'Settings', icon: 'settings-outline', iconActive: 'settings' },
];

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.electricGlow,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarActiveBackgroundColor: colors.electricDim,
        tabBarStyle: {
          backgroundColor: colors.void,
          borderTopColor: colors.borderStrong,
          height: 68,
          paddingTop: 6,
          paddingBottom: 8,
          paddingHorizontal: 12,
          // Same phone-width column as the screens on wide web windows.
          width: '100%',
          maxWidth: 560,
          alignSelf: 'center',
        },
        tabBarItemStyle: { borderRadius: 16, marginHorizontal: 6 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        sceneStyle: { backgroundColor: colors.void },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons name={focused ? tab.iconActive : tab.icon} size={size} color={color as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
