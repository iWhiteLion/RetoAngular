/**
 * Clase base de todos los errores del dominio.
 *
 * @remarks
 * Los adaptadores (HTTP, base de datos, etc.) no dejan pasar sus fallas
 * técnicas hacia el dominio: las traducen a una subclase de `DomainError`.
 * Así, las capas superiores solo dependen de estos tipos.
 *
 * La propiedad `name` toma el nombre de la subclase concreta
 * (por ejemplo, `"ProductNotFoundError"`), lo que facilita los logs y la depuración.
 *
 * @example
 * ```ts
 * try {
 *   await repository.findById(id);
 * } catch (error) {
 *   if (error instanceof DomainError) {
 *     showMessage(error.message);
 *   }
 * }
 * ```
 */
export abstract class DomainError extends Error {
  /**
   * @param message - Mensaje legible para el usuario que describe el error.
   */
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/**
 * Se lanza cuando el producto solicitado no existe en el repositorio.
 */
export class ProductNotFoundError extends DomainError {
  constructor() {
    super('El producto no existe.');
  }
}

/**
 * Se lanza al intentar registrar un producto con un ID que ya está en uso.
 */
export class DuplicateProductIdError extends DomainError {
  /**
   * @param id - ID del producto que ya existe en el repositorio.
   */
  constructor(readonly id: string) {
    super(`Ya existe un producto con el ID "${id}".`);
  }
}

/**
 * Se lanza cuando los datos de un producto no cumplen las reglas de validación.
 *
 * @example
 * ```ts
 * throw new InvalidProductError(['name', 'price']);
 * // message: "Datos de producto inválidos: name, price."
 * ```
 */
export class InvalidProductError extends DomainError {
  /**
   * @param fields - Nombres de los campos que no pasaron la validación.
   */
  constructor(readonly fields: string[]) {
    super(`Datos de producto inválidos: ${fields.join(', ')}.`);
  }
}

/**
 * Se lanza cuando un usuario intenta modificar o eliminar un producto que no registró.
 *
 * @remarks
 * Regla de negocio: solo quien registró el producto puede modificarlo o eliminarlo.
 */
export class ProductModificationForbiddenError extends DomainError {
  constructor() {
    super('No tienes permiso para modificar este producto.');
  }
}

/**
 * Se lanza cuando no se puede llegar al repositorio de productos.
 *
 * @remarks
 * Representa una falla de conectividad (sin red, tiempo de espera agotado, DNS, etc.).
 * Para el caso en que el repositorio sí responde, pero con una falla,
 * usa {@link ServiceUnavailableError}.
 */
export class ConnectionError extends DomainError {
  constructor() {
    super('No se pudo conectar con el repositorio de productos.');
  }
}

/**
 * Se lanza cuando el repositorio de productos responde con una falla propia.
 *
 * @remarks
 * A diferencia de {@link ConnectionError}, aquí sí hubo comunicación,
 * pero el servicio no pudo atender la petición (por ejemplo, un error 5xx).
 */
export class ServiceUnavailableError extends DomainError {
  constructor() {
    super('El repositorio de productos no está disponible.');
  }
}