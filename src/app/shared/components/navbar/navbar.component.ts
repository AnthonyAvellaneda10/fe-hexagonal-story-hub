import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/service/auth.service';
import { UserProfileService } from 'src/app/core/service/user-profile.service';
import { BaseDropdownComponent } from '../base-dropdown/base-dropdown.component';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent extends BaseDropdownComponent implements OnInit {
  user!: string;
  isCollapsed: boolean = true;
  collapseHeight!: string;
  userDetails!: any;
  profilePicture!: string;

  constructor(authService: AuthService, router: Router, userProfileService: UserProfileService) {
    super(authService, router, userProfileService);
  }

  ngOnInit(): void {
    this.initializeProfileImageState();
  }

  get userProfile() {
    return this.userProfileService.profileInfoSignal;
  }

  toggleCollapse(): void {
    this.isCollapsed = !this.isCollapsed;
    this.collapseHeight = 'auto';
  }
}
