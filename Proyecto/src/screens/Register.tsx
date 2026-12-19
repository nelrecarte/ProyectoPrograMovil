import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/StackNavigator';
import { useAuth } from '../contexts/AuthContext';
import { ThemeColors, useTheme } from '../contexts/ThemeContext';
import { i18n, useLanguage } from '../contexts/LanguageContext';
import { isValidEmail, isValidPassword } from '../utils/validation';

type props = NativeStackScreenProps<RootStackParamList, 'RegisterScreen'>;

export default function RegisterScreen({ navigation }: props) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const { register } = useAuth();
  const { colors } = useTheme();
  useLanguage(); //vuelve a renderizar la pantalla cuando cambia el idioma

  const styles = getStyles(colors);

  const registrar = async () => {
    //1. validar los campos requeridos antes de enviar la informacion
    if (!nombre.trim() || !correo.trim() || !contrasena) {
      Alert.alert(i18n.t('error'), i18n.t('requiredFields'));
      return;
    }
    if (!isValidEmail(correo)) {
      Alert.alert(i18n.t('error'), i18n.t('invalidEmail'));
      return;
    }
    if (!isValidPassword(contrasena)) {
      Alert.alert(i18n.t('error'), i18n.t('shortPassword'));
      return;
    }
    //2. registrar en Supabase Auth y mostrar el resultado
    try {
      const needsConfirmation = await register(nombre.trim(), correo.trim(), contrasena);
      if (needsConfirmation) {
        //sin sesion todavia: el usuario debe confirmar su correo y luego iniciar sesion
        Alert.alert(i18n.t('success'), i18n.t('confirmEmail'));
        navigation.navigate('LoginScreen');
      } else {
        //con sesion: el StackNavigator muestra Home automaticamente
        Alert.alert(i18n.t('success'), i18n.t('registerSuccess'));
      }
    } catch (error: any) {
      Alert.alert(i18n.t('registerError'), error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{i18n.t('registerTitle')}</Text>

      <View style={styles.campo}>
        <Text style={styles.label}>{i18n.t('name')}</Text>
        <TextInput
          style={styles.input}
          placeholder={i18n.t('namePlaceholder')}
          placeholderTextColor={colors.textSecondary}
          value={nombre}
          onChangeText={setNombre}
        />
      </View>

      <View style={styles.campo}>
        <Text style={styles.label}>{i18n.t('email')}</Text>
        <TextInput
          style={styles.input}
          placeholder="nombre@correo.com"
          placeholderTextColor={colors.textSecondary}
          value={correo}
          onChangeText={setCorreo}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.campo}>
        <Text style={styles.label}>{i18n.t('password')}</Text>
        <TextInput
          style={styles.input}
          placeholder={i18n.t('passwordPlaceholder')}
          placeholderTextColor={colors.textSecondary}
          value={contrasena}
          onChangeText={setContrasena}
          secureTextEntry
        />
      </View>

      <Pressable style={styles.button} onPress={registrar}>
        <Text style={styles.textButton}>{i18n.t('registerButton')}</Text>
      </Pressable>
    </ScrollView>
  );
}

//los estilos dependen de los colores del tema activo
const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: 24,
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      marginBottom: 24,
      color: colors.primary,
    },
    campo: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      marginBottom: 6,
      color: colors.text,
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.inputBackground,
      color: colors.text,
      borderRadius: 12,
      padding: 12,
      fontSize: 16,
    },
    button: {
      backgroundColor: colors.primary,
      padding: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 8,
    },
    textButton: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '600',
    },
  });
