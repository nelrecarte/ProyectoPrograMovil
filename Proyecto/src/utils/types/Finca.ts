//tipo de dato: union de literales para clasificar las actividades
export type TipoActividad = "vacuna" | "revision" | "otro";

//especies que se pueden registrar en la finca
export type Especie = "bovino" | "porcino" | "equino" | "ave" | "otro";

//tono del indicador: se traduce a un color del tema activo (claro u oscuro)
export type TonoIndicador = "primary" | "warning" | "error" | "success";

//fila de la tabla "actividades" en Supabase
export type Actividad = {
    id: string;
    titulo: string;
    fecha: string;      //formato AAAA-MM-DD
    tipo: TipoActividad;
}

export type Indicador = {
    id: string;
    titulo: string;
    valor: string;
    icono: "pets" | "assignment" | "payments" | "trending-up";
    tono: TonoIndicador;
}

//datos agregados que se calculan desde las tablas de Supabase
export type ResumenFinca = {
    animales: number;
    pendientes: number;
    gastos: number;
    ventas: number;
}
