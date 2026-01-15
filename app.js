import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import semua screen
import DashboardScreen from './app/(tabs)/dashboard';
import KHSScreen from './app/(tabs)/khs';
import LoginScreen from './app/(tabs)/login';
import WelcomeScreen from './app/(tabs)/welcome';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Welcome"
        screenOptions={{
          headerShown: false, // Sembunyikan header default
        }}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="KHS" component={KHSScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}