import { ValidationErrors } from '@angular/forms';

type MessageBuilder = (error: unknown) => string;

interface LengthError {
  requiredLength: number;
}

/** Mensajes por clave de error. El orden define la prioridad cuando hay varios errores. */
const MESSAGES: Record<string, MessageBuilder> = {
  required: () => 'Este campo es requerido!',
  minlength: (error) => `Debe tener al menos ${(error as LengthError).requiredLength} caracteres.`,
  maxlength: (error) => `No puede superar los ${(error as LengthError).requiredLength} caracteres.`,
  idTaken: () => 'ID no válido! Ya existe un producto con este ID.',
  idVerificationFailed: () => 'No se pudo verificar el ID. Inténtalo de nuevo.',
  invalidDate: () => 'La fecha no es válida.',
  minToday: () => 'La fecha debe ser igual o mayor a la fecha actual.',
  oneYearAfter: () => 'Debe ser exactamente un año posterior a la fecha de liberación.',
};

/** Devuelve el mensaje del error de mayor prioridad, o `null` si no hay errores. */
export function getValidationMessage(errors: ValidationErrors | null): string | null {
  if (!errors) {
    return null;
  }
  const key = Object.keys(MESSAGES).find((name) => name in errors);
  return key ? MESSAGES[key](errors[key]) : 'Valor no válido.';
}
