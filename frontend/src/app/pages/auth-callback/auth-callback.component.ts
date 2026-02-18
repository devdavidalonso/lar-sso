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

  constructor(private readonly ssoService: SsoService, private readonly router: Router) { }

  ngOnInit() {
    // Wait a moment for the OAuth service to process the callback
    // The loadDiscoveryDocumentAndTryLogin in SsoService should handle the token exchange
    setTimeout(() => {
      if (this.ssoService.isLoggedIn()) {
        console.log('Auth callback: Login successful, redirecting to portal');
        this.router.navigate(['/portal']);
      } else {
        console.log('Auth callback: Login failed, redirecting to home');
        this.router.navigate(['/']);
      }
    }, 500);
  }
}
