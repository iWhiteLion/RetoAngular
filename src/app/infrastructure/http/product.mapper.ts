import { Product } from '../../domain/models/product.model';
import { toIsoDate } from '../../domain/utils/date.utils';
import { ProductDto } from './product.dto';

/** DTO de la API → entidad del dominio (fechas normalizadas a `YYYY-MM-DD`). */
export function toProduct(dto: ProductDto): Product {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    logo: dto.logo,
    date_release: toIsoDate(dto.date_release),
    date_revision: toIsoDate(dto.date_revision),
  };
}

/** Entidad del dominio → DTO que espera la API. */
export function toProductDto(product: Product): ProductDto {
  return { ...product };
}
