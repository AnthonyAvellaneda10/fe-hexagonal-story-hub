import { Component, OnInit } from '@angular/core';
import { ModalCommentService } from 'src/app/core/service/modal-comment.service';
import { BaseNotificationComponent } from '../base-notification/base-notification.component';

@Component({
  selector: 'app-modal-comment-notification',
  templateUrl: '../base-notification/base-notification.component.html',
  styleUrls: ['./modal-comment-notification.component.css']
})
export class ModalCommentNotificationComponent extends BaseNotificationComponent implements OnInit {
  constructor(private readonly modalCommentService: ModalCommentService) {
    super();
  }

  ngOnInit(): void {
    this.modalCommentService.dialogNotificationEvent.subscribe(
      (data: { message: { message: string }; type: 'success' | 'error' }) => {
        this.mensaje = data.message.message;
        if (data.type === 'success') {
          this.showDialog('success');
        } else if (data.type === 'error') {
          this.showDialog('error');
        }
      }
    );
  }

  getPositionClasses(): string {
    return 'left-[28px] right-0 bottom-[34px] z-[1000]';
  }
}
