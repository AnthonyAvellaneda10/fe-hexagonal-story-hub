import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MenuStateService {

  private activeMenuItemSubject = new BehaviorSubject<string | null>(null);
  activeMenuItem$ = this.activeMenuItemSubject.asObservable();

  setActiveMenuItem(menuItemId: string | null) {
    this.activeMenuItemSubject.next(menuItemId);
  }
}
