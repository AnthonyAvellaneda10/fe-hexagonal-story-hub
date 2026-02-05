import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HttpClientModule } from '@angular/common/http';

// Firebase
import { provideStorage,getStorage } from '@angular/fire/storage';
import { initializeApp,provideFirebaseApp } from '@angular/fire/app';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHotToastConfig } from '@ngneat/hot-toast';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBdHdliDUlaZABAYnjUrGwJG2itbxyjZm8",
  authDomain: "file-upload-angular-16.firebaseapp.com",
  projectId: "file-upload-angular-16",
  storageBucket: "file-upload-angular-16.appspot.com",
  messagingSenderId: "1097060644830",
  appId: "1:1097060644830:web:76e59382d75f41e92f4f4f"
};

@NgModule({
  declarations: [
    AppComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideStorage(() => getStorage()) 
  ],
  exports: [],
  providers: [provideHotToastConfig()],
  bootstrap: [AppComponent]
})
export class AppModule { }
