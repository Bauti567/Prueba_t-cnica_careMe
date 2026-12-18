import { AppError } from "./errors";
import {
  ESTADOS_SOLICITUD,
  TIPOS_SERVICIO,
  type CrearSolicitudInput,
  type EstadoSolicitud,
  type TipoServicio,
  type UsuarioSesion,
} from "./types";

const TRANSICIONES: Record<EstadoSolicitud, EstadoSolicitud | null> = {
  pendiente: "en_proceso",
  en_proceso: "finalizada",
  finalizada: null,
};

export function esTipoServicio(value: unknown): value is TipoServicio {
  return typeof value === "string" && (TIPOS_SERVICIO as readonly string[]).includes(value);
}

export function esEstadoSolicitud(value: unknown): value is EstadoSolicitud {
  return typeof value === "string" && (ESTADOS_SOLICITUD as readonly string[]).includes(value);
}

export function validarNuevaSolicitud(input: CrearSolicitudInput): {
  tipo_servicio: TipoServicio;
  descripcion: string;
} {
  if (!esTipoServicio(input.tipo_servicio)) {
    throw new AppError(400, "El tipo de servicio no es válido.", "TIPO_SERVICIO_INVALIDO");
  }

  if (typeof input.descripcion !== "string" || input.descripcion.trim().length < 8) {
    throw new AppError(
      400,
      "La descripción es obligatoria y debe tener al menos 8 caracteres.",
      "DESCRIPCION_INVALIDA",
    );
  }

  return {
    tipo_servicio: input.tipo_servicio,
    descripcion: input.descripcion.trim(),
  };
}

export function siguienteEstadoPermitido(estado: EstadoSolicitud): EstadoSolicitud | null {
  return TRANSICIONES[estado];
}

export function validarTransicionEstado(
  estadoActual: EstadoSolicitud,
  estadoNuevo: unknown,
): EstadoSolicitud {
  if (!esEstadoSolicitud(estadoNuevo)) {
    throw new AppError(400, "El estado solicitado no es válido.", "ESTADO_INVALIDO");
  }

  const permitido = siguienteEstadoPermitido(estadoActual);
  if (permitido !== estadoNuevo) {
    throw new AppError(
      400,
      `No se puede pasar de ${estadoActual} a ${estadoNuevo}.`,
      "TRANSICION_NO_PERMITIDA",
    );
  }

  return estadoNuevo;
}

export function assertAutenticado(usuario: UsuarioSesion | null): UsuarioSesion {
  if (!usuario) {
    throw new AppError(401, "Debes iniciar sesión para continuar.", "NO_AUTENTICADO");
  }
  return usuario;
}

export function assertAdministrador(usuario: UsuarioSesion): void {
  if (usuario.rol !== "administrador") {
    throw new AppError(403, "Solo un administrador puede realizar esta acción.", "SIN_PERMISO");
  }
}

export function assertResidente(usuario: UsuarioSesion): void {
  if (usuario.rol !== "residente") {
    throw new AppError(403, "Solo un residente puede registrar solicitudes.", "SIN_PERMISO");
  }
}

export function puedeVerSolicitud(usuario: UsuarioSesion, residenteId: string): boolean {
  return usuario.rol === "administrador" || usuario.id === residenteId;
}
