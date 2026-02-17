import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'newline'
})
export class NewlinePipe implements PipeTransform {
  transform(value: string | undefined | null): string {
    if (!value) {
      return '';
    }

    // 1. Reemplazamos los saltos de línea reales (\n) con <br>
    // 2. Reemplazamos las secuencias de escape literales ("\\n") con <br>
    // 3. Limpiamos cualquier backslash extra que pueda venir de la base de datos
    return value
      .replace(/\n/g, '<br>')
      .replace(/\\n/g, '<br>')
      .replace(/\\/g, '');
  }
}
