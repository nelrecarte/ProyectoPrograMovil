import { useCallback, useEffect, useState } from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MaterialIcons } from "@expo/vector-icons";
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { RootStackParamList } from "../navigation/StackNavigator";
import TarjetaIndicador from "../components/TarjetaIndicador";
import CustomButton from "../components/CustomButton";
import AnimalModal from "../components/AnimalModal";
import ActividadModal from "../components/ActividadModal";
import { obtenerProximasActividades, obtenerResumen } from "../services/finca";
import { Actividad, Indicador, ResumenFinca, TipoActividad } from "../utils/types/Finca";
import { useAuth } from "../contexts/AuthContext";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";
import { i18n, useLanguage } from "../contexts/LanguageContext";

type props = NativeStackScreenProps<RootStackParamList, 'HomeScreen'>;

//icono segun el tipo de actividad (operador ternario encadenado)
const getIconoActividad = (tipo: TipoActividad): keyof typeof MaterialIcons.glyphMap =>
    tipo === "vacuna" ? "vaccines" :
        tipo === "revision" ? "medical-services" : "event-note";

//dinero con separador de miles: 12500 -> "L 12,500"
const formatearDinero = (monto: number) =>
    `L ${Math.round(monto).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

export default function Home({ }: props) {
    //los datos del usuario se leen del estado global de autenticacion
    const { user, logout } = useAuth();
    const { colors, isDark, toggleTheme } = useTheme();
    const { language, changeLanguage } = useLanguage();

    //datos que vienen de Supabase
    const [resumen, setResumen] = useState<ResumenFinca | null>(null);
    const [actividades, setActividades] = useState<Actividad[]>([]);
    const [cargando, setCargando] = useState(true);
    const [refrescando, setRefrescando] = useState(false);
    const [hayError, setHayError] = useState(false);

    //formularios (ventanas inferiores)
    const [verAnimal, setVerAnimal] = useState(false);
    const [verActividad, setVerActividad] = useState(false);

    const styles = getStyles(colors);

    const cargarDatos = useCallback(async () => {
        try {
            setHayError(false);
            const [resumenNuevo, actividadesNuevas] = await Promise.all([
                obtenerResumen(),
                obtenerProximasActividades(),
            ]);
            setResumen(resumenNuevo);
            setActividades(actividadesNuevas);
        } catch (error) {
            console.log("Error al cargar datos de la finca:", error);
            setHayError(true);
        } finally {
            setCargando(false);
            setRefrescando(false);
        }
    }, []);

    //al abrir la pantalla: traer los datos de Supabase
    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    const handleRefresh = () => {
        setRefrescando(true);
        cargarDatos();
    }

    const handleOnPressCerrarSesion = async () => {
        //al cerrar sesion, user pasa a null y el StackNavigator vuelve a Login automaticamente
        try {
            await logout();
        } catch (error: any) {
            Alert.alert(i18n.t("logoutError"), error.message);
        }
    }

    //los indicadores se arman con los numeros reales de la base de datos
    const indicadores: Indicador[] = resumen ? [
        { id: "animales", titulo: i18n.t("animals"), valor: String(resumen.animales), icono: "pets", tono: "primary" },
        { id: "pendientes", titulo: i18n.t("pendingTasks"), valor: String(resumen.pendientes), icono: "assignment", tono: "warning" },
        { id: "gastos", titulo: i18n.t("monthExpenses"), valor: formatearDinero(resumen.gastos), icono: "payments", tono: "error" },
        { id: "ventas", titulo: i18n.t("monthSales"), valor: formatearDinero(resumen.ventas), icono: "trending-up", tono: "success" },
    ] : [];

    //color de la barra lateral de cada actividad segun su tipo
    const colorActividad = (tipo: TipoActividad) =>
        tipo === "vacuna" ? colors.primary :
            tipo === "revision" ? colors.warning : colors.textSecondary;

    //"2026-11-23" -> "23 nov 2026" (segun el idioma activo)
    const formatearFecha = (fechaISO: string) => {
        const [anio, mes, dia] = fechaISO.split("-").map(Number);
        return new Date(anio, mes - 1, dia).toLocaleDateString(language === "es" ? "es-HN" : "en-US", {
            day: "numeric", month: "short", year: "numeric",
        });
    }

    return (
        <>
            <ScrollView
                style={styles.pantalla}
                contentContainerStyle={styles.container}
                refreshControl={<RefreshControl refreshing={refrescando} onRefresh={handleRefresh} tintColor={colors.primary} colors={[colors.primary]} />}>

                {/* cabecera verde: continua el color de la barra superior */}
                <View style={styles.hero}>
                    <Text style={styles.email}>{user?.email}</Text>
                    <Text style={styles.saludo}>{i18n.t("welcome")}{user?.nombre ? `, ${user.nombre}` : ""}</Text>
                </View>

                <View style={styles.cuerpo}>
                    {cargando ? (
                        <ActivityIndicator size="large" color={colors.primary} style={styles.cargando} />
                    ) : hayError ? (
                        <View style={styles.errorCaja}>
                            <MaterialIcons name="cloud-off" size={32} color={colors.error} />
                            <Text style={styles.errorTexto}>{i18n.t("loadError")}</Text>
                            <CustomButton title={i18n.t("retry")} onPressButton={cargarDatos} variant="secondary" />
                        </View>
                    ) : (
                        <>
                            <View style={styles.cuadricula}>
                                {indicadores.map((indicador) => (
                                    <TarjetaIndicador
                                        key={indicador.id}
                                        titulo={indicador.titulo}
                                        valor={indicador.valor}
                                        icono={indicador.icono}
                                        tono={indicador.tono}
                                    />
                                ))}
                            </View>

                            <Text style={styles.seccion}>{i18n.t("upcomingActivities")}</Text>
                            {actividades.length === 0 ? (
                                <Text style={styles.vacio}>{i18n.t("noActivities")}</Text>
                            ) : (
                                actividades.map((actividad) => (
                                    <View key={actividad.id} style={[styles.actividad, { borderLeftColor: colorActividad(actividad.tipo) }]}>
                                        <MaterialIcons name={getIconoActividad(actividad.tipo)} size={24} color={colorActividad(actividad.tipo)} />
                                        <View style={styles.actividadTexto}>
                                            <Text style={styles.actividadTitulo}>{actividad.titulo}</Text>
                                            <Text style={styles.actividadFecha}>{formatearFecha(actividad.fecha)}</Text>
                                        </View>
                                    </View>
                                ))
                            )}
                        </>
                    )}

                    <Text style={styles.seccion}>{i18n.t("quickActions")}</Text>
                    <View style={styles.botones}>
                        <CustomButton title={i18n.t("registerAnimal")} onPressButton={() => setVerAnimal(true)} />
                        <CustomButton title={i18n.t("addActivity")} onPressButton={() => setVerActividad(true)} variant="secondary" />
                    </View>

                    {/* preferencias: tema (ThemeContext) e idioma (LanguageContext) */}
                    <Text style={styles.seccion}>{i18n.t("settings")}</Text>
                    <View style={styles.preferencias}>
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
                    </View>

                    <View style={styles.botones}>
                        <CustomButton title={i18n.t("logout")} onPressButton={handleOnPressCerrarSesion} variant="tertiary" />
                    </View>
                </View>
            </ScrollView>

            {/* al guardar se cierra el formulario y se recargan los datos desde Supabase */}
            <AnimalModal visible={verAnimal} onClose={() => setVerAnimal(false)} onSaved={cargarDatos} />
            <ActividadModal visible={verActividad} onClose={() => setVerActividad(false)} onSaved={cargarDatos} />
        </>
    )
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
            paddingHorizontal: 20,
            paddingTop: 6,
            paddingBottom: 64,
            borderBottomLeftRadius: 28,
            borderBottomRightRadius: 28,
        },
        saludo: {
            fontSize: 28,
            fontWeight: '700',
            color: colors.onHero,
            marginTop: 2,
        },
        email: {
            fontSize: 14,
            color: colors.onHeroMuted,
        },
        cuerpo: {
            paddingHorizontal: 20,
            paddingBottom: 24,
        },
        cargando: {
            marginTop: 40,
            marginBottom: 20,
        },
        errorCaja: {
            marginTop: 24,
            padding: 20,
            borderRadius: 14,
            alignItems: 'center',
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
        },
        errorTexto: {
            marginTop: 8,
            fontSize: 15,
            color: colors.text,
            textAlign: 'center',
        },
        seccion: {
            fontSize: 18,
            fontWeight: '700',
            marginTop: 24,
            marginBottom: 10,
            color: colors.text,
        },
        cuadricula: {
            //las tarjetas suben y se montan sobre la cabecera verde
            marginTop: -40,
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            rowGap: 12,
        },
        vacio: {
            fontSize: 14,
            color: colors.textSecondary,
            lineHeight: 20,
        },
        actividad: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: 14,
            marginBottom: 8,
            borderRadius: 12,
            borderLeftWidth: 4,
            backgroundColor: colors.surface,
        },
        actividadTexto: {
            marginLeft: 12,
            flexShrink: 1,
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
        preferencias: {
            backgroundColor: colors.surface,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 6,
        },
        preferencia: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: 10,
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
        },
    });
