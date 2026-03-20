export interface IUsuarioActivo {
  id_usuario: number;
  numero_empleado: string;
  nombre_usuario: string;
  email: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  departamento: string;
  puesto: string;
  telefono: string | null;
  celular: string | null;
  extension: string | null;
  fecha_creacion: string;
}
