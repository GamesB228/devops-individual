import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'uah' })
export class UahPipe implements PipeTransform {
  transform(value: string | number | null | undefined): string {
    const n = Number(value ?? 0);
    // нерозривні пробіли локалі uk-UA замінюємо звичайними (зручніше для тестів і копіювання)
    return n.toLocaleString('uk-UA', { maximumFractionDigits: 0 }).replace(/[\u00a0\u202f]/g, ' ') + ' ₴';
  }
}
