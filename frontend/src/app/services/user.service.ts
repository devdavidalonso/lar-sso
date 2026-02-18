import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from "rxjs";
import { AuthService } from "./auth.service";

export interface User {
  id?: string; // Keycloak IDs are strings (UUIDs)
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  enabled?: boolean;
}

@Injectable({
  providedIn: "root",
})
export class UserService {
  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  private getAuthHeaders(): HttpHeaders {
    // SsoService might be dragging token logic, ensuring we get valid token
    // For now assuming authService has it.
    // In OAuth flow, we usually use angular-oauth2-oidc's HttpClient interceptor or get token from OAuthService
    const token = this.authService.getToken();
    return new HttpHeaders().set("Authorization", `Bearer ${token}`);
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>("/api/users", {
      headers: this.getAuthHeaders(),
    });
  }

  createUser(user: any): Observable<User> {
    return this.http.post<User>("/api/users", user, {
      headers: this.getAuthHeaders(),
    });
  }

  updateUser(id: string, user: any): Observable<any> {
    return this.http.put(`/api/admin/users/${id}`, user, {
      headers: this.getAuthHeaders(),
    });
  }

  deleteUser(id: string): Observable<any> {
    return this.http.delete(`/api/admin/users/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }
}
