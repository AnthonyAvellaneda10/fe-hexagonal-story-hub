import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FooterComponent } from './components/footer/footer.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { RouterModule } from '@angular/router';
import { HeaderUserComponent } from './components/header-user/header-user.component';
import { SidebarUserComponent } from './components/sidebar-user/sidebar-user.component';
import { AlertComponent } from './components/alert/alert.component';
import { ErrorPageComponent } from './components/error-page/error-page.component';
import { LoaderComponent } from './components/loader/loader.component';
import { ToastComponent } from './components/toast/toast.component';
import { ModalBlogComponent } from './components/modal-blog/modal-blog.component';
import { ModalNotificationComponent } from './components/modal-notification/modal-notification.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PostsComponent } from './components/posts/posts.component';
import { ModalCommentComponent } from './components/modal-comment/modal-comment.component';
import { CommentComponent } from './components/comment/comment.component';
import { ModalCommentNotificationComponent } from './components/modal-comment-notification/modal-comment-notification.component';
import { GenerarMilesPipe } from './pipes/generar-miles.pipe';
import { DayJsPipe } from './pipes/day-js.pipe';
import { CapitalizeFirstLetterPipe } from './pipes/capitalize-first-letter.pipe';
import { NewlinePipe } from './pipes/newline.pipe';
import { TruncateTextPipe } from './pipes/truncate-text.pipe';
import { AuthLayoutComponent } from './components/auth-layout/auth-layout.component';
import { FormFieldComponent } from './components/form-field/form-field.component';
import { PasswordFieldComponent } from './components/password-field/password-field.component';
import { LoadingButtonComponent } from './components/loading-button/loading-button.component';



@NgModule({
  declarations: [
    AlertComponent,
    ErrorPageComponent,
    FooterComponent,
    HeaderUserComponent,
    LoaderComponent,
    NavbarComponent,
    SidebarUserComponent,
    ToastComponent,
    ModalBlogComponent,
    ModalNotificationComponent,
    PostsComponent,
    ModalCommentComponent,
    CommentComponent,
    ModalCommentNotificationComponent,
    GenerarMilesPipe,
    DayJsPipe,
    CapitalizeFirstLetterPipe,
    NewlinePipe,
    TruncateTextPipe,
    AuthLayoutComponent,
    FormFieldComponent,
    PasswordFieldComponent,
    LoadingButtonComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule
  ],
  exports: [
    AlertComponent,
    ErrorPageComponent,
    FooterComponent,
    HeaderUserComponent,
    LoaderComponent,
    NavbarComponent,
    SidebarUserComponent,
    ToastComponent,
    ModalBlogComponent,
    ModalNotificationComponent,
    PostsComponent,
    GenerarMilesPipe,
    DayJsPipe,
    CapitalizeFirstLetterPipe,
    NewlinePipe,
    TruncateTextPipe,
    AuthLayoutComponent,
    FormFieldComponent,
    PasswordFieldComponent,
    LoadingButtonComponent,
  ]
})
export class SharedModule { }
