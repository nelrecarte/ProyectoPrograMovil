import { useState } from "react";
import { Alert, StyleSheet, Text } from "react-native";
import FormModal from "./FormModal";
import CustomInput from "./CustomInput";
import ChipSelector from "./ChipSelector";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";
import { i18n, useLanguage } from "../contexts/LanguageContext";
import { aFechaISO, crearActividad, esFechaValida } from "../services/finca";
import { TipoActividad } from "../utils/types/Finca";

type ActividadModalProps = {
    visible: boolean;
    onClose: () => void;
    onSaved: () => void;   //el Home vuelve a cargar los datos al guardar
}

const TIPOS: TipoActividad[] = ["vacuna", "revision", "otro"];

export default function ActividadModal({ visible, onClose, onSaved }: ActividadModalProps) {
    const [titulo, setTitulo] = useState("");
    const [fecha, setFecha] = useState(aFechaISO(new Date()));   //por defecto: hoy
    const [tipo, setTipo] = useState<TipoActividad>("vacuna");
    const [guardando, setGuardando] = useState(false);
    const { colors } = useTheme();
    useLanguage();
    const styles = getStyles(colors);

    const cerrar = () => {
        setTitulo("");
        setFecha(aFechaISO(new Date()));
        setTipo("vacuna");
        onClose();
    };

    const guardar = async () => {
        //1. validar antes de llamar a Supabase
        if (!titulo.trim() || !fecha.trim()) {
            Alert.alert(i18n.t("error"), i18n.t("requiredFields"));
            return;
        }
        if (!esFechaValida(fecha.trim())) {
            Alert.alert(i18n.t("error"), i18n.t("invalidDate"));
            return;
        }
        //2. guardar y avisar al Home para que refresque la lista
        setGuardando(true);
        try {
            await crearActividad(titulo.trim(), fecha.trim(), tipo);
            cerrar();
            onSaved();
        } catch (error: any) {
            Alert.alert(i18n.t("saveError"), error.message);
        } finally {
            setGuardando(false);
        }
    };

    return (
        <FormModal visible={visible} titulo={i18n.t("newActivity")} guardando={guardando} onClose={cerrar} onSave={guardar}>
            <CustomInput value={titulo} onChangeText={setTitulo} placeholder={i18n.t("activityTitle")} />
            <CustomInput value={fecha} onChangeText={setFecha} placeholder={i18n.t("activityDate")} />
            <Text style={styles.etiqueta}>{i18n.t("activityType")}</Text>
            <ChipSelector
                opciones={TIPOS.map((t) => ({ valor: t, texto: i18n.t(`activityTypes.${t}`) }))}
                seleccionado={tipo}
                onSelect={setTipo}
            />
        </FormModal>
    );
}

const getStyles = (colors: ThemeColors) =>
    StyleSheet.create({
        etiqueta: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.textSecondary,
            marginTop: 14,
        },
    });
