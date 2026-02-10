import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Custom password validator following clean code principles
 * Validates password strength and allowed characters
 */
export class PasswordValidators {

    private static readonly ALLOWED_CHARS_PATTERN = /^[a-zA-Z0-9À-ÿ]+$/;
    private static readonly SHORT_PASSWORD_MAX = 5;
    private static readonly MEDIUM_PASSWORD_MAX = 10;

    /**
     * Validates password with the following rules:
     * - Required
     * - Only alphanumeric and accented characters allowed
     * - Length-based strength: 1-5 (short), 6-10 (medium), 11+ (strong)
     */
    static customPasswordValidator(control: AbstractControl): ValidationErrors | null {
        const value = control.value;

        if (!value) {
            return { required: true };
        }

        // Check for invalid characters
        if (!PasswordValidators.ALLOWED_CHARS_PATTERN.test(value)) {
            return { invalidCharacters: true };
        }

        // Validate password strength based on length
        if (value.length >= 1 && value.length <= PasswordValidators.SHORT_PASSWORD_MAX) {
            return { length: 'short' };
        }

        if (value.length >= 6 && value.length <= PasswordValidators.MEDIUM_PASSWORD_MAX) {
            return { length: 'medium' };
        }

        return null; // Password is valid
    }
}

/**
 * Custom name validator for full name fields
 */
export class NameValidators {

    private static readonly ALLOWED_NAME_PATTERN = /^[a-zA-ZÀ-ÿ\s]+$/;
    private static readonly MIN_NAME_LENGTH = 5;

    /**
     * Validates full name with the following rules:
     * - Required
     * - Only letters, accented characters, and spaces allowed
     * - Minimum length of 6 characters
     */
    static customNameValidator(control: AbstractControl): ValidationErrors | null {
        const value = control.value;

        if (!value) {
            return { required: true };
        }

        // Check for invalid characters
        if (!NameValidators.ALLOWED_NAME_PATTERN.test(value)) {
            return { invalidCharacters: true };
        }

        // Validate minimum length
        if (value.length <= NameValidators.MIN_NAME_LENGTH) {
            return { length: 'short' };
        }

        return null; // Name is valid
    }
}

/**
 * Custom email validator for security
 */
export class EmailValidators {

    private static readonly SCRIPT_PATTERN = /<script>|<|>/g;

    /**
     * Validates email to prevent XSS attacks
     * Checks for <script> tags and angle brackets
     */
    static emailValidator(control: AbstractControl): ValidationErrors | null {
        const value: string = (control.value ?? '').toLowerCase();

        if (EmailValidators.SCRIPT_PATTERN.test(value)) {
            return { invalidEmail: true };
        }

        return null;
    }
}
