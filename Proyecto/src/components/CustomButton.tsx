import { Pressable, StyleSheet, Text } from "react-native";
import { CustomButtonProps, CustomButtonVariant } from "../utils/types/ButtonProps";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";

export default function CustomButton({ title, onPressButton, variant = "primary", disabled = false, fullWidth = false }: CustomButtonProps) {
    const { colors } = useTheme();
    const styles = getStyles(variant, colors, fullWidth, disabled);

    return (
        <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            onPress={onPressButton}
            disabled={disabled}>
            <Text style={styles.buttonText}>{title}</Text>
        </Pressable>
    )
}

// operadores logicos = AND, &&, OR, ||, !
// operadores condicionales = >, <, >=, <=, !=, ==, ===
// evaluacion logica(representa un valor logico {V o F}) = edad >= 18,
/* estructura de seleccion = If(evaluacion logica), 
                             If(evaluacion logica){ V }, Else{ F }, 
                             Op. Ternario (evaluacion logica ? accion si V : accion si F) 


*/
const getStyles = (variant: CustomButtonVariant, colors: ThemeColors, fullWidth: boolean, disabled: boolean) =>
    StyleSheet.create({
        button: {
            backgroundColor: variant === "primary" ? colors.primary :
                variant === "secondary" ? colors.secondary : 'transparent',
            borderWidth: variant === "secondary" ? 1 : 0,
            borderColor: colors.border,
            width: fullWidth ? '100%' : 220,
            paddingVertical: 14,
            paddingHorizontal: 18,
            borderRadius: 12,
            alignItems: 'center',
            marginTop: 10,
            opacity: disabled ? 0.5 : 1,
        },
        pressed: {
            opacity: 0.8,
        },
        buttonText: {
            color: variant === "primary" ? colors.onPrimary :
                variant === "secondary" ? colors.text : colors.primary,
            fontWeight: variant === "tertiary" ? '500' : '600',
            fontSize: variant === "tertiary" ? 13 : 15,
            letterSpacing: 0.3,
        }
    })
