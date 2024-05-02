import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FooterComponent } from './components/footer/footer.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { RouterModule } from '@angular/router';
import { SimilarBlogsComponent } from './components/similar-blogs/similar-blogs.component';
import { HeaderUserComponent } from './components/header-user/header-user.component';
import { SidebarUserComponent } from './components/sidebar-user/sidebar-user.component';
import { AlertComponent } from './components/alert/alert.component';
import { ErrorPageComponent } from './components/error-page/error-page.component';
import { LoaderComponent } from './components/loader/loader.component';
import { ToastComponent } from './components/toast/toast.component';



@NgModule({
  declarations: [
    AlertComponent,
    ErrorPageComponent,
    FooterComponent,
    HeaderUserComponent,
    LoaderComponent,
    NavbarComponent,
    SidebarUserComponent,
    SimilarBlogsComponent,
    ToastComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
  ],
  exports: [
    AlertComponent,
    ErrorPageComponent,
    FooterComponent,
    HeaderUserComponent,
    LoaderComponent,
    NavbarComponent,
    SidebarUserComponent,
    SimilarBlogsComponent,
    ToastComponent,
  ]
})
export class SharedModule { }
