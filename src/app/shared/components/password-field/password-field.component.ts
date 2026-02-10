import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, FormControl, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SVG_ICONS } from '../../constants/svg-icons.constants';

@Component({
    selector: 'app-password-field',
    templateUrl: './password-field.component.html',
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PasswordFieldComponent),
            multi: true
        }
    ]
})
export class PasswordFieldComponent implements ControlValueAccessor {
    @Input() control!: FormControl;
    @Input() label: string = 'Contraseña';
    @Input() id: string = 'Password';
    @Input() name: string = 'password';

    passwordFieldType: string = 'password';
    eyeIcon: boolean = false;

    readonly lockIcon = SVG_ICONS.LOCK;
    readonly eyeOffIcon = SVG_ICONS.EYE_OFF;
    readonly eyeOnIcon = SVG_ICONS.EYE;

    value: string = '';
    onChange: (value: string) => void = () => { };
    onTouched: () => void = () => { };
    disabled: boolean = false;

    writeValue(value: string): void {
        this.value = value || '';
    }

    registerOnChange(fn: (value: string) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.disabled = isDisabled;
    }

    togglePasswordVisibility(): void {
        this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password';
        this.eyeIcon = !this.eyeIcon;
    }

    onInputChange(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.value = input.value;
        this.onChange(this.value);
    }

    onBlur(): void {
        this.onTouched();
    }
}
