import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SsoService } from '../../services/sso.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auth-callback',
  templateUrl: './auth-callback.component.html',
  styleUrls: ['./auth-callback.component.scss'],
  standalone: true,
  imports: [CommonModule]
})
export class AuthCallbackComponent implements OnInit {

  constructor(private ssoService: SsoService, private router: Router) { }

  ngOnInit() {
    if (this.ssoService.isLoggedIn()) {
      this.router.navigate(['/portal']);
    } else {
      this.router.navigate(['/sso-login']);
    }
  }
}
