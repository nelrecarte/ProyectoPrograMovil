import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { RootStackParamList } from "../navigation/StackNavigator";
import { useAuth } from "../contexts/AuthContext";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";
import { i18n, useLanguage } from "../contexts/LanguageContext";

type props = NativeStackScreenProps<RootStackParamList, 'LoginScreen'>;

export default function Login({ navigation }: props) {
    //hooks de react: useState
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const { login } = useAuth();
    const { colors } = useTheme();
    useLanguage(); //vuelve a renderizar la pantalla cuando cambia el idioma

    const styles = getStyles(colors);

    const handleOnPressLogIn = async () => {
        try {
            await login(email, password);
            navigation.navigate("HomeScreen", { email });
        } catch (error) {
            console.log(error);
        }
    }

    const handleOnPressSignUp = () => {
        navigation.navigate("RegisterScreen");
    }

    const handleOnPressForgotPwd = () => {
        console.log("Recuperar contraseña");
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>FincaSmart</Text>
            <Text style={styles.subtitle}>{i18n.t("appSubtitle")}</Text>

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
    );
}

//los estilos dependen de los colores del tema activo
const getStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        container: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.background,
        },
        title: {
            fontSize: 30,
            fontWeight: '700',
            color: colors.primary,
        },
        subtitle: {
            fontSize: 15,
            color: colors.textSecondary,
            marginBottom: 20,
        },
        buttonsContainer: {
            padding: 15,
            alignItems: 'center',
        }
    });
