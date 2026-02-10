import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class BodyClassService {
  private classes: string[] = [];

  constructor(private readonly router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.clearClasses();
      }
    });
  }

  addClass(className: string): void {
    if (!this.classes.includes(className)) {
      this.classes.push(className);
    }
    this.updateBodyClasses();
  }

  removeClass(className: string): void {
    this.classes = this.classes.filter((c) => c !== className);
    this.updateBodyClasses();
  }

  private clearClasses(): void {
    this.classes = [];
    this.updateBodyClasses();
  }

  private updateBodyClasses(): void {
    document.body.className = this.classes.join(' ');
  }
}
