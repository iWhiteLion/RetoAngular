import { buildProduct } from '../../../testing/product.fixtures';
import {
  filterProducts,
  isReleaseDateAllowed,
  isRevisionDateValid,
  revisionDateFor,
  validateProduct,
} from './product.rules';

const TODAY = '2027-01-15';

describe('product.rules', () => {
  describe('fechas', () => {
    it('la revisión es un año después de la liberación', () => {
      expect(revisionDateFor('2027-01-15')).toBe('2028-01-15');
      expect(revisionDateFor('2028-02-29')).toBe('2029-02-28');
    });

    it('la liberación debe ser hoy o posterior', () => {
      expect(isReleaseDateAllowed('2027-01-15', TODAY)).toBe(true);
      expect(isReleaseDateAllowed('2027-01-14', TODAY)).toBe(false);
    });

    it('valida la fecha de revisión', () => {
      expect(isRevisionDateValid('2027-01-15', '2028-01-15')).toBe(true);
      expect(isRevisionDateValid('2027-01-15', '2028-01-16')).toBe(false);
    });
  });

  describe('validateProduct', () => {
    it('acepta un producto válido', () => {
      expect(validateProduct(buildProduct(), TODAY)).toEqual({});
    });

    it('detecta textos vacíos, cortos y largos', () => {
      const product = buildProduct({ id: 'ab', name: '   ', description: 'x'.repeat(201), logo: ' ' });

      expect(validateProduct(product, TODAY)).toEqual({
        id: 'minLength',
        name: 'required',
        description: 'maxLength',
        logo: 'required',
      });
    });

    it('detecta fechas faltantes, inválidas o pasadas', () => {
      expect(validateProduct(buildProduct({ date_release: '', date_revision: '' }), TODAY)).toEqual({
        date_release: 'required',
        date_revision: 'required',
      });
      expect(validateProduct(buildProduct({ date_release: '2027-02-30' }), TODAY)).toEqual({
        date_release: 'invalidDate',
      });
      expect(
        validateProduct(buildProduct({ date_release: '2027-01-01', date_revision: '2028-01-01' }), TODAY),
      ).toEqual({ date_release: 'minToday' });
    });

    it('detecta una revisión que no es exactamente un año después', () => {
      expect(validateProduct(buildProduct({ date_revision: '2028-02-02' }), TODAY)).toEqual({
        date_revision: 'oneYearAfter',
      });
    });
  });

  describe('filterProducts', () => {
    const products = [
      buildProduct({ id: 'trj-crd', name: 'Tarjeta de Crédito', description: 'Consumo a crédito' }),
      buildProduct({ id: 'cta-ahr', name: 'Cuenta de Ahorros', description: 'Ahorro programado' }),
    ];

    it('busca por id, nombre o descripción sin distinguir mayúsculas', () => {
      expect(filterProducts(products, '  CUENTA ')).toEqual([products[1]]);
      expect(filterProducts(products, 'trj')).toEqual([products[0]]);
      expect(filterProducts(products, 'programado')).toEqual([products[1]]);
    });

    it('devuelve todos si el término está vacío', () => {
      expect(filterProducts(products, '   ')).toBe(products);
    });
  });
});
