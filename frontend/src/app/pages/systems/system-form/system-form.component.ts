import { SystemService } from './../../../services/system.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-system-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './system-form.component.html',
  styleUrls: ['./system-form.component.scss']
})
export class SystemFormComponent implements OnInit {
  systemForm: FormGroup;
  isEditMode = false;
  systemId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private systemService: SystemService
  ) {
    this.systemForm = this.fb.group({
      name: ['', [Validators.required]],
      redirect_url: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.systemId = +id;
        this.systemService.getSystems().subscribe(systems => {
          const system = systems.find(s => s.id === this.systemId);
          if (system) {
            this.systemForm.patchValue({ name: system.name, redirect_url: system.redirect_url });
          }
        });
      }
    });
  }

  onSubmit(): void {
    if (this.systemForm.invalid) {
      return;
    }

    if (this.isEditMode && this.systemId) {
      this.systemService.updateSystem(this.systemId, this.systemForm.value).subscribe(() => {
        this.router.navigate(['/portal/systems']);
      });
    } else {
      this.systemService.createSystem(this.systemForm.value).subscribe(() => {
        this.router.navigate(['/portal/systems']);
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/portal/systems']);
  }
}
