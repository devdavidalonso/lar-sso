import { SystemService, System } from './../../../services/system.service';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-system-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule
  ],
  templateUrl: './system-list.component.html',
  styleUrls: ['./system-list.component.scss']
})
export class SystemListComponent implements OnInit {
  displayedColumns: string[] = ['id', 'name', 'actions'];
  dataSource: System[] = [];

  constructor(private router: Router, private systemService: SystemService) {}

  ngOnInit(): void {
    this.loadSystems();
  }

  loadSystems(): void {
    this.systemService.getSystems().subscribe(systems => {
      this.dataSource = systems;
    });
  }

  editSystem(system: System): void {
    this.router.navigate(['/portal/systems/edit', system.id]);
  }

  deleteSystem(system: System): void {
    if (confirm(`Are you sure you want to delete ${system.name}?`)) {
      this.systemService.deleteSystem(system.id).subscribe(() => {
        this.loadSystems();
      });
    }
  }

  addSystem(): void {
    this.router.navigate(['/portal/systems/new']);
  }
}
