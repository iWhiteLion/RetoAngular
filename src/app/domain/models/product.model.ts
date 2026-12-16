/**
 * Producto financiero: entidad central del dominio.
 * Las fechas se manejan como texto `YYYY-MM-DD` para evitar desfases por zona horaria.
 */
export interface Product {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
}
