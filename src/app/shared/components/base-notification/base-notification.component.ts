import { Component, OnDestroy } from '@angular/core';
import { Subscription, interval } from 'rxjs';

@Component({
    template: ''
})
export abstract class BaseNotificationComponent implements OnDestroy {
    mensaje: string = '';
    progress: number = 100;
    timeLeft: number = 5;
    timerSubscription?: Subscription;

    private readonly PROGRESS_INTERVAL_MS = 50;
    private readonly PROGRESS_DECREMENT = 2;
    private readonly TIME_DECREMENT = 0.1;
    private readonly AUTO_HIDE_DELAY_MS = 5000;
    private readonly TRANSITION_DELAY_MS = 20;
    private readonly HIDE_TRANSITION_MS = 500;

    ngOnDestroy(): void {
        this.cleanupTimer();
    }

    protected showDialog(dialogType: string): void {
        this.resetProgress();
        this.showDialogElement(dialogType);
        this.startProgressTimer(dialogType);
        this.scheduleAutoHide(dialogType);
    }

    protected hideDialog(dialogType: string): void {
        this.cleanupTimer();
        this.hideDialogElement(dialogType);
    }

    private resetProgress(): void {
        this.progress = 100;
        this.timeLeft = 5;
    }

    private showDialogElement(dialogType: string): void {
        const dialog = this.getDialogElement(dialogType);
        if (!dialog) return;

        dialog.classList.remove('hidden');
        setTimeout(() => {
            dialog.classList.remove('opacity-0');
        }, this.TRANSITION_DELAY_MS);
    }

    private hideDialogElement(dialogType: string): void {
        const dialog = this.getDialogElement(dialogType);
        if (!dialog) return;

        dialog.classList.add('opacity-0');
        setTimeout(() => {
            dialog.classList.add('hidden');
        }, this.HIDE_TRANSITION_MS);
    }

    private startProgressTimer(dialogType: string): void {
        this.timerSubscription = interval(this.PROGRESS_INTERVAL_MS).subscribe(() => {
            this.progress -= this.PROGRESS_DECREMENT;
            this.timeLeft = +(this.timeLeft - this.TIME_DECREMENT).toFixed(1);

            if (this.progress <= 0) {
                this.hideDialog(dialogType);
            }
        });
    }

    private scheduleAutoHide(dialogType: string): void {
        setTimeout(() => {
            this.hideDialog(dialogType);
        }, this.AUTO_HIDE_DELAY_MS);
    }

    private cleanupTimer(): void {
        if (this.timerSubscription) {
            this.timerSubscription.unsubscribe();
            this.timerSubscription = undefined;
        }
    }

    private getDialogElement(dialogType: string): HTMLElement | null {
        return document.getElementById(`dialog-${dialogType}`);
    }
}
