export const TIPOS_SERVICIO = ["plomeria", "electricidad", "cerrajeria", "otro"] as const;
export const ESTADOS_SOLICITUD = ["pendiente", "en_proceso", "finalizada"] as const;
export const ROLES = ["residente", "administrador"] as const;

export type TipoServicio = (typeof TIPOS_SERVICIO)[number];
export type EstadoSolicitud = (typeof ESTADOS_SOLICITUD)[number];
export type RolUsuario = (typeof ROLES)[number];

export type UsuarioSesion = {
  id: string;
  email: string;
  rol: RolUsuario;
  nombre: string;
  apartamento: string | null;
};

export type Solicitud = {
  id: string;
  residente_id: string;
  residente_nombre: string;
  apartamento: string;
  tipo_servicio: TipoServicio;
  descripcion: string;
  estado: EstadoSolicitud;
  fecha_creacion: string;
  fecha_actualizacion: string;
};

export type CrearSolicitudInput = {
  tipo_servicio?: unknown;
  descripcion?: unknown;
};

export const ETIQUETAS_TIPO: Record<TipoServicio, string> = {
  plomeria: "Plomería",
  electricidad: "Electricidad",
  cerrajeria: "Cerrajería",
  otro: "Otro",
};

export const ETIQUETAS_ESTADO: Record<EstadoSolicitud, string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  finalizada: "Finalizada",
};
