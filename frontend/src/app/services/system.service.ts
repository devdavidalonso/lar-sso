import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface System {
  id: number;
  name: string;
  redirect_url: string;
}

@Injectable({
  providedIn: 'root'
})
export class SystemService {

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  getSystems(): Observable<System[]> {
    return this.http.get<System[]>('/api/admin/systems', { headers: this.getAuthHeaders() });
  }

  createSystem(system: any): Observable<System> {
    return this.http.post<System>('/api/admin/systems', system, { headers: this.getAuthHeaders() });
  }

  updateSystem(id: number, system: any): Observable<any> {
    return this.http.put(`/api/admin/systems/${id}`, system, { headers: this.getAuthHeaders() });
  }

  deleteSystem(id: number): Observable<any> {
    return this.http.delete(`/api/admin/systems/${id}`, { headers: this.getAuthHeaders() });
  }
}
