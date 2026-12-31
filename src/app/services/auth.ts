import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly KEY_SESSION = 'armando_sesion_activa';
  private readonly USER_ADMIN = 'admin';
  private readonly PASS_ADMIN = 'armando2026';

  constructor(private router: Router) {}

  estaAutenticado(): boolean {
    return localStorage.getItem(this.KEY_SESSION) === 'true';
  }

  login(usuario: string, clave: string): boolean {
    if (usuario.trim() === this.USER_ADMIN && clave === this.PASS_ADMIN) {
      localStorage.setItem(this.KEY_SESSION, 'true');
      return true;
    }
    return false;
  }

  logout() {
    localStorage.removeItem(this.KEY_SESSION);
    this.router.navigate(['/login']);
  }
}