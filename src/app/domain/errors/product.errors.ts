/** Base de los errores del dominio: los adaptadores traducen sus fallas técnicas a estos tipos. */
export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class ProductNotFoundError extends DomainError {
  constructor() {
    super('El producto no existe.');
  }
}

export class DuplicateProductIdError extends DomainError {
  constructor(readonly id: string) {
    super(`Ya existe un producto con el ID "${id}".`);
  }
}

/** Datos que no cumplen las reglas del producto; `fields` indica qué campos fallaron. */
export class InvalidProductError extends DomainError {
  constructor(readonly fields: string[]) {
    super(`Datos de producto inválidos: ${fields.join(', ')}.`);
  }
}

/** Solo quien registró el producto puede modificarlo o eliminarlo. */
export class ProductModificationForbiddenError extends DomainError {
  constructor() {
    super('No tienes permiso para modificar este producto.');
  }
}

/** No se pudo llegar al repositorio de productos (sin conexión). */
export class ConnectionError extends DomainError {
  constructor() {
    super('No se pudo conectar con el repositorio de productos.');
  }
}

/** El repositorio respondió con una falla propia (no disponible). */
export class ServiceUnavailableError extends DomainError {
  constructor() {
    super('El repositorio de productos no está disponible.');
  }
}
