import { authGuard } from './guards/auth.guard';
import { AssignmentsComponent } from './pages/assignments/assignments.component';
import { SystemFormComponent } from './pages/systems/system-form/system-form.component';
import { SystemListComponent } from './pages/systems/system-list/system-list.component';
import { RoleFormComponent } from './pages/roles/role-form/role-form.component';
import { RoleListComponent } from './pages/roles/role-list/role-list.component';
import { UserFormComponent } from './pages/users/user-form/user-form.component';
import { UserListComponent } from './pages/users/user-list/user-list.component';
import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { SsoLoginComponent } from './pages/sso-login/sso-login.component';
import { AuthCallbackComponent } from './pages/auth-callback/auth-callback.component';

export const routes: Routes = [
    { path: 'login', redirectTo: 'sso-login', pathMatch: 'full' },
    { path: 'sso-login', component: SsoLoginComponent },
    { path: 'auth-callback', component: AuthCallbackComponent },
    { path: 'forgot-password', component: ForgotPasswordComponent },
    {
        path: 'portal',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: [
            { path: 'dashboard', component: DashboardComponent },
            { path: 'users', component: UserListComponent },
            { path: 'users/new', component: UserFormComponent },
            { path: 'users/edit/:id', component: UserFormComponent },
            { path: 'roles', component: RoleListComponent },
            { path: 'roles/new', component: RoleFormComponent },
            { path: 'roles/edit/:id', component: RoleFormComponent },
            { path: 'systems', component: SystemListComponent },
            { path: 'systems/new', component: SystemFormComponent },
            { path: 'systems/edit/:id', component: SystemFormComponent },
            { path: 'assignments', component: AssignmentsComponent },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    { path: '', redirectTo: 'sso-login', pathMatch: 'full' }
];