import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface UserPermissionDetails {
  user_id: number;
  username: string;
  system_id: number;
  system_name: string;
  role_id: number;
  role_name: string;
}

@Injectable({
  providedIn: 'root'
})
export class AssignmentService {

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  getPermissions(): Observable<UserPermissionDetails[]> {
    return this.http.get<UserPermissionDetails[]>('/api/admin/permissions', { headers: this.getAuthHeaders() });
  }

  createPermission(permission: any): Observable<any> {
    return this.http.post('/api/admin/permissions', permission, { headers: this.getAuthHeaders() });
  }

  deletePermission(permission: any): Observable<any> {
    return this.http.delete('/api/admin/permissions', { headers: this.getAuthHeaders(), body: permission });
  }
}
