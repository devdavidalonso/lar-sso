import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface User {
  id: number;
  username: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>('/api/admin/users', { headers: this.getAuthHeaders() });
  }

  createUser(user: any): Observable<User> {
    return this.http.post<User>('/api/admin/users', user, { headers: this.getAuthHeaders() });
  }

  updateUser(id: number, user: any): Observable<any> {
    return this.http.put(`/api/admin/users/${id}`, user, { headers: this.getAuthHeaders() });
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`/api/admin/users/${id}`, { headers: this.getAuthHeaders() });
  }
}
