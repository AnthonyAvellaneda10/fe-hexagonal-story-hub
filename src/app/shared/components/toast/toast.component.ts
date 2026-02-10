import { Component, OnInit } from '@angular/core';
import { Toast } from 'src/app/core/models/toast.model';
import { AlertService } from 'src/app/core/service/alert.service';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css']
})
export class ToastComponent implements OnInit {
  lastToast: Toast | null = null;

  constructor(
    private readonly alertService: AlertService
  ) { }

  ngOnInit(): void {
    this.alertService.getToasts().subscribe((toast: Toast) => {
      this.lastToast = toast;
      setTimeout(() => {
        this.removeToastById(toast.idToast);
      }, toast.duration);
    });
  }

  getToastTypeLabel(toast: Toast): string {
    if (toast.statusCode === 0) {
      return 'Error';
    }
    return toast.type;
  }

  removeToastById(id: number): void {
    const alertElement = document.getElementById(`toast-${id}`);
    if (alertElement) {
      alertElement.classList.add('toast-hide');
      setTimeout(() => {
        this.lastToast = null;
      }, 500);
    }
  }
}
