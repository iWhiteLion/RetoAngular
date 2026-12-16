import { Pipe, PipeTransform } from '@angular/core';
import { toIsoDate } from '../../../domain/utils/date.utils';

/** Muestra una fecha `YYYY-MM-DD` como `DD/MM/YYYY` sin conversiones de zona horaria. */
@Pipe({ name: 'isoDate' })
export class IsoDatePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) {
      return '';
    }
    const [year, month, day] = toIsoDate(value).split('-');
    return `${day}/${month}/${year}`;
  }
}
