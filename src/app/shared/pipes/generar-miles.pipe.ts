import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'mostrarMiles'
})
export class GenerarMilesPipe implements PipeTransform {
  transform(number: number, _args?: any): any {
    if (isNaN(number)) {
      return null;
    } // will only work value is a number
    if (number === null) {
      return null;
    }
    if (number === 0) {
      return 0;
    }
    let abs = Math.abs(number);
    const rounder = Math.pow(10, 1);
    const isNegative = number < 0; // will also work for Negative numbers
    let key = '';

    const powers = [
      { key: 'Q', value: Math.pow(10, 15) },
      { key: 'T', value: Math.pow(10, 12) },
      { key: 'B', value: Math.pow(10, 9) },
      { key: 'M', value: Math.pow(10, 6) },
      { key: 'K', value: 1000 }
    ];

    for (const power of powers) {
      let reduced = abs / power.value;
      reduced = Math.round(reduced * rounder) / rounder;

      if (reduced >= 1) {
        abs = reduced;
        key = power.key;
        break;
      }
    }

    return (isNegative ? '-' : '') + abs + key;
  }
}
