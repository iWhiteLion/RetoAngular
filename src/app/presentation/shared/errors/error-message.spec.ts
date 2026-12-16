import {
  ConnectionError,
  DuplicateProductIdError,
  InvalidProductError,
  ProductModificationForbiddenError,
  ProductNotFoundError,
  ServiceUnavailableError,
} from '../../../domain/errors/product.errors';
import { toUserMessage } from './error-message';

describe('toUserMessage', () => {
  it.each([
    [new ConnectionError(), 'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.'],
    [new ServiceUnavailableError(), 'El servidor no está disponible en este momento. Inténtalo más tarde.'],
    [new ProductNotFoundError(), 'El producto no existe o ya fue eliminado.'],
    [new DuplicateProductIdError('trj-crd'), 'Ya existe un producto con el ID "trj-crd".'],
    [new InvalidProductError(['name', 'logo']), 'Los datos del producto no son válidos: name, logo.'],
    [new InvalidProductError([]), 'Los datos del producto no son válidos.'],
    [new ProductModificationForbiddenError(), 'Solo el creador del producto puede modificarlo.'],
    [new Error('desconocido'), 'Ocurrió un error inesperado. Inténtalo más tarde.'],
    [null, 'Ocurrió un error inesperado. Inténtalo más tarde.'],
  ])('%p', (error, message) => {
    expect(toUserMessage(error)).toBe(message);
  });

  it('los errores del dominio conservan su nombre', () => {
    expect(new ProductNotFoundError().name).toBe('ProductNotFoundError');
  });
});
