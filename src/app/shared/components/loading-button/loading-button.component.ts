import { Component, Input } from '@angular/core';
import { SVG_ICONS } from '../../constants/svg-icons.constants';

@Component({
    selector: 'app-loading-button',
    templateUrl: './loading-button.component.html',
})
export class LoadingButtonComponent {
    @Input() isLoading: boolean = false;
    @Input() isDisabled: boolean = false;
    @Input() loadingText: string = 'Cargando...';
    @Input() buttonText: string = 'Enviar';
    @Input() type: string = 'submit';

    readonly spinnerIcon = SVG_ICONS.SPINNER;
}
