import {
  ConnectionError,
  DuplicateProductIdError,
  InvalidProductError,
  ProductModificationForbiddenError,
  ProductNotFoundError,
  ServiceUnavailableError,
} from '../../../domain/errors/product.errors';

type ErrorType = abstract new (...args: never[]) => Error;
type MessageBuilder = (error: never) => string;

/** Texto que ve el usuario para cada error del dominio. */
const MESSAGES: [ErrorType, MessageBuilder][] = [
  [ConnectionError, () => 'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.'],
  [ServiceUnavailableError, () => 'El servidor no está disponible en este momento. Inténtalo más tarde.'],
  [ProductNotFoundError, () => 'El producto no existe o ya fue eliminado.'],
  [DuplicateProductIdError, (error: DuplicateProductIdError) => `Ya existe un producto con el ID "${error.id}".`],
  [
    InvalidProductError,
    (error: InvalidProductError) =>
      error.fields.length
        ? `Los datos del producto no son válidos: ${error.fields.join(', ')}.`
        : 'Los datos del producto no son válidos.',
  ],
  [ProductModificationForbiddenError, () => 'Solo el creador del producto puede modificarlo.'],
];

const DEFAULT_MESSAGE = 'Ocurrió un error inesperado. Inténtalo más tarde.';

/** Traduce un error (normalmente del dominio) a un mensaje entendible para el usuario. */
export function toUserMessage(error: unknown): string {
  const entry = MESSAGES.find(([type]) => error instanceof type);
  return entry ? entry[1](error as never) : DEFAULT_MESSAGE;
}
