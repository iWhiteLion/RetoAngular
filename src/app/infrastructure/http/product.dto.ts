/** Producto tal como viaja por la API. Las fechas pueden venir con hora. */
export interface ProductDto {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
}

/** Cuerpo de un `206`: la API rechazó los datos y devuelve `{ campo: mensaje }`. */
export type FieldErrorsDto = Record<string, string>;
