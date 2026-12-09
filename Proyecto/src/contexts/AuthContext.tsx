import { createContext, useContext, useState } from "react";

//1. Tipado del objeto principal del contexto
type User = {
  email: string;
} | null;

type AuthContextType = {
  user: User;
  register: (email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

//2. Creacion del contexto
const AuthContext = createContext<AuthContextType | null>(null);

//3. Creacion del Provider: medio por el cual manejamos el estado global
//   Nota: por ahora el estado se maneja localmente; al integrar Supabase,
//   estas funciones llamaran a supabase.auth (signUp, signInWithPassword, signOut)
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User>(null);

  const register = async (email: string, password: string) => {
    if (!email || !password) throw new Error("Correo y contraseña son requeridos");
    console.log("Usuario registrado:", email);
  };

  const login = async (email: string, password: string) => {
    if (!email || !password) throw new Error("Correo y contraseña son requeridos");
    setUser({ email });
  };

  const logout = async () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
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
