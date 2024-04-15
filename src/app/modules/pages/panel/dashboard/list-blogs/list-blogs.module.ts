import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ListBlogsRoutingModule } from './list-blogs-routing.module';
import { ListBlogsComponent } from './list-blogs.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    ListBlogsComponent
  ],
  imports: [
    CommonModule,
    ListBlogsRoutingModule,
    SharedModule
  ]
})
export class ListBlogsModule { }
