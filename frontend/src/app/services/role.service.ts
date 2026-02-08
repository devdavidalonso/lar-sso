import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Role {
  id: number;
  name: string;
}

@Injectable({
  providedIn: 'root'
})
export class RoleService {

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>('/api/admin/roles', { headers: this.getAuthHeaders() });
  }

  createRole(role: any): Observable<Role> {
    return this.http.post<Role>('/api/admin/roles', role, { headers: this.getAuthHeaders() });
  }

  updateRole(id: number, role: any): Observable<any> {
    return this.http.put(`/api/admin/roles/${id}`, role, { headers: this.getAuthHeaders() });
  }

  deleteRole(id: number): Observable<any> {
    return this.http.delete(`/api/admin/roles/${id}`, { headers: this.getAuthHeaders() });
  }
}
