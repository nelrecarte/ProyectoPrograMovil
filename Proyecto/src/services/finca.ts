import { supabase } from "../lib/supabase";
import { Actividad, Especie, ResumenFinca, TipoActividad } from "../utils/types/Finca";

//todas las consultas usan la sesion del usuario: las politicas RLS de Supabase
//garantizan que solo se lean y escriban los registros de ese usuario

//convierte una fecha a texto AAAA-MM-DD usando la hora local del dispositivo
export const aFechaISO = (fecha: Date) => {
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${fecha.getFullYear()}-${mes}-${dia}`;
};

//AAAA-MM-DD valido (rechaza fechas como 2026-02-31)
export const esFechaValida = (texto: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
    const [anio, mes, dia] = texto.split("-").map(Number);
    const fecha = new Date(anio, mes - 1, dia);
    return fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
};

//1. indicadores del Home: 4 consultas en paralelo
export async function obtenerResumen(): Promise<ResumenFinca> {
    const hoy = new Date();
    const inicioDeMes = aFechaISO(new Date(hoy.getFullYear(), hoy.getMonth(), 1));

    const [animales, pendientes, movimientos] = await Promise.all([
        //count + head: solo cuenta las filas, no descarga los datos
        supabase.from("animales").select("*", { count: "exact", head: true }),
        supabase.from("actividades").select("*", { count: "exact", head: true }).eq("completada", false),
        supabase.from("movimientos").select("tipo, monto").gte("fecha", inicioDeMes),
    ]);

    if (animales.error) throw animales.error;
    if (pendientes.error) throw pendientes.error;
    if (movimientos.error) throw movimientos.error;

    //se suman los gastos y las ventas del mes
    const sumar = (tipo: "gasto" | "venta") =>
        movimientos.data
            .filter((m) => m.tipo === tipo)
            .reduce((total, m) => total + Number(m.monto), 0);

    return {
        animales: animales.count ?? 0,
        pendientes: pendientes.count ?? 0,
        gastos: sumar("gasto"),
        ventas: sumar("venta"),
    };
}

//2. proximas actividades pendientes (desde hoy, las 5 mas cercanas)
export async function obtenerProximasActividades(): Promise<Actividad[]> {
    const { data, error } = await supabase
        .from("actividades")
        .select("id, titulo, fecha, tipo")
        .eq("completada", false)
        .gte("fecha", aFechaISO(new Date()))
        .order("fecha", { ascending: true })
        .limit(5);

    if (error) throw error;
    return data as Actividad[];
}

//3. registrar un animal (user_id lo completa Supabase con auth.uid())
export async function crearAnimal(nombre: string, especie: Especie) {
    const { error } = await supabase.from("animales").insert({ nombre, especie });
    if (error) throw error;
}

//4. agregar una actividad
export async function crearActividad(titulo: string, fecha: string, tipo: TipoActividad) {
    const { error } = await supabase.from("actividades").insert({ titulo, fecha, tipo });
    if (error) throw error;
}
