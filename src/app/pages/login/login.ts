import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  usuario = '';
  clave = '';
  error = '';

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.estaAutenticado()) {
      this.router.navigate(['/nuevo-trabajo']);
    }
  }

  ingresar() {
    this.error = '';
    if (!this.usuario.trim() || !this.clave) {
      this.error = 'Ingresa tu usuario y contraseña.';
      return;
    }

    const ok = this.auth.login(this.usuario, this.clave);
    if (ok) {
      this.router.navigate(['/nuevo-trabajo']);
    } else {
      this.error = 'Usuario o contraseña incorrectos.';
    }
  }
}