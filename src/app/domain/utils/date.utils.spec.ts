import { addYears, isValidIsoDate, todayIsoDate, toIsoDate } from './date.utils';

describe('date.utils', () => {
  it('toIsoDate recorta la hora de una fecha ISO', () => {
    expect(toIsoDate('2023-02-01T00:00:00.000+00:00')).toBe('2023-02-01');
    expect(toIsoDate('2023-02-01')).toBe('2023-02-01');
  });

  it('todayIsoDate usa la fecha local', () => {
    expect(todayIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  describe('addYears', () => {
    it('suma años manteniendo mes y día', () => {
      expect(addYears('2026-12-14', 1)).toBe('2027-12-14');
    });

    it('ajusta el 29 de febrero al 28 en años no bisiestos', () => {
      expect(addYears('2024-02-29', 1)).toBe('2025-02-28');
      expect(addYears('2024-02-29', 4)).toBe('2028-02-29');
    });
  });

  describe('isValidIsoDate', () => {
    it.each(['2026-12-14', '2024-02-29'])('acepta %s', (value) => {
      expect(isValidIsoDate(value)).toBe(true);
    });

    it.each(['', '14/12/2026', '2026-13-01', '2025-02-29', '2026-1-1'])('rechaza "%s"', (value) => {
      expect(isValidIsoDate(value)).toBe(false);
    });
  });
});
