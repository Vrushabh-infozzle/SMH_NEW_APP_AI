import { Redirect } from 'expo-router';
import { useAuthStore } from '@/features/auth/presentation/stores/auth.store';

export default function Index() {
  const status = useAuthStore((s) => s.status);
  return <Redirect href={status === 'authenticated' ? '/(tabs)' : '/(auth)/splash'} />;
}
