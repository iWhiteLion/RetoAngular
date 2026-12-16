import { Product } from '../models/product.model';
import { addYears, isValidIsoDate } from '../utils/date.utils';

/** Restricciones de longitud de los campos de texto del producto. */
export const PRODUCT_CONSTRAINTS = {
  id: { minLength: 3, maxLength: 10 },
  name: { minLength: 5, maxLength: 100 },
  description: { minLength: 10, maxLength: 200 },
} as const;

export type ProductRuleViolation =
  | 'required'
  | 'minLength'
  | 'maxLength'
  | 'invalidDate'
  | 'minToday'
  | 'oneYearAfter';

export type ProductViolations = Partial<Record<keyof Product, ProductRuleViolation>>;

type TextField = keyof typeof PRODUCT_CONSTRAINTS;

/** La fecha de revisión es exactamente un año después de la liberación. */
export function revisionDateFor(releaseDate: string): string {
  return addYears(releaseDate, 1);
}

/** La fecha de liberación debe ser igual o posterior a hoy. */
export function isReleaseDateAllowed(releaseDate: string, today: string): boolean {
  return releaseDate >= today;
}

export function isRevisionDateValid(releaseDate: string, revisionDate: string): boolean {
  return revisionDate === revisionDateFor(releaseDate);
}

/** Aplica todas las reglas del producto. Devuelve un objeto vacío si es válido. */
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

/** Búsqueda por id, nombre o descripción, sin distinguir mayúsculas ni espacios extremos. */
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

function releaseViolation(release: string, today: string): ProductRuleViolation | null {
  if (!release) {
    return 'required';
  }
  if (!isValidIsoDate(release)) {
    return 'invalidDate';
  }
  return isReleaseDateAllowed(release, today) ? null : 'minToday';
}

function revisionViolation(release: string, revision: string): ProductRuleViolation | null {
  if (!revision) {
    return 'required';
  }
  if (!isValidIsoDate(release)) {
    return null;
  }
  return isRevisionDateValid(release, revision) ? null : 'oneYearAfter';
}
