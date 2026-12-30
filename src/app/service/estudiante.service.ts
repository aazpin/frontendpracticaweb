import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface EstudianteItem {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  carrera: string;
  semestre: number;
  creado_en?: string;
}

export interface EstudiantePayload {
  nombre: string;
  apellido: string;
  correo: string;
  carrera: string;
  semestre: number;
}

export interface EstudianteResponse {
  message: string;
  data: EstudianteItem;
}

export interface MensajeResponse {
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class EstudianteService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://127.0.0.1:3000/api/estudiantes';

  getEstudiantes(): Observable<EstudianteItem[]> {
    return this.http.get<EstudianteItem[]>(this.apiUrl);
  }

  createEstudiante(payload: EstudiantePayload): Observable<EstudianteResponse> {
    return this.http.post<EstudianteResponse>(this.apiUrl, payload);
  }

  updateEstudiante(
    id: number,
    payload: EstudiantePayload,
  ): Observable<EstudianteResponse> {
    return this.http.put<EstudianteResponse>(`${this.apiUrl}/${id}`, payload);
  }

  deleteEstudiante(id: number): Observable<MensajeResponse> {
    return this.http.delete<MensajeResponse>(`${this.apiUrl}/${id}`);
  }
}
