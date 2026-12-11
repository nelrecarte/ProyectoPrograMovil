import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { darkColors, lightColors } from "../utils/colors";

//1. Tipado del objeto principal del contexto
export type ThemeColors = typeof lightColors;

type ThemeContextType = {
    isDark: boolean;
    colors: ThemeColors;
    toggleTheme: () => void;
}

//2. Creacion del contexto
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

//3. Creacion del Provider: medio por el cual manejamos el estado global
export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [isDark, setIsDark] = useState(false);
    const colors = isDark ? darkColors : lightColors;

    //al abrir la app: cargar el tema guardado en el dispositivo
    useEffect(() => {
        const loadTheme = async () => {
            const storedTheme = await AsyncStorage.getItem("theme");
            if (storedTheme) setIsDark(storedTheme === "dark");
        };
        loadTheme();
    }, []);

    //cambiar el tema y guardar la preferencia para la proxima vez
    const toggleTheme = async () => {
        const newIsDark = !isDark;
        setIsDark(newIsDark);
        await AsyncStorage.setItem("theme", newIsDark ? "dark" : "light");
    };

    return (
        <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

//4. Creacion de un hook personalizado: exposicion del contexto a los componentes de la aplicacion
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useTheme debe usarse dentro de ThemeProvider");
    return context;
}
