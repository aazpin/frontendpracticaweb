import { Routes } from '@angular/router';
import { Inicio } from './inicio/inicio';
import { Estudiante } from './estudiantes/estudiante';

export const routes: Routes = [
  { path: '', component: Inicio, pathMatch: 'full' },
  { path: 'estudiantes', component: Estudiante },
  { path: '**', redirectTo: '' },
];
