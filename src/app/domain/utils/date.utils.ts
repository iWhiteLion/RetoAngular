const ISO_DATE_LENGTH = 10;

/**
 * Rellena un número con ceros a la izquierda para que tenga al menos dos dígitos.
 */
function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Convierte cualquier fecha ISO (con o sin hora) a `YYYY-MM-DD`. */
export function toIsoDate(value: string): string {
  return value.slice(0, ISO_DATE_LENGTH);
}

/** Fecha local actual en formato `YYYY-MM-DD`. */
export function todayIsoDate(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * Suma años a una fecha `YYYY-MM-DD`.
 * Si la fecha es 29 de febrero y el año destino no es bisiesto, se usa el 28.
 */
export function addYears(isoDate: string, years: number): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const targetYear = year + years;
  const lastDayOfMonth = new Date(targetYear, month, 0).getDate();
  return `${targetYear}-${pad(month)}-${pad(Math.min(day, lastDayOfMonth))}`;
}

/** Valida que el texto tenga la forma `YYYY-MM-DD` y sea una fecha real. */
export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}
