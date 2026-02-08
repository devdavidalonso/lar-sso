import { Component } from '@angular/core';
import { SsoService } from '../../services/sso.service';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-sso-login',
  templateUrl: './sso-login.component.html',
  styleUrls: ['./sso-login.component.scss'],
  standalone: true,
  imports: [CommonModule, MatButtonModule]
})
export class SsoLoginComponent {

  constructor(private ssoService: SsoService) { }

  login() {
    this.ssoService.login();
  }
}
