import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'newline'
})
export class NewlinePipe implements PipeTransform {

  transform(value: string): string {
    if (!value) {
      return value;
    }
    
    // Primero limpiamos las secuencias de escape múltiples
    let processed = value.replace(/\\+/g, '\\');
    
    // Reemplazamos \n con saltos de línea HTML
    processed = processed.replace(/\\n/g, '<br>');
    
    // Eliminamos cualquier backslash restante
    processed = processed.replace(/\\/g, '');
    
    return processed;
  }

}
