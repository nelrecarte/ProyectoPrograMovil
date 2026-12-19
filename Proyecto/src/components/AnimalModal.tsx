import { useState } from "react";
import { Alert, StyleSheet, Text } from "react-native";
import FormModal from "./FormModal";
import CustomInput from "./CustomInput";
import ChipSelector from "./ChipSelector";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";
import { i18n, useLanguage } from "../contexts/LanguageContext";
import { crearAnimal } from "../services/finca";
import { Especie } from "../utils/types/Finca";

type AnimalModalProps = {
    visible: boolean;
    onClose: () => void;
    onSaved: () => void;   //el Home vuelve a cargar los datos al guardar
}

const ESPECIES: Especie[] = ["bovino", "porcino", "equino", "ave", "otro"];

export default function AnimalModal({ visible, onClose, onSaved }: AnimalModalProps) {
    const [nombre, setNombre] = useState("");
    const [especie, setEspecie] = useState<Especie>("bovino");
    const [guardando, setGuardando] = useState(false);
    const { colors } = useTheme();
    useLanguage();
    const styles = getStyles(colors);

    const cerrar = () => {
        setNombre("");
        setEspecie("bovino");
        onClose();
    };

    const guardar = async () => {
        if (!nombre.trim()) {
            Alert.alert(i18n.t("error"), i18n.t("requiredFields"));
            return;
        }
        setGuardando(true);
        try {
            await crearAnimal(nombre.trim(), especie);
            cerrar();
            onSaved();
        } catch (error: any) {
            Alert.alert(i18n.t("saveError"), error.message);
        } finally {
            setGuardando(false);
        }
    };

    return (
        <FormModal visible={visible} titulo={i18n.t("newAnimal")} guardando={guardando} onClose={cerrar} onSave={guardar}>
            <CustomInput value={nombre} onChangeText={setNombre} placeholder={i18n.t("animalName")} />
            <Text style={styles.etiqueta}>{i18n.t("species")}</Text>
            <ChipSelector
                opciones={ESPECIES.map((e) => ({ valor: e, texto: i18n.t(`speciesNames.${e}`) }))}
                seleccionado={especie}
                onSelect={setEspecie}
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
