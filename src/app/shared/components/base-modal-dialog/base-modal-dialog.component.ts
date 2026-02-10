import { Component, ElementRef } from '@angular/core';

/**
 * Base component for modal dialog management
 * Provides common functionality for showing/hiding native HTML dialogs
 */
@Component({
    template: ''
})
export abstract class BaseModalDialogComponent {

    protected abstract editDialog?: ElementRef<HTMLDialogElement>;
    protected abstract deleteDialog?: ElementRef<HTMLDialogElement>;

    /**
     * Shows a modal dialog and blocks body scroll
     * @param dialogType - Type of dialog to show ('edit' or 'delete')
     */
    protected showDialog(dialogType: 'edit' | 'delete'): void {
        const dialog = this.getDialog(dialogType);

        if (dialog && !dialog.open) {
            dialog.showModal();
            this.blockBodyScroll();
        }
    }

    /**
     * Hides a modal dialog and restores body scroll
     * @param dialogType - Type of dialog to hide ('edit' or 'delete')
     */
    protected hideDialog(dialogType: 'edit' | 'delete'): void {
        const dialog = this.getDialog(dialogType);

        if (dialog?.open) {
            dialog.close();
            this.restoreBodyScroll();
        }
    }

    /**
     * Gets the appropriate dialog element based on type
     * @param dialogType - Type of dialog to retrieve
     * @returns The dialog element or null if not found
     */
    private getDialog(dialogType: 'edit' | 'delete'): HTMLDialogElement | null {
        if (dialogType === 'edit') {
            return this.editDialog?.nativeElement || null;
        } else {
            return this.deleteDialog?.nativeElement || null;
        }
    }

    /**
     * Blocks body scroll when modal is open
     */
    private blockBodyScroll(): void {
        document.body.classList.add('overflow-hidden');
    }

    /**
     * Restores body scroll when modal is closed
     */
    private restoreBodyScroll(): void {
        document.body.classList.remove('overflow-hidden');
    }
}
