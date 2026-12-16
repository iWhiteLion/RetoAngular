import { FormControl, FormGroup } from '@angular/forms';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import { idAvailableValidator, minTodayValidator, oneYearAfterValidator } from './product.validators';

describe('product validators', () => {
  describe('minTodayValidator', () => {
    const validate = minTodayValidator(() => '2026-12-14');

    it('acepta hoy y fechas futuras', () => {
      expect(validate(new FormControl('2026-12-14'))).toBeNull();
      expect(validate(new FormControl('2027-01-01'))).toBeNull();
    });

    it('rechaza fechas pasadas', () => {
      expect(validate(new FormControl('2026-12-13'))).toEqual({ minToday: true });
    });

    it('rechaza fechas inválidas y omite valores vacíos', () => {
      expect(validate(new FormControl('2026-02-30'))).toEqual({ invalidDate: true });
      expect(validate(new FormControl(''))).toBeNull();
    });
  });

  describe('oneYearAfterValidator', () => {
    /** Se revalida después de crear el grupo: al construirse, el control aún no tiene padre. */
    function buildGroup(release: string, revision: string) {
      const group = new FormGroup({
        release: new FormControl(release),
        revision: new FormControl(revision, oneYearAfterValidator('release')),
      });
      group.controls.revision.updateValueAndValidity();
      return group;
    }

    it('acepta exactamente un año después', () => {
      expect(buildGroup('2026-12-14', '2027-12-14').controls.revision.errors).toBeNull();
    });

    it('rechaza cualquier otra fecha', () => {
      expect(buildGroup('2026-12-14', '2027-12-15').controls.revision.errors).toEqual({
        oneYearAfter: true,
      });
    });

    it('no valida si falta la fecha de liberación', () => {
      expect(buildGroup('', '2027-12-15').controls.revision.errors).toBeNull();
    });
  });

  describe('idAvailableValidator', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    function run(verify: (id: string) => Observable<boolean>) {
      const result = firstValueFrom(
        idAvailableValidator(verify)(new FormControl('trj-crd')) as Observable<unknown>,
      );
      jest.advanceTimersByTime(400);
      return result;
    }

    it('marca idTaken si el id ya existe', async () => {
      const verify = jest.fn(() => of(true));

      await expect(run(verify)).resolves.toEqual({ idTaken: true });
      expect(verify).toHaveBeenCalledWith('trj-crd');
    });

    it('es válido si el id no existe', async () => {
      await expect(run(() => of(false))).resolves.toBeNull();
    });

    it('marca idVerificationFailed si el servicio falla', async () => {
      await expect(run(() => throwError(() => new Error('down')))).resolves.toEqual({
        idVerificationFailed: true,
      });
    });
  });
});
