import { Component, OnInit } from '@angular/core';
import { SsoService } from '../../services/sso.service';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-sso-login',
  templateUrl: './sso-login.component.html',
  styleUrls: ['./sso-login.component.scss'],
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatCardModule, MatProgressSpinnerModule]
})
export class SsoLoginComponent implements OnInit {
  isLoading = true;

  constructor(private readonly ssoService: SsoService) { }

  ngOnInit(): void {
    // Attempt auto-login
    this.login();
  }

  login() {
    this.isLoading = true;
    this.ssoService.login();
  }
}
