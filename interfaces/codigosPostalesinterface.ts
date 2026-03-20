// d_codigo,d_asenta,d_tipo_asenta,D_mnpio,d_estado,d_ciudad,d_CP,c_estado,c_oficina,c_CP,c_tipo_asenta,c_mnpio,id_asenta_cpcons,d_zona,c_cve_ciudad
// 01000,San Ángel,Colonia,Álvaro Obregón,Ciudad de México,Ciudad de México,01001,09,01001,,09,010,0001,Urbano,01
// 01010,Los Alpes,Colonia,Álvaro Obregón,Ciudad de México,Ciudad de México,01001,09,01001,,09,010,0005,Urbano,01


// ! NO CAMBIAR INTERFACES, ESTO ES PARA 
// ! EL ARCHIVO DE CODIGOS POSTALES, NO VIENE DE LA BASE DE DATOS

export interface CodigoPostal {
  d_codigo: string; // Código postal
  d_asenta: string; // Nombre del asentamiento
  d_tipo_asenta: string; // Tipo de asentamiento (Colonia, Barrio, etc.)
  D_mnpio: string; // Nombre del municipio
  d_estado: string; // Nombre del estado
  d_ciudad: string; // Nombre de la ciudad
  d_CP: string; // Código postal (repetido)
  c_estado: string; // Clave del estado
  c_oficina: string; // Clave de la oficina postal
  c_CP: string; // Clave del código postal
  c_tipo_asenta: string; // Clave del tipo de asentamiento
  c_mnpio: string; // Clave del municipio
  id_asenta_cpcons: string; // ID del asentamiento para consulta
  d_zona: string; // Zona (Urbano, Rural, etc.)
  c_cve_ciudad: string; // Clave de la ciudad
}
