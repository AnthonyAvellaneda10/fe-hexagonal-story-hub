import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListBlogsComponent } from './list-blogs.component';

const routes: Routes = [
  {
    path: '',
    component: ListBlogsComponent,
    title: 'Administra tus blogs | Story Hub'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ListBlogsRoutingModule { }
