import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { Toast } from '../models/toast.model';

@Injectable({
  providedIn: 'root'
})
export class AlertService {

  private readonly messageSubject: BehaviorSubject<string> = new BehaviorSubject<string>('');
  private readonly messageSubjectErrorPage: BehaviorSubject<string> = new BehaviorSubject<string>('');

  private readonly toastSubject = new Subject<Toast>();

  constructor() { }

  getMessage(): Observable<string> {
    return this.messageSubject.asObservable();
  }

  setMessage(message: string): void {
    this.messageSubject.next(message);
  }


  getMessageError(): Observable<string> {
    return this.messageSubjectErrorPage.asObservable();
  }

  setMessageError(message: string): void {
    this.messageSubjectErrorPage.next(message);
  }

  // Método para enviar un nuevo toast
  sendToast(toast: Toast) {
    this.toastSubject.next(toast);
  }

  // Método para suscribirse a los toasts
  getToasts() {
    return this.toastSubject.asObservable();
  }
}
