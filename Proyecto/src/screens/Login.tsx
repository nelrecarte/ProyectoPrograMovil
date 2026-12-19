import { useState } from "react";
import { View, Text, StyleSheet, Alert, ScrollView } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { RootStackParamList } from "../navigation/StackNavigator";
import { useAuth } from "../contexts/AuthContext";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";
import { i18n, useLanguage } from "../contexts/LanguageContext";
import { isValidEmail } from "../utils/validation";

type props = NativeStackScreenProps<RootStackParamList, 'LoginScreen'>;

export default function Login({ navigation }: props) {
    //hooks de react: useState
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const { login } = useAuth();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    useLanguage(); //vuelve a renderizar la pantalla cuando cambia el idioma

    const styles = getStyles(colors);

    const handleOnPressLogIn = async () => {
        //1. validar los campos antes de llamar a Supabase
        if (!email.trim() || !password) {
            Alert.alert(i18n.t("error"), i18n.t("requiredFields"));
            return;
        }
        if (!isValidEmail(email)) {
            Alert.alert(i18n.t("error"), i18n.t("invalidEmail"));
            return;
        }
        //2. iniciar sesion; si funciona, el StackNavigator muestra Home automaticamente
        try {
            await login(email.trim(), password);
        } catch (error: any) {
            Alert.alert(i18n.t("loginError"), error.message);
        }
    }

    const handleOnPressSignUp = () => {
        navigation.navigate("RegisterScreen");
    }

    const handleOnPressForgotPwd = () => {
        console.log("Recuperar contraseña");
    }

    return (
        <ScrollView
            style={styles.pantalla}
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled">
            {/* cabecera verde con la marca; el padding superior respeta la barra de estado */}
            <View style={[styles.hero, { paddingTop: insets.top + 40 }]}>
                <View style={styles.logo}>
                    <MaterialIcons name="agriculture" size={44} color={colors.onHero} />
                </View>
                <Text style={styles.title}>FincaSmart</Text>
                <Text style={styles.subtitle}>{i18n.t("appSubtitle")}</Text>
            </View>

            <View style={styles.formulario}>
                <CustomInput
                    onChangeText={setEmail}
                    value={email}
                    placeholder={i18n.t("email")}
                    type='email'
                />
                <CustomInput
                    onChangeText={setPassword}
                    value={password}
                    placeholder={i18n.t("password")}
                    type='password'
                />
                <View style={styles.buttonsContainer}>
                    <CustomButton title={i18n.t("signIn")} onPressButton={handleOnPressLogIn} />
                    <CustomButton title={i18n.t("createAccount")} onPressButton={handleOnPressSignUp} variant='secondary' />
                    <CustomButton title={i18n.t("forgotPassword")} onPressButton={handleOnPressForgotPwd} variant='tertiary' />
                </View>
            </View>
        </ScrollView>
    );
}

//los estilos dependen de los colores del tema activo
const getStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        pantalla: {
            backgroundColor: colors.background,
        },
        container: {
            flexGrow: 1,
            backgroundColor: colors.background,
        },
        hero: {
            backgroundColor: colors.hero,
            alignItems: 'center',
            paddingBottom: 44,
            paddingHorizontal: 24,
            borderBottomLeftRadius: 36,
            borderBottomRightRadius: 36,
        },
        logo: {
            width: 84,
            height: 84,
            borderRadius: 42,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255,255,255,0.12)',
            borderWidth: 2,
            borderColor: colors.accent,
            marginBottom: 14,
        },
        title: {
            fontSize: 32,
            fontWeight: '700',
            color: colors.onHero,
        },
        subtitle: {
            fontSize: 15,
            color: colors.onHeroMuted,
            marginTop: 4,
            textAlign: 'center',
        },
        formulario: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 24,
            paddingVertical: 24,
        },
        buttonsContainer: {
            padding: 15,
            alignItems: 'center',
        }
    });
