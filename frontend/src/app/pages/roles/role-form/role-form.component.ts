import { RoleService } from './../../../services/role.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-role-form',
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
  templateUrl: './role-form.component.html',
  styleUrls: ['./role-form.component.scss']
})
export class RoleFormComponent implements OnInit {
  roleForm: FormGroup;
  isEditMode = false;
  roleId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private roleService: RoleService
  ) {
    this.roleForm = this.fb.group({
      name: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.roleId = +id;
        this.roleService.getRoles().subscribe(roles => {
          const role = roles.find(r => r.id === this.roleId);
          if (role) {
            this.roleForm.patchValue({ name: role.name });
          }
        });
      }
    });
  }

  onSubmit(): void {
    if (this.roleForm.invalid) {
      return;
    }

    if (this.isEditMode && this.roleId) {
      this.roleService.updateRole(this.roleId, this.roleForm.value).subscribe(() => {
        this.router.navigate(['/portal/roles']);
      });
    } else {
      this.roleService.createRole(this.roleForm.value).subscribe(() => {
        this.router.navigate(['/portal/roles']);
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/portal/roles']);
  }
}
