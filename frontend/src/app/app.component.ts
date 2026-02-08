import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SsoService } from './services/sso.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'lar-sso';

  constructor(private ssoService: SsoService) {
    this.ssoService.configure();
  }
}
