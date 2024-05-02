import { Component } from '@angular/core';
import { SafeHtml, DomSanitizer } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { Toast } from 'src/app/core/models/toast.model';
import { AlertService } from 'src/app/core/service/alert.service';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css']
})
export class ToastComponent {

  lastToast: Toast | null = null;

  constructor(
    private alertService: AlertService,
    private sanitizer: DomSanitizer
  ) { }



  ngOnInit(): void {
    this.alertService.getToasts().subscribe((toast: Toast) => {
      this.lastToast = toast;
      setTimeout(() => {
        this.removeToastById(toast.id_toast);
      }, toast.duration);
    });
  }

  generateAlert(toast: any): SafeHtml {
    let sanitizedHtml = '';
    if (toast.type === 'success') {
      sanitizedHtml = `
      <div class="mt-5 mx-4 px-4 rounded-md bg-green-50 md:max-w-2xl md:mx-auto">
        <div class="flex justify-between py-3">
            <div class="flex">
                <div class="text-green-500 text-2xl">
                  <i class="uil uil-check-circle"></i>
                </div>
                <div class="self-center ml-3">
                    <span class="text-green-600 font-semibold capitalize">
                    ${toast.type}
                    </span>
                    <p class="text-green-600 mt-1">
                    ${toast.message}
                    </p>
                </div>
            </div>
        </div>
      </div>
      `;
    } else {
      sanitizedHtml = `
      <div class="mt-5 mx-4 px-4 rounded-md bg-red-50 md:max-w-2xl md:mx-auto">
        <div class="flex justify-between py-3">
            <div class="flex">
                <div class="text-red-500 text-2xl">
                  <i class="uil uil-times-circle"></i>
                </div>
                <div class="self-center ml-3">
                    <span class="text-red-600 font-semibold capitalize">
                      ${ toast.status === 0 ? 'Error' : toast.type}
                    </span>
                    <p class="text-red-600 mt-1">
                      ${ toast.statusText === "Unknown Error" ? "¡Ups, algo salió mal! Inténtalo más tarde" : toast.message}
                    </p>
                </div>
            </div>
        </div>
      </div>
      `;
    }
    return this.sanitizer.bypassSecurityTrustHtml(sanitizedHtml);
  }

  removeToastById(id: number): void {
    const alertElement = document.getElementById(`toast-${id}`);
    if (alertElement) {
      alertElement.classList.add('toast-hide');
      setTimeout(() => {
        this.lastToast = null;
      }, 500); // Espera 500ms para asegurar que se complete la animación
    }
  }

}
