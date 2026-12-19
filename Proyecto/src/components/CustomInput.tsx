import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  KeyboardTypeOptions,
  TouchableOpacity,
} from "react-native";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";

type Props = {
  onChangeText: (text: string) => void;
  type?: "default" | "email" | "password" | "number";
  value: string;
  placeholder: string;
};

export default function CustomInput({
  onChangeText,
  type = "default",
  value,
  placeholder,
}: Props) {
  //variables de estado
  const [isSecureText, setIsSecureText] = useState(type === "password");
  const { colors } = useTheme();
  const styles = getStyles(colors);

  //constantes
  const icon: keyof typeof MaterialIcons.glyphMap | undefined =
    type === "password"
      ? "lock"
      : type === "email"
        ? "email"
        : undefined;

  const keyboardType: KeyboardTypeOptions =
    type === "email"
      ? "email-address"
      : type === "number"
        ? "numeric"
        : "default";

  const isPasswordField = type === "password";

  return (
    <View style={styles.wrapper}>
      <View style={styles.inputContainer}>
        {/* el icono solo se dibuja si el tipo de campo tiene uno */}
        {icon && <MaterialIcons name={icon} size={22} color={colors.icon} />}
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          secureTextEntry={isSecureText}
          autoCapitalize={type === "default" ? "sentences" : "none"}
        />

        {isPasswordField && (
          <TouchableOpacity
            onPress={() => {
              setIsSecureText(!isSecureText);
            }}
          >
            <Ionicons
              name={isSecureText ? "eye-off" : "eye"}
              size={22}
              color={colors.icon}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

//los estilos dependen de los colores del tema activo
const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrapper: {
      paddingTop: 10,
      marginBottom: 5,
      alignSelf: "center",
      width: "100%",
      maxWidth: 300,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingLeft: 14,
      paddingRight: 14,
      width: "100%",
      borderColor: colors.border,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderRadius: 12,
    },
    input: {
      flex: 1,
      fontSize: 15,
      paddingVertical: 11,
      paddingHorizontal: 8,
      color: colors.text,
    },
  });
