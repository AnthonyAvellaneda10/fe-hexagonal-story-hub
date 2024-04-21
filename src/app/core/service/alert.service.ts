import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AlertService {

  private messageSubject: BehaviorSubject<string> = new BehaviorSubject<string>('');
  private messageSubjectErrorPage: BehaviorSubject<string> = new BehaviorSubject<string>('');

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
}
