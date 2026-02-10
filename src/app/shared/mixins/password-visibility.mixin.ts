/**
 * Mixin for password visibility toggle functionality
 * Provides reusable password field type toggling
 */
export class PasswordVisibilityMixin {
    passwordFieldType: string = 'password';
    passwordFieldTypeNew: string = 'password';
    eyeIcon: boolean = false;
    eyeIconNew: boolean = false;

    togglePasswordVisibility(): void {
        this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password';
        this.eyeIcon = !this.eyeIcon;
    }

    togglePasswordVisibilityNew(): void {
        this.passwordFieldTypeNew = this.passwordFieldTypeNew === 'password' ? 'text' : 'password';
        this.eyeIconNew = !this.eyeIconNew;
    }
}
