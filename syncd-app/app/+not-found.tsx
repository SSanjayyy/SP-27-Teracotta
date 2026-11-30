import { Redirect } from 'expo-router';

import { useAuth } from '@/context/auth';

// Any address that doesn't match (e.g. opening plain localhost:8081 while signed out on
// SDK 58 web) goes to the right starting screen instead of "Unmatched Route".
export default function NotFound() {
  const { isSignedIn } = useAuth();
  return <Redirect href={isSignedIn ? '/' : '/sign-in'} />;
}
