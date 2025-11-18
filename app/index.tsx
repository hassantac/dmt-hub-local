import { Redirect } from 'expo-router';
import { XStack } from 'tamagui';

export default function App() {
  return (
    <XStack f={1} bg='#fff'>
      <Redirect href='/auth/login' />
    </XStack>
  );
}
