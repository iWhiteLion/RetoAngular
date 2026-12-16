/** Producto tal como viaja por la API. Las fechas pueden venir con hora. */
export interface ProductDto {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
}

/** Respuesta de `GET /products`. */
export interface ProductListResponseDto {
  data: ProductDto[];
}

/** Cuerpo de un `400` por validación: un elemento por campo inválido. */
export interface ValidationErrorResponseDto {
  message?: string;
  errors?: { property: string }[];
}
