import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { provideHotToastConfig } from '@ngneat/hot-toast';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { AuthService } from './core/service/auth.service';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';

// Inicia la sesión antes de que cargue la aplicación
function initializeApp(authService: AuthService) {
  return () => authService.rehydrateSession().pipe(
    catchError(() => of(null)) // Ignoramos el error si no hay sesión para que la app cargue
  );
}

// Firebase
import { provideStorage, getStorage } from '@angular/fire/storage';
import { initializeApp as initializeFirebase, provideFirebaseApp } from '@angular/fire/app';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBdHdliDUlaZABAYnjUrGwJG2itbxyjZm8",
  authDomain: "file-upload-angular-16.firebaseapp.com",
  projectId: "file-upload-angular-16",
  storageBucket: "file-upload-angular-16.appspot.com",
  messagingSenderId: "1097060644830",
  appId: "1:1097060644830:web:76e59382d75f41e92f4f4f"
};

import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

@NgModule({
  declarations: [
    AppComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    provideFirebaseApp(() => initializeFirebase(firebaseConfig)),
    provideStorage(() => getStorage())
  ],
  exports: [],
  providers: [
    provideHotToastConfig(),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp,
      deps: [AuthService],
      multi: true
    },
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
