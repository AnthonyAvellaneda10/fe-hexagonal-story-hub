import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FooterComponent } from './components/footer/footer.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { RouterModule } from '@angular/router';
import { SimilarBlogsComponent } from './components/similar-blogs/similar-blogs.component';
import { HeaderUserComponent } from './components/header-user/header-user.component';
import { SidebarUserComponent } from './components/sidebar-user/sidebar-user.component';
import { AlertComponent } from './components/alert/alert.component';



@NgModule({
  declarations: [
    AlertComponent,
    FooterComponent,
    HeaderUserComponent,
    NavbarComponent,
    SidebarUserComponent,
    SimilarBlogsComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
  ],
  exports: [
    AlertComponent,
    FooterComponent,
    HeaderUserComponent,
    NavbarComponent,
    SidebarUserComponent,
    SimilarBlogsComponent,
  ]
})
export class SharedModule { }
