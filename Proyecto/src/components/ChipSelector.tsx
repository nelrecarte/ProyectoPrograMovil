import { Pressable, StyleSheet, Text, View } from "react-native";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";

type ChipSelectorProps<T extends string> = {
    opciones: { valor: T; texto: string }[];
    seleccionado: T;
    onSelect: (valor: T) => void;
}

//grupo de opciones para elegir solo una (especie, tipo de actividad)
export default function ChipSelector<T extends string>({ opciones, seleccionado, onSelect }: ChipSelectorProps<T>) {
    const { colors } = useTheme();
    const styles = getStyles(colors);

    return (
        <View style={styles.fila}>
            {opciones.map((opcion) => {
                const activo = opcion.valor === seleccionado;
                return (
                    <Pressable
                        key={opcion.valor}
                        style={[styles.chip, activo && styles.chipActivo]}
                        onPress={() => onSelect(opcion.valor)}>
                        <Text style={[styles.texto, activo && styles.textoActivo]}>{opcion.texto}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const getStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        fila: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
            marginTop: 6,
        },
        chip: {
            paddingVertical: 7,
            paddingHorizontal: 14,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
        },
        chipActivo: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
        },
        texto: {
            fontSize: 14,
            color: colors.text,
        },
        textoActivo: {
            color: colors.onPrimary,
            fontWeight: '600',
        },
    });
