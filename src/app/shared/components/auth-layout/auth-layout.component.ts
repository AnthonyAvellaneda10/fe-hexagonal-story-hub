import { Component, Input } from '@angular/core';
import { SVG_ICONS } from '../../constants/svg-icons.constants';

@Component({
    selector: 'app-auth-layout',
    templateUrl: './auth-layout.component.html',
})
export class AuthLayoutComponent {
    @Input() title: string = '';
    @Input() description: string = '';
    @Input() imagePosition: 'left' | 'right' = 'left';

    readonly logoSvg = SVG_ICONS.LOGO;
}
