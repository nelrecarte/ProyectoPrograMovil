import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/StackNavigator';
import { useAuth } from '../contexts/AuthContext';
import { ThemeColors, useTheme } from '../contexts/ThemeContext';
import { i18n, useLanguage } from '../contexts/LanguageContext';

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
    try {
      await register(correo, contrasena);
      navigation.navigate('LoginScreen');
    } catch (error) {
      console.log('Error al registrarse:', error);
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
      color: colors.text,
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
      borderRadius: 8,
      padding: 12,
      fontSize: 16,
    },
    button: {
      backgroundColor: colors.primary,
      padding: 14,
      borderRadius: 8,
      alignItems: 'center',
      marginTop: 8,
    },
    textButton: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '600',
    },
  });
