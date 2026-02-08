import { AssignmentService, UserPermissionDetails } from './../../services/assignment.service';
import { SystemService, System } from './../../services/system.service';
import { RoleService, Role } from './../../services/role.service';
import { UserService, User } from './../../services/user.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatListModule, MatSelectionListChange } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Observable, of } from 'rxjs';
import { startWith, map, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-assignments',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatListModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatAutocompleteModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './assignments.component.html',
  styleUrls: ['./assignments.component.scss']
})
export class AssignmentsComponent implements OnInit {
  assignmentForm: FormGroup;
  users: User[] = [];
  roles: Role[] = [];
  systems: System[] = [];
  userPermissions: UserPermissionDetails[] = [];

  filteredUsers!: Observable<User[]>;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private userService: UserService,
    private roleService: RoleService,
    private systemService: SystemService,
    private assignmentService: AssignmentService
  ) {
    this.assignmentForm = this.fb.group({
      user: ['', Validators.required],
      roles: [[]],
      systems: [[]]
    });
  }

  ngOnInit(): void {
    this.userService.getUsers().subscribe(users => this.users = users);
    this.roleService.getRoles().subscribe(roles => this.roles = roles);
    this.systemService.getSystems().subscribe(systems => this.systems = systems);

    this.filteredUsers = this.assignmentForm.get('user')!.valueChanges.pipe(
      startWith(''),
      map(value => typeof value === 'string' ? value : value.username),
      map(username => username ? this._filterUsers(username) : this.users.slice())
    );

    this.assignmentForm.get('user')!.valueChanges.pipe(
      switchMap(user => this.assignmentService.getPermissions().pipe(
        map(permissions => permissions.filter(p => p.user_id === user.id))
      ))
    ).subscribe(permissions => {
      this.userPermissions = permissions;
      const roleIds = permissions.map(p => p.role_id);
      const systemIds = permissions.map(p => p.system_id);
      this.assignmentForm.get('roles')!.setValue(roleIds);
      this.assignmentForm.get('systems')!.setValue(systemIds);
    });
  }

  displayUser(user: User): string {
    return user && user.username ? user.username : '';
  }

  private _filterUsers(value: string): User[] {
    const filterValue = value.toLowerCase();
    return this.users.filter(user => user.username.toLowerCase().includes(filterValue));
  }

  onSubmit(): void {
    if (this.assignmentForm.invalid) {
      return;
    }

    this.loading = true;
    const selectedUser = this.assignmentForm.get('user')!.value;
    const selectedRoleIds = this.assignmentForm.get('roles')!.value;
    const selectedSystemIds = this.assignmentForm.get('systems')!.value;

    const initialRoleIds = this.userPermissions.map(p => p.role_id);
    const initialSystemIds = this.userPermissions.map(p => p.system_id);

    const rolesToAdd = selectedRoleIds.filter((id: number) => !initialRoleIds.includes(id));
    const rolesToRemove = initialRoleIds.filter((id: number) => !selectedRoleIds.includes(id));
    const systemsToAdd = selectedSystemIds.filter((id: number) => !initialSystemIds.includes(id));
    const systemsToRemove = initialSystemIds.filter((id: number) => !selectedSystemIds.includes(id));

    const requests: Observable<any>[] = [];

    rolesToAdd.forEach((roleId: number) => {
      systemsToAdd.forEach((systemId: number) => {
        requests.push(this.assignmentService.createPermission({ user_id: selectedUser.id, role_id: roleId, system_id: systemId }));
      });
    });

    rolesToRemove.forEach((roleId: number) => {
      systemsToRemove.forEach((systemId: number) => {
        requests.push(this.assignmentService.deletePermission({ user_id: selectedUser.id, role_id: roleId, system_id: systemId }));
      });
    });

    of(...requests).subscribe({
      complete: () => {
        this.loading = false;
        this.snackBar.open('Assignments saved successfully!', 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.loading = false;
        this.snackBar.open('Error saving assignments', 'Close', { duration: 3000 });
      }
    });
  }
}
