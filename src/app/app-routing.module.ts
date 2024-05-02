import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'login',
    loadChildren: () => import('./modules/auth/login/login.module').then(m => m.LoginModule),
  },
  {
    path: 'register',
    loadChildren: () => import('./modules/auth/register/register.module').then(m => m.RegisterModule),
  },
  {
    path: '',
    children: [
      { path: '', loadChildren: () => import('./modules/pages/home/home.module').then(m => m.HomeModule)  },
      { path: 'blog/:slug', loadChildren: () => import('./modules/pages/blog/blog.module').then(m => m.BlogModule) }
    ]
  },
  {
    path: 'settings',
    children: [
      { path: 'edit-profile', loadChildren: () => import('./modules/pages/panel/settings/edit-profile/edit-profile.module').then(m => m.EditProfileModule)  },
      { path: 'change-password', loadChildren: () => import('./modules/pages/panel/settings/change-password/change-password.module').then(m => m.ChangePasswordModule) }
    ]
  },
  {
    path: 'dashboard',
    children: [
      { path: 'editor', loadChildren: () => import('./modules/pages/panel/dashboard/editor/editor.module').then(m => m.EditorModule)  },
      { path: 'blogs', loadChildren: () => import('./modules/pages/panel/dashboard/list-blogs/list-blogs.module').then(m => m.ListBlogsModule) }
    ]
  },
  {
    path: 'user',
    children: [
      { path: ':username', loadChildren: () => import('./modules/pages/panel/user/user.module').then(m => m.UserModule)  }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
