import { RoleService, Role } from './../../../services/role.service';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule
  ],
  templateUrl: './role-list.component.html',
  styleUrls: ['./role-list.component.scss']
})
export class RoleListComponent implements OnInit {
  displayedColumns: string[] = ['id', 'name', 'actions'];
  dataSource: Role[] = [];

  constructor(private router: Router, private roleService: RoleService) {}

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.roleService.getRoles().subscribe(roles => {
      this.dataSource = roles;
    });
  }

  editRole(role: Role): void {
    this.router.navigate(['/portal/roles/edit', role.id]);
  }

  deleteRole(role: Role): void {
    if (confirm(`Are you sure you want to delete ${role.name}?`)) {
      this.roleService.deleteRole(role.id).subscribe(() => {
        this.loadRoles();
      });
    }
  }

  addRole(): void {
    this.router.navigate(['/portal/roles/new']);
  }
}
