import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";
import { TonoIndicador } from "../utils/types/Finca";

type TarjetaIndicadorProps = {
    titulo: string;
    valor: string;
    icono: keyof typeof MaterialIcons.glyphMap;
    tono?: TonoIndicador;
}

export default function TarjetaIndicador({ titulo, valor, icono, tono = "primary" }: TarjetaIndicadorProps) {
    const { colors } = useTheme();
    const styles = getStyles(colors);
    //el tono se traduce a un color del tema activo (se ve bien en claro y en oscuro)
    const colorIndicador = colors[tono];

    return (
        <View style={[styles.tarjeta, { borderLeftColor: colorIndicador }]}>
            <View style={[styles.icono, { backgroundColor: colorIndicador + "22" }]}>
                <MaterialIcons name={icono} size={22} color={colorIndicador} />
            </View>
            <Text style={[styles.valor, { color: colorIndicador }]}>{valor}</Text>
            <Text style={styles.titulo}>{titulo}</Text>
        </View>
    )
}

//los estilos dependen de los colores del tema activo
const getStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        tarjeta: {
            width: '48%',
            backgroundColor: colors.surface,
            borderRadius: 14,
            borderLeftWidth: 4,
            paddingVertical: 14,
            paddingHorizontal: 12,
            alignItems: 'flex-start',
            elevation: 3,
            shadowColor: '#1F4D2B',
            shadowOpacity: 0.12,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
        },
        icono: {
            width: 36,
            height: 36,
            borderRadius: 10,
            alignItems: 'center',
            justifyContent: 'center',
        },
        valor: {
            fontSize: 22,
            fontWeight: '700',
            marginTop: 8,
        },
        titulo: {
            fontSize: 13,
            color: colors.textSecondary,
            marginTop: 2,
        },
    });
