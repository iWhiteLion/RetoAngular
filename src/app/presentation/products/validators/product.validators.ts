import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { catchError, map, Observable, of, switchMap, timer } from 'rxjs';
import { isReleaseDateAllowed, isRevisionDateValid } from '../../../domain/rules/product.rules';
import { isValidIsoDate, todayIsoDate } from '../../../domain/utils/date.utils';

const ID_CHECK_DEBOUNCE_MS = 400;

/**
 * Adaptadores de las reglas del dominio a validadores de Angular Forms.
 * La regla vive en el dominio; aquí solo se traduce a `ValidationErrors`.
 */

/** La fecha de liberación debe ser igual o posterior a hoy. */
export function minTodayValidator(today: () => string = todayIsoDate): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const value = control.value;
    if (!value) {
      return null;
    }
    if (!isValidIsoDate(value)) {
      return { invalidDate: true };
    }
    return isReleaseDateAllowed(value, today()) ? null : { minToday: true };
  };
}

/** La fecha de revisión debe ser exactamente un año posterior al control `releaseControlName`. */
export function oneYearAfterValidator(releaseControlName: string): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const release = control.parent?.get(releaseControlName)?.value as string | undefined;
    if (!control.value || !release || !isValidIsoDate(release)) {
      return null;
    }
    return isRevisionDateValid(release, control.value) ? null : { oneYearAfter: true };
  };
}

/** Verifica que el ID no exista. Espera a que el usuario deje de escribir. */
export function idAvailableValidator(
  verifyIdExists: (id: string) => Observable<boolean>,
): AsyncValidatorFn {
  return (control: AbstractControl<string>): Observable<ValidationErrors | null> =>
    timer(ID_CHECK_DEBOUNCE_MS).pipe(
      switchMap(() => verifyIdExists(control.value)),
      map((exists) => (exists ? { idTaken: true } : null)),
      catchError(() => of({ idVerificationFailed: true })),
    );
}
