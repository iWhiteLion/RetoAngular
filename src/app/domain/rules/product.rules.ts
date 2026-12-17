import { Product } from '../models/product.model';
import { addYears, isValidIsoDate } from '../utils/date.utils';

/**
 * Restricciones de longitud de los campos de texto del producto.
 *
 * @remarks
 * Las longitudes se miden después de quitar los espacios de los extremos.
 * Las claves de este objeto definen también qué campos se validan como texto
 * en {@link validateProduct}.
 */
export const PRODUCT_CONSTRAINTS = {
  id: { minLength: 3, maxLength: 10 },
  name: { minLength: 5, maxLength: 100 },
  description: { minLength: 10, maxLength: 200 },
} as const;

/**
 * Tipos de regla que un campo del producto puede incumplir.
 *
 * - `required`: el campo está vacío o solo tiene espacios.
 * - `minLength`: el texto es más corto que el mínimo permitido.
 * - `maxLength`: el texto es más largo que el máximo permitido.
 * - `invalidDate`: la fecha no es una fecha ISO válida.
 * - `minToday`: la fecha de liberación es anterior a hoy.
 * - `oneYearAfter`: la fecha de revisión no cae exactamente un año después de la liberación.
 */
export type ProductRuleViolation =
  | 'required'
  | 'minLength'
  | 'maxLength'
  | 'invalidDate'
  | 'minToday'
  | 'oneYearAfter';

/**
 * Resultado de validar un producto: asocia cada campo inválido con la regla que incumple.
 *
 * @remarks
 * Solo aparecen los campos con error. Un objeto vacío indica que el producto es válido.
 */
export type ProductViolations = Partial<Record<keyof Product, ProductRuleViolation>>;

/** Campos de texto que tienen restricciones de longitud. */
type TextField = keyof typeof PRODUCT_CONSTRAINTS;

/**
 * Calcula la fecha de revisión que corresponde a una fecha de liberación.
 *
 * @remarks
 * Regla de negocio: la revisión es exactamente un año después de la liberación.
 *
 * @param releaseDate - Fecha de liberación en formato ISO (`YYYY-MM-DD`).
 * @returns La fecha de revisión en formato ISO (`YYYY-MM-DD`).
 *
 * @example
 * ```ts
 * revisionDateFor('2027-03-15'); // '2028-03-15'
 * ```
 */
export function revisionDateFor(releaseDate: string): string {
  return addYears(releaseDate, 1);
}

/**
 * Indica si la fecha de liberación es igual o posterior a hoy.
 *
 * @remarks
 * Compara las cadenas de texto directamente. Esto es correcto solo si ambas
 * fechas usan el formato `YYYY-MM-DD`, porque en ese formato el orden
 * alfabético coincide con el cronológico.
 *
 * @param releaseDate - Fecha de liberación en formato `YYYY-MM-DD`.
 * @param today - Fecha actual en formato `YYYY-MM-DD`. Se recibe como parámetro
 *   para que la función sea pura y fácil de probar.
 * @returns `true` si `releaseDate` es hoy o una fecha futura.
 */
export function isReleaseDateAllowed(releaseDate: string, today: string): boolean {
  return releaseDate >= today;
}

/**
 * Indica si la fecha de revisión cae exactamente un año después de la liberación.
 *
 * @param releaseDate - Fecha de liberación en formato `YYYY-MM-DD`.
 * @param revisionDate - Fecha de revisión en formato `YYYY-MM-DD`.
 * @returns `true` si `revisionDate` es igual a {@link revisionDateFor}(`releaseDate`).
 */
export function isRevisionDateValid(releaseDate: string, revisionDate: string): boolean {
  return revisionDate === revisionDateFor(releaseDate);
}

/**
 * Aplica todas las reglas de negocio a un producto.
 *
 * @remarks
 * Las reglas que se validan son:
 * - `id`, `name` y `description`: obligatorios y con las longitudes de {@link PRODUCT_CONSTRAINTS}.
 * - `logo`: obligatorio.
 * - `date_release`: obligatoria, debe ser una fecha válida y no puede ser anterior a `today`.
 * - `date_revision`: obligatoria y exactamente un año después de `date_release`.
 *
 * Cada campo reporta solo la primera regla que incumple.
 *
 * @param product - Producto a validar.
 * @param today - Fecha actual en formato `YYYY-MM-DD`.
 * @returns Los campos inválidos con su regla incumplida, o un objeto vacío si el producto es válido.
 *
 * @example
 * ```ts
 * const violations = validateProduct(product, '2026-12-16');
 * if (Object.keys(violations).length > 0) {
 *   throw new InvalidProductError(Object.keys(violations));
 * }
 * ```
 */
export function validateProduct(product: Product, today: string): ProductViolations {
  const violations: ProductViolations = {};
  for (const field of Object.keys(PRODUCT_CONSTRAINTS) as TextField[]) {
    const violation = textViolation(field, product[field]);
    if (violation) {
      violations[field] = violation;
    }
  }
  if (!product.logo.trim()) {
    violations.logo = 'required';
  }
  const release = releaseViolation(product.date_release, today);
  if (release) {
    violations.date_release = release;
  }
  const revision = revisionViolation(product.date_release, product.date_revision);
  if (revision) {
    violations.date_revision = revision;
  }
  return violations;
}

/**
 * Filtra los productos cuyo id, nombre o descripción contienen el término buscado.
 *
 * @remarks
 * La búsqueda no distingue mayúsculas de minúsculas, y se ignoran los espacios
 * al inicio y al final del término.
 *
 * @param products - Lista de productos donde buscar. No se modifica.
 * @param term - Texto a buscar.
 * @returns Los productos que coinciden, o la lista original completa si el término está vacío.
 *
 * @example
 * ```ts
 * filterProducts(products, '  Tarjeta '); // productos cuyo id, nombre o descripción contienen "tarjeta"
 * filterProducts(products, '');          // devuelve `products` tal cual
 * ```
 */
export function filterProducts(products: Product[], term: string): Product[] {
  const normalized = term.trim().toLowerCase();
  if (!normalized) {
    return products;
  }
  return products.filter((product) =>
    [product.id, product.name, product.description].some((value) =>
      value.toLowerCase().includes(normalized),
    ),
  );
}

/**
 * Valida la longitud de un campo de texto según {@link PRODUCT_CONSTRAINTS}.
 *
 * @param field - Campo de texto que se valida.
 * @param value - Valor del campo. Se mide sin los espacios de los extremos.
 * @returns La regla incumplida, o `null` si el valor es válido.
 */
function textViolation(field: TextField, value: string): ProductRuleViolation | null {
  const { minLength, maxLength } = PRODUCT_CONSTRAINTS[field];
  const length = value.trim().length;
  if (length === 0) {
    return 'required';
  }
  if (length < minLength) {
    return 'minLength';
  }
  return length > maxLength ? 'maxLength' : null;
}

/**
 * Valida la fecha de liberación.
 *
 * @param release - Fecha de liberación del producto.
 * @param today - Fecha actual en formato `YYYY-MM-DD`.
 * @returns La regla incumplida (`required`, `invalidDate` o `minToday`), o `null` si es válida.
 */
function releaseViolation(release: string, today: string): ProductRuleViolation | null {
  if (!release) {
    return 'required';
  }
  if (!isValidIsoDate(release)) {
    return 'invalidDate';
  }
  return isReleaseDateAllowed(release, today) ? null : 'minToday';
}

/**
 * Valida la fecha de revisión respecto a la fecha de liberación.
 *
 * @remarks
 * Si la fecha de liberación no es válida, no se valida la de revisión.
 * Ese error ya se reporta en `date_release` y no tiene sentido repetirlo aquí.
 *
 * @param release - Fecha de liberación del producto.
 * @param revision - Fecha de revisión del producto.
 * @returns La regla incumplida (`required` u `oneYearAfter`), o `null` si es válida
 *   o si no se puede comprobar.
 */
function revisionViolation(release: string, revision: string): ProductRuleViolation | null {
  if (!revision) {
    return 'required';
  }
  if (!isValidIsoDate(release)) {
    return null;
  }
  return isRevisionDateValid(release, revision) ? null : 'oneYearAfter';
}