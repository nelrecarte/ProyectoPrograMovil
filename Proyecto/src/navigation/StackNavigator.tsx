import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Login from '../screens/Login';
import Register from '../screens/Register';
import Home from '../screens/Home';
import { useTheme } from '../contexts/ThemeContext';
import { i18n, useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

//1. declarar tipado: pantallas junto con sus parametros
export type RootStackParamList = {
    LoginScreen: undefined;
    RegisterScreen: undefined;
    HomeScreen: undefined;   //el correo ya no viaja por parametro: se lee del AuthContext
}

//2. crear el componente StackNavigator, que se encarga de manejar la navegacion en la aplicacion
const Stack = createNativeStackNavigator<RootStackParamList>();

//3. utilizar el componente StackNavigator
export default function StackNavigator() {
    const { colors } = useTheme();
    const { user } = useAuth();
    useLanguage(); //suscribe el navegador al idioma para actualizar los titulos

    //las pantallas dependen del estado global de autenticacion:
    //con sesion -> Home; sin sesion -> Login y Register.
    //al iniciar o cerrar sesion, el navegador cambia solo de pantalla
    return (
        <Stack.Navigator
            screenOptions={{
                //cabecera verde (la misma de la pantalla Home) sin linea de sombra
                headerStyle: { backgroundColor: colors.hero },
                headerTintColor: colors.onHero,
                headerShadowVisible: false,
                headerTitleStyle: { fontWeight: '700' },
            }}
        >
            {user ? (
                <Stack.Screen
                    name="HomeScreen"
                    component={Home}
                    options={{ title: i18n.t("homeScreenTitle") }}
                />
            ) : (
                <>
                    <Stack.Screen
                        name="LoginScreen"
                        component={Login}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="RegisterScreen"
                        component={Register}
                        options={{ title: i18n.t("registerScreenTitle") }}
                    />
                </>
            )}
        </Stack.Navigator>
    );
}
