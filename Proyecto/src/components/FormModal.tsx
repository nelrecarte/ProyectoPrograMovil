import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, View } from "react-native";
import CustomButton from "./CustomButton";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";
import { i18n, useLanguage } from "../contexts/LanguageContext";

type FormModalProps = {
    visible: boolean;
    titulo: string;
    guardando: boolean;
    onClose: () => void;
    onSave: () => void;
    children: React.ReactNode;
}

//ventana inferior reutilizable para los formularios: titulo, campos y botones Guardar / Cancelar
export default function FormModal({ visible, titulo, guardando, onClose, onSave, children }: FormModalProps) {
    const { colors } = useTheme();
    useLanguage(); //vuelve a renderizar cuando cambia el idioma
    const styles = getStyles(colors);

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <KeyboardAvoidingView
                style={styles.fondo}
                behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <View style={styles.hoja}>
                    <Text style={styles.titulo}>{titulo}</Text>
                    {children}
                    <View style={styles.botones}>
                        <CustomButton title={i18n.t("save")} onPressButton={onSave} disabled={guardando} fullWidth />
                        <CustomButton title={i18n.t("cancel")} onPressButton={onClose} variant="tertiary" disabled={guardando} fullWidth />
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const getStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        fondo: {
            flex: 1,
            justifyContent: 'flex-end',
            backgroundColor: 'rgba(15, 25, 12, 0.55)',
        },
        hoja: {
            backgroundColor: colors.background,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            padding: 24,
            paddingBottom: 32,
            borderTopWidth: 4,
            borderTopColor: colors.accent,
        },
        titulo: {
            fontSize: 20,
            fontWeight: '700',
            color: colors.text,
            marginBottom: 8,
        },
        botones: {
            marginTop: 12,
        },
    });
