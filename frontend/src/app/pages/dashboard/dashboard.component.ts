import { SystemService } from './../../services/system.service';
import { RoleService } from './../../services/role.service';
import { UserService } from './../../services/user.service';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { NgxChartsModule } from '@swimlane/ngx-charts';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, NgxChartsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  // Summary Cards Data
  userCount = 0;
  profileCount = 0;
  systemCount = 0;

  // Chart Data (mock data)
  loginsByPeriod = [
    { name: 'Monday', value: 30 },
    { name: 'Tuesday', value: 45 },
    { name: 'Wednesday', value: 60 },
    { name: 'Thursday', value: 50 },
    { name: 'Friday', value: 75 },
  ];

  usersByProfile = [
    { name: 'Admin', value: 15 },
    { name: 'User', value: 85 },
    { name: 'Auditor', value: 25 },
  ];

  newSystemsOverTime = [
    {
      name: 'Systems',
      series: [
        { name: 'Jan', value: 1 },
        { name: 'Feb', value: 2 },
        { name: 'Mar', value: 1 },
        { name: 'Apr', value: 3 },
        { name: 'May', value: 2 },
      ]
    }
  ];

  constructor(
    private userService: UserService,
    private roleService: RoleService,
    private systemService: SystemService
  ) {}

  ngOnInit(): void {
    this.userService.getUsers().subscribe(users => this.userCount = users.length);
    this.roleService.getRoles().subscribe(roles => this.profileCount = roles.length);
    this.systemService.getSystems().subscribe(systems => this.systemCount = systems.length);
  }
}