import { Component, OnInit } from '@angular/core';
import { ModalBlogService } from 'src/app/core/service/modal-blog.service';
import { BaseNotificationComponent } from '../base-notification/base-notification.component';

@Component({
  selector: 'app-modal-notification',
  templateUrl: '../base-notification/base-notification.component.html'
})
export class ModalNotificationComponent extends BaseNotificationComponent implements OnInit {
  constructor(private readonly modalBlogService: ModalBlogService) {
    super();
  }

  ngOnInit(): void {
    this.modalBlogService.dialogNotificationEvent.subscribe(
      (data: { message: { message: string; error: { message: string } }; type: 'success' | 'error' }) => {
        if (data.type === 'success') {
          this.mensaje = data.message.message;
          this.showDialog('success');
        } else if (data.type === 'error') {
          this.mensaje = data.message.error.message;
          this.showDialog('error');
        }
      }
    );
  }

  getPositionClasses(): string {
    return 'bottom-10 right-6';
  }
}
