import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ModalBlogService {

  constructor() { }

  dialogEvent = new Subject<any>();
  dialogNotificationEvent = new Subject<any>();

  openDialog(blog: any, type: string) {
    this.dialogEvent.next({ blog, type });
  }

  openDialogNotification(message: any, type: string) {
    this.dialogNotificationEvent.next({ message, type });
  }
}
