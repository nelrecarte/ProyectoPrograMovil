//validaciones reutilizables para los formularios de Login y Register

//formato basico de correo: texto@texto.dominio
export const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

//Supabase exige por defecto un minimo de 6 caracteres
export const isValidPassword = (password: string) => password.length >= 6;
