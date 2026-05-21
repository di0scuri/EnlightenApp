import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import SplashScreen from "./SplashScreen";
import MainMenu from "./MainMenu";
import SwitchControl from "./SwitchControl"; // your existing App.js renamed

const Stack = createNativeStackNavigator();

export default function Root() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: "fade" }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="MainMenu" component={MainMenu} />
        <Stack.Screen name="SwitchControl" component={SwitchControl} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}