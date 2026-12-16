import { getValidationMessage } from './validation-messages';

describe('getValidationMessage', () => {
  it('devuelve null si no hay errores', () => {
    expect(getValidationMessage(null)).toBeNull();
  });

  it('usa los datos del error para los largos', () => {
    expect(getValidationMessage({ minlength: { requiredLength: 3, actualLength: 1 } })).toBe(
      'Debe tener al menos 3 caracteres.',
    );
    expect(getValidationMessage({ maxlength: { requiredLength: 10, actualLength: 11 } })).toBe(
      'No puede superar los 10 caracteres.',
    );
  });

  it('prioriza "requerido" sobre otros errores', () => {
    expect(getValidationMessage({ idTaken: true, required: true })).toBe('Este campo es requerido!');
  });

  it.each([
    ['idTaken', 'ID no válido! Ya existe un producto con este ID.'],
    ['idVerificationFailed', 'No se pudo verificar el ID. Inténtalo de nuevo.'],
    ['invalidDate', 'La fecha no es válida.'],
    ['minToday', 'La fecha debe ser igual o mayor a la fecha actual.'],
    ['oneYearAfter', 'Debe ser exactamente un año posterior a la fecha de liberación.'],
  ])('mensaje para %s', (key, message) => {
    expect(getValidationMessage({ [key]: true })).toBe(message);
  });

  it('devuelve un mensaje genérico para errores desconocidos', () => {
    expect(getValidationMessage({ custom: true })).toBe('Valor no válido.');
  });
});
