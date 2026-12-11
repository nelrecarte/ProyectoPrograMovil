import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";

type TarjetaIndicadorProps = {
    titulo: string;
    valor: string;
    icono: keyof typeof MaterialIcons.glyphMap;
    color?: string;
}

export default function TarjetaIndicador({ titulo, valor, icono, color }: TarjetaIndicadorProps) {
    const { colors } = useTheme();
    const styles = getStyles(colors);
    //si el indicador no trae color propio, usa el color primario del tema
    const colorIndicador = color ?? colors.primary;

    return (
        <View style={styles.tarjeta}>
            <MaterialIcons name={icono} size={26} color={colorIndicador} />
            <Text style={[styles.valor, { color: colorIndicador }]}>{valor}</Text>
            <Text style={styles.titulo}>{titulo}</Text>
        </View>
    )
}

//los estilos dependen de los colores del tema activo
const getStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        tarjeta: {
            width: '47%',
            backgroundColor: colors.card,
            borderRadius: 12,
            paddingVertical: 16,
            paddingHorizontal: 12,
            alignItems: 'flex-start',
        },
        valor: {
            fontSize: 22,
            fontWeight: '700',
            marginTop: 6,
        },
        titulo: {
            fontSize: 13,
            color: colors.textSecondary,
            marginTop: 2,
        },
    });
