import { IsoDatePipe } from './iso-date.pipe';

describe('IsoDatePipe', () => {
  const pipe = new IsoDatePipe();

  it('formatea la fecha como DD/MM/YYYY', () => {
    expect(pipe.transform('2026-12-14')).toBe('14/12/2026');
    expect(pipe.transform('2026-02-01T00:00:00.000+00:00')).toBe('01/02/2026');
  });

  it('devuelve texto vacío si no hay valor', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
