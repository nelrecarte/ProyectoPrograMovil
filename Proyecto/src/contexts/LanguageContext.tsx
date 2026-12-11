import { I18n } from "i18n-js";
import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { translations } from "../utils/translations";

//1. creacion de la instancia del objeto de traducciones con el diccionario
const i18n = new I18n(translations);

//2. propiedades: idioma por defecto y fallback (si falta una llave, usa el idioma por defecto)
i18n.defaultLocale = "es";
i18n.enableFallback = true;
i18n.locale = "es";

//Tipado del objeto principal del contexto
type Language = "es" | "en";

type LanguageContextType = {
    language: Language;
    changeLanguage: (lng: Language) => void;
    clearLanguage: () => void;
}

//Creacion del contexto
const LanguageContext = createContext<LanguageContextType | null>(null);

//Creacion del Provider: medio por el cual manejamos el estado global
export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguage] = useState<Language>("es");

    useEffect(() => {
        const loadLanguage = async () => {
            //1. obtener el idioma almacenado en el dispositivo
            const storedLanguage = await AsyncStorage.getItem("language");
            //2. obtener el idioma del dispositivo [sistema operativo]
            const deviceLanguage = getLocales()?.[0]?.languageCode;
            //3. si no hay idioma guardado, usar el del sistema solo si la app lo soporta
            const initialLanguage: Language =
                storedLanguage === "es" || storedLanguage === "en" ? storedLanguage :
                    deviceLanguage === "en" ? "en" : "es";

            //actualizar idioma activo [locale] y la propiedad del contexto [language]
            i18n.locale = initialLanguage;
            setLanguage(initialLanguage);
        };
        loadLanguage();
    }, [])

    const changeLanguage = async (lng: Language) => {
        //a. actualizar el idioma activo del objeto de traduccion
        i18n.locale = lng;
        //b. actualizar estado del contexto (vuelve a renderizar las pantallas)
        setLanguage(lng);
        //c. guardar el idioma en el almacenamiento del dispositivo
        await AsyncStorage.setItem("language", lng);
    }

    const clearLanguage = async () => {
        await AsyncStorage.removeItem("language");
    }

    return (
        <LanguageContext.Provider value={{ language, changeLanguage, clearLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
}

//Creacion de un hook personalizado: exposicion del contexto a los componentes de la aplicacion
export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) throw new Error("useLanguage debe usarse dentro de LanguageProvider");
    return context;
}

export { i18n };
