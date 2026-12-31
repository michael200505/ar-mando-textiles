import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { NuevoTrabajo } from './pages/nuevo-trabajo/nuevo-trabajo';
import { Cobros } from './pages/cobros/cobros';
import { ReporteMaquinas } from './pages/reporte-maquinas/reporte-maquinas';
import { MisMaquinas } from './pages/mis-maquinas/mis-maquinas';
import { Login } from './pages/login/login';
import { AuthService } from './services/auth';

const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.estaAutenticado()) return true;
  return router.createUrlTree(['/login']);
};

export const routes: Routes = [
  { path: '', redirectTo: 'nuevo-trabajo', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'nuevo-trabajo', component: NuevoTrabajo, canActivate: [authGuard] },
  { path: 'cobros', component: Cobros, canActivate: [authGuard] },
  { path: 'reporte-maquinas', component: ReporteMaquinas, canActivate: [authGuard] },
  { path: 'mis-maquinas', component: MisMaquinas, canActivate: [authGuard] },
  { path: '**', redirectTo: 'nuevo-trabajo' }
];