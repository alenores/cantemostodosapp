/** Micrófono limpio: sin filtro de ruido, sin quitar eco y sin volumen automático. */
export const GRABACION_MIC_CONSTRAINTS: MediaTrackConstraints = {
  echoCancellation: false,
  noiseSuppression: false,
  autoGainControl: false,
};

const BITS_POR_SEGUNDO = 256_000;

export function nombreInicialGrabacion(fecha = new Date()): string {
  const texto = new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(fecha);
  return `Grabación ${texto}`;
}

export function formatoDuracion(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const minutos = Math.floor(total / 60);
  const segundos = total % 60;
  return `${minutos}:${segundos.toString().padStart(2, "0")}`;
}

export function mensajeMicrofono(error: unknown): string {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
      return "Necesitamos permiso para usar el micrófono. Aceptá el permiso del celular.";
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "No encontramos un micrófono en este celular.";
    }
    if (error.name === "NotReadableError" || error.name === "TrackStartError") {
      return "El micrófono está en uso por otra app. Cerrala e intentá de nuevo.";
    }
  }
  return "No se pudo usar el micrófono.";
}

function mimePreferido(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidatos = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/aac"];
  return candidatos.find((tipo) => MediaRecorder.isTypeSupported(tipo)) ?? "";
}

export function crearGrabador(stream: MediaStream): MediaRecorder {
  const mime = mimePreferido();
  const conCalidad: MediaRecorderOptions = { audioBitsPerSecond: BITS_POR_SEGUNDO };
  if (mime) conCalidad.mimeType = mime;

  try {
    return new MediaRecorder(stream, conCalidad);
  } catch {
    try {
      return mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    } catch {
      return new MediaRecorder(stream);
    }
  }
}

export function extensionDeAudio(mime: string): string {
  if (mime.includes("mp4") || mime.includes("aac") || mime.includes("m4a")) return "m4a";
  if (mime.includes("mpeg")) return "mp3";
  if (mime.includes("wav")) return "wav";
  return "webm";
}

export function nombreDeArchivo(nombre: string, mime: string): string {
  const limpio = nombre.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim() || "Grabacion";
  return `${limpio}.${extensionDeAudio(mime)}`;
}

/** Dispara la descarga en el mismo toque. Si se espera antes, el celular puede bloquearla. */
export function descargarGrabacion(blob: Blob, nombre: string): void {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreDeArchivo(nombre, blob.type || "");
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function pedirEspacioFijo(): void {
  void navigator.storage?.persist?.();
}
