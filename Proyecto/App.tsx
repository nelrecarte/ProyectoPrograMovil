import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import StackNavigator from './src/navigation/StackNavigator';
import { AuthProvider } from './src/contexts/AuthContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { LanguageProvider } from './src/contexts/LanguageContext';

//componente interno para poder usar useTheme (debe estar dentro de ThemeProvider)
function AppNavigation() {
  const { isDark } = useTheme();

  return (
    <NavigationContainer>
      <StackNavigator />
      <StatusBar style={isDark ? "light" : "dark"} />
    </NavigationContainer>
  );
}

export default function App() {

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <AppNavigation />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
