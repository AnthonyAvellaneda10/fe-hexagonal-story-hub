import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
    selector: 'app-form-field',
    templateUrl: './form-field.component.html',
})
export class FormFieldComponent {
    @Input() control!: FormControl;
    @Input() label: string = '';
    @Input() id: string = '';
    @Input() name: string = '';
    @Input() type: string = 'text';
    @Input() icon: string = '';
    @Input() validationMessages: { [key: string]: string } = {};

    readonly Object = Object;
}
