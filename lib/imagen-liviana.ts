const PERFIL = { maxLado: 384, pesoMax: 48 * 1024 };
const SALA = { maxLado: 960, pesoMax: 110 * 1024 };

type FormatoFoto = "image/webp" | "image/jpeg";

type ImagenLista = {
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  close: () => void;
};

async function abrirImagen(file: File): Promise<ImagenLista> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, width, height) => {
          ctx.drawImage(bitmap, 0, 0, width, height);
        },
        close: () => bitmap.close(),
      };
    } catch {
      // Sigue con el otro camino.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const imagen = await new Promise<HTMLImageElement>((resolve, reject) => {
      const elemento = new Image();
      elemento.onload = () => resolve(elemento);
      elemento.onerror = () => reject(new Error("No se pudo usar esa foto."));
      elemento.src = url;
    });
    return {
      width: imagen.naturalWidth,
      height: imagen.naturalHeight,
      draw: (ctx, width, height) => {
        ctx.drawImage(imagen, 0, 0, width, height);
      },
      close: () => URL.revokeObjectURL(url),
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function pareceWebp(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

function pareceJpeg(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

async function formatoReal(blob: Blob): Promise<FormatoFoto | null> {
  const bytes = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  if (pareceWebp(bytes)) return "image/webp";
  if (pareceJpeg(bytes)) return "image/jpeg";
  if (blob.type === "image/webp" || blob.type === "image/jpeg") return blob.type;
  return null;
}

function blobDesdeDataUrl(dataUrl: string): Blob | null {
  const coma = dataUrl.indexOf(",");
  if (coma < 0) return null;
  let binario: string;
  try {
    binario = atob(dataUrl.slice(coma + 1));
  } catch {
    return null;
  }
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i += 1) bytes[i] = binario.charCodeAt(i);
  if (bytes.length < 1) return null;
  const tipo = /data:([^;,]+)/.exec(dataUrl.slice(0, coma))?.[1] ?? "";
  return new Blob([bytes], { type: tipo });
}

function elNavegadorArmaWebp(): boolean {
  try {
    const lienzo = document.createElement("canvas");
    lienzo.width = 1;
    lienzo.height = 1;
    return lienzo.toDataURL("image/webp").startsWith("data:image/webp");
  } catch {
    return false;
  }
}

function dataUrlDelLienzo(canvas: HTMLCanvasElement, formato: FormatoFoto, calidad: number): Blob | null {
  try {
    return blobDesdeDataUrl(canvas.toDataURL(formato, calidad));
  } catch {
    return null;
  }
}

// El iPhone a veces no arma webp: devuelve png, o nada. En ese caso se usa jpeg.
async function exportarLienzo(
  canvas: HTMLCanvasElement,
  formato: FormatoFoto,
  calidad: number,
): Promise<Blob | null> {
  const porToBlob = await new Promise<Blob | null>((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob && blob.size > 0 ? blob : null), formato, calidad);
    } catch {
      resolve(null);
    }
  });

  const candidato = porToBlob ?? dataUrlDelLienzo(canvas, formato, calidad);
  if (!candidato) return null;

  const real = await formatoReal(candidato);
  if (real !== formato) return null;
  return candidato.type === formato ? candidato : new Blob([candidato], { type: formato });
}

export function rutaDeFoto(file: File, carpeta: string): { path: string; contentType: FormatoFoto } {
  const jpeg = file.type === "image/jpeg";
  return {
    path: `${carpeta}/avatar.${jpeg ? "jpg" : "webp"}`,
    contentType: jpeg ? "image/jpeg" : "image/webp",
  };
}

export async function prepararFotoLiviana(file: File, uso: "perfil" | "sala"): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Elegí una foto.");
  }

  const limites = uso === "perfil" ? PERFIL : SALA;
  if (file.type === "image/webp" && file.size <= limites.pesoMax) {
    return file;
  }

  const imagen = await abrirImagen(file);

  try {
    if (imagen.width < 1 || imagen.height < 1) {
      throw new Error("No se pudo usar esa foto.");
    }

    let lado = limites.maxLado;
    let calidad = 0.72;
    let formato: FormatoFoto = elNavegadorArmaWebp() ? "image/webp" : "image/jpeg";
    let lista: Blob | null = null;

    for (let intento = 0; intento < 8; intento += 1) {
      const escala = Math.min(1, lado / Math.max(imagen.width, imagen.height));
      const ancho = Math.max(1, Math.round(imagen.width * escala));
      const alto = Math.max(1, Math.round(imagen.height * escala));
      const canvas = document.createElement("canvas");
      canvas.width = ancho;
      canvas.height = alto;
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText = "position:fixed;left:-9999px;top:0;pointer-events:none";
      document.body?.appendChild(canvas);

      try {
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error("No se pudo preparar la foto.");
        }

        const dibujar = () => {
          if (formato === "image/jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, ancho, alto);
          }
          imagen.draw(ctx, ancho, alto);
        };

        dibujar();
        let blob = await exportarLienzo(canvas, formato, calidad);
        if (!blob && formato === "image/webp") {
          formato = "image/jpeg";
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, ancho, alto);
          imagen.draw(ctx, ancho, alto);
          blob = await exportarLienzo(canvas, "image/jpeg", calidad);
        }
        lista = blob;
      } finally {
        canvas.remove();
      }

      if (lista && lista.size <= limites.pesoMax) {
        break;
      }

      if (calidad > 0.42) {
        calidad = Math.round((calidad - 0.12) * 100) / 100;
      } else {
        lado = Math.round(lado * 0.72);
        calidad = 0.6;
      }

      if (lado < 160) {
        break;
      }
    }

    if (!lista || (lista.type !== "image/webp" && lista.type !== "image/jpeg")) {
      throw new Error("No se pudo preparar la foto.");
    }

    const jpeg = lista.type === "image/jpeg";
    return new File([lista], jpeg ? "foto.jpg" : "foto.webp", {
      type: jpeg ? "image/jpeg" : "image/webp",
    });
  } finally {
    imagen.close();
  }
}
