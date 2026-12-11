import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

//las credenciales se leen de variables de entorno (.env.local), nunca se escriben en el codigo
//la llave es la "publishable/anon key": es publica por diseño; la "service_role key" NUNCA va en la app
export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_KEY!,
  {
    auth: {
      storage: AsyncStorage,      //donde se guarda la sesion en el dispositivo (persistencia)
      autoRefreshToken: true,     //renueva el token antes de que expire
      persistSession: true,       //mantiene la sesion al cerrar y abrir la app
      detectSessionInUrl: false,  //en movil no hay URL de redireccion como en web
    },
  })
