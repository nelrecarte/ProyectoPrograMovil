import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import StackNavigator from './src/navigation/StackNavigator';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { LanguageProvider } from './src/contexts/LanguageContext';

//componente interno para poder usar useTheme y useAuth (deben estar dentro de sus Providers)
function AppNavigation() {
  const { colors } = useTheme();
  const { loading } = useAuth();

  //mientras se revisa si hay una sesion guardada, se muestra un indicador de carga
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StackNavigator />
      {/* todas las pantallas empiezan con la cabecera verde: iconos siempre claros */}
      <StatusBar style="light" />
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
