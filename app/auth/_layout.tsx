import { Redirect, Stack } from 'expo-router';
import useGlobalState from 'states/global.state';

export default function AppLayout() {
  const { user } = useGlobalState();

  if (!!user) {
    return <Redirect href='/private/home' />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
