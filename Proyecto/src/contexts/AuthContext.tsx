import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

//1. Tipado del objeto principal del contexto
type User = {
  id: string;
  email: string;
  nombre?: string;
} | null;

type AuthContextType = {
  user: User;
  loading: boolean;   //true mientras se revisa si hay una sesion guardada
  register: (nombre: string, email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

//2. Creacion del contexto
const AuthContext = createContext<AuthContextType | null>(null);

//3. Creacion del Provider: medio por el cual manejamos el estado global
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    //a. al abrir la app: recuperar la sesion guardada en el dispositivo (si existe)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session ? {
        id: session.user.id,
        email: session.user.email ?? "",
        nombre: session.user.user_metadata?.nombre,
      } : null);
      setLoading(false);
    });

    //b. escuchar los cambios de sesion (login, logout, renovacion del token)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session ? {
        id: session.user.id,
        email: session.user.email ?? "",
        nombre: session.user.user_metadata?.nombre,
      } : null);
    });

    //c. al desmontar el Provider se cancela la suscripcion
    return () => subscription.unsubscribe();
  }, []);

  //registro con Supabase Auth; devuelve true si la cuenta necesita confirmarse por correo
  const register = async (nombre: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nombre } },  //el nombre se guarda en los metadatos del usuario
    });
    if (error) throw error;
    return data.session === null;
  };

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    //no hace falta setUser: onAuthStateChange actualiza el estado global
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

//4. Creacion de un hook personalizado: exposicion de contexto a los componentes de la aplicacion
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
};
