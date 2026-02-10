import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/service/auth.service';
import { UserProfileService } from 'src/app/core/service/user-profile.service';
import { BaseDropdownComponent } from '../base-dropdown/base-dropdown.component';

@Component({
  selector: 'app-header-user',
  templateUrl: './header-user.component.html',
  styleUrls: ['./header-user.component.css']
})
export class HeaderUserComponent extends BaseDropdownComponent implements OnInit {
  profileImageUrl: string = '';
  currentUser = this.authService.currentUser;

  constructor(
    authService: AuthService,
    router: Router,
    userProfileService: UserProfileService
  ) {
    super(authService, router, userProfileService);
  }

  ngOnInit(): void {
    this.initializeProfileImageState();

    // Listen to profile updates when in edit-profile page
    const currentUrl = this.router.url;
    if (currentUrl.includes('/settings/edit-profile')) {
      this.userProfileService.currentProfileInfo.subscribe(info => {
        this.profileImageUrl = info.imageUrl;
      });
    }
  }
}

