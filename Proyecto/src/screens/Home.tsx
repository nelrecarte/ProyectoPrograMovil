import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MaterialIcons } from "@expo/vector-icons";
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { RootStackParamList } from "../navigation/StackNavigator";
import TarjetaIndicador from "../components/TarjetaIndicador";
import CustomButton from "../components/CustomButton";
import { indicadores, proximasActividades } from "../data/finca";
import { TipoActividad } from "../utils/types/Finca";
import { useAuth } from "../contexts/AuthContext";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";
import { i18n, useLanguage } from "../contexts/LanguageContext";

type props = NativeStackScreenProps<RootStackParamList, 'HomeScreen'>;

//icono segun el tipo de actividad (operador ternario encadenado)
const getIconoActividad = (tipo: TipoActividad): keyof typeof MaterialIcons.glyphMap =>
    tipo === "vacuna" ? "vaccines" :
        tipo === "revision" ? "medical-services" : "event-note";

export default function Home({ navigation }: props) {
    //los datos del usuario se leen del estado global de autenticacion
    const { user, logout } = useAuth();
    const { colors, isDark, toggleTheme } = useTheme();
    const { language, changeLanguage } = useLanguage();

    const styles = getStyles(colors);

    const handleOnPressRegistrarAnimal = () => {
        console.log("Registrar animal");
    }

    const handleOnPressAgregarActividad = () => {
        console.log("Agregar actividad");
    }

    const handleOnPressCerrarSesion = async () => {
        //al cerrar sesion, user pasa a null y el StackNavigator vuelve a Login automaticamente
        try {
            await logout();
        } catch (error: any) {
            Alert.alert(i18n.t("logoutError"), error.message);
        }
    }

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.saludo}>{i18n.t("welcome")}{user?.nombre ? `, ${user.nombre}` : ""}</Text>
            <Text style={styles.email}>{user?.email}</Text>

            <Text style={styles.seccion}>{i18n.t("farmSummary")}</Text>
            <View style={styles.cuadricula}>
                {indicadores.map((indicador) => (
                    <TarjetaIndicador
                        key={indicador.id}
                        titulo={indicador.titulo}
                        valor={indicador.valor}
                        icono={indicador.icono}
                        color={indicador.color}
                    />
                ))}
            </View>

            <Text style={styles.seccion}>{i18n.t("upcomingActivities")}</Text>
            {proximasActividades.map((actividad) => (
                <View key={actividad.id} style={styles.actividad}>
                    <MaterialIcons name={getIconoActividad(actividad.tipo)} size={24} color={colors.primary} />
                    <View style={styles.actividadTexto}>
                        <Text style={styles.actividadTitulo}>{actividad.titulo}</Text>
                        <Text style={styles.actividadFecha}>{actividad.fecha}</Text>
                    </View>
                </View>
            ))}

            {/* preferencias: tema (ThemeContext) e idioma (LanguageContext) */}
            <Text style={styles.seccion}>{i18n.t("settings")}</Text>
            <View style={styles.preferencia}>
                <Text style={styles.preferenciaTexto}>{i18n.t("darkMode")}</Text>
                <Switch
                    value={isDark}
                    onValueChange={toggleTheme}
                    thumbColor={isDark ? colors.primary : colors.surface}
                    trackColor={{ false: colors.border, true: colors.secondary }}
                />
            </View>
            <View style={styles.preferencia}>
                <Text style={styles.preferenciaTexto}>{i18n.t("language")}</Text>
                <View style={styles.idiomas}>
                    <Pressable
                        style={[styles.idioma, language === "es" && styles.idiomaActivo]}
                        onPress={() => changeLanguage("es")}>
                        <Text style={[styles.idiomaTexto, language === "es" && styles.idiomaTextoActivo]}>ES</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.idioma, language === "en" && styles.idiomaActivo]}
                        onPress={() => changeLanguage("en")}>
                        <Text style={[styles.idiomaTexto, language === "en" && styles.idiomaTextoActivo]}>EN</Text>
                    </Pressable>
                </View>
            </View>

            <Text style={styles.seccion}>{i18n.t("quickActions")}</Text>
            <View style={styles.botones}>
                <CustomButton title={i18n.t("registerAnimal")} onPressButton={handleOnPressRegistrarAnimal} />
                <CustomButton title={i18n.t("addActivity")} onPressButton={handleOnPressAgregarActividad} variant="secondary" />
                <CustomButton title={i18n.t("logout")} onPressButton={handleOnPressCerrarSesion} variant="tertiary" />
            </View>
        </ScrollView>
    )
}

//los estilos dependen de los colores del tema activo
const getStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        container: {
            flexGrow: 1,
            padding: 20,
            backgroundColor: colors.background,
        },
        saludo: {
            fontSize: 26,
            fontWeight: '700',
            color: colors.primary,
        },
        email: {
            fontSize: 15,
            color: colors.textSecondary,
            marginBottom: 10,
        },
        seccion: {
            fontSize: 18,
            fontWeight: '700',
            marginTop: 20,
            marginBottom: 10,
            color: colors.text,
        },
        cuadricula: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            rowGap: 12,
        },
        actividad: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
        },
        actividadTexto: {
            marginLeft: 12,
        },
        actividadTitulo: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.text,
        },
        actividadFecha: {
            fontSize: 13,
            color: colors.textSecondary,
            marginTop: 2,
        },
        preferencia: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: 8,
        },
        preferenciaTexto: {
            fontSize: 15,
            color: colors.text,
        },
        idiomas: {
            flexDirection: 'row',
            gap: 8,
        },
        idioma: {
            paddingVertical: 6,
            paddingHorizontal: 14,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.border,
        },
        idiomaActivo: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
        },
        idiomaTexto: {
            fontWeight: '600',
            color: colors.text,
        },
        idiomaTextoActivo: {
            color: colors.onPrimary,
        },
        botones: {
            alignItems: 'center',
            paddingBottom: 20,
        },
    });
