import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  EstudianteItem,
  EstudianteService,
} from '../service/estudiante.service';

@Component({
  selector: 'app-estudiante',
  imports: [ReactiveFormsModule],
  templateUrl: './estudiante.html',
  styleUrl: './estudiante.css',
})
export class Estudiante implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly estudianteService = inject(EstudianteService);

  protected readonly estudiantes = signal<EstudianteItem[]>([]);
  protected readonly filtro = signal('');
  protected readonly mostrarFormulario = signal(false);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly mensajeExito = signal('');
  protected readonly mensajeError = signal('');

  protected readonly estudiantesFiltrados = computed(() => {
    const texto = this.filtro().trim().toLowerCase();
    if (!texto) return this.estudiantes();

    return this.estudiantes().filter(
      (e) =>
        e.nombre.toLowerCase().includes(texto) ||
        e.apellido.toLowerCase().includes(texto) ||
        e.correo.toLowerCase().includes(texto) ||
        e.carrera.toLowerCase().includes(texto),
    );
  });

  protected readonly formEstudiante = this.fb.nonNullable.group({
    nombre: [
      '',
      [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    ],
    apellido: [
      '',
      [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    ],
    correo: [
      '',
      [Validators.required, Validators.email, Validators.maxLength(120)],
    ],
    carrera: [
      '',
      [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    ],
    semestre: [
      1,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(12),
        Validators.pattern(/^\d+$/),
      ],
    ],
  });

  ngOnInit(): void {
    this.cargarEstudiantes();
  }

  protected cargarEstudiantes(): void {
    this.cargando.set(true);
    this.mensajeError.set('');

    this.estudianteService.getEstudiantes().subscribe({
      next: (data) => {
        this.estudiantes.set(data);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        this.mensajeError.set(
          this.obtenerMensajeError(err, 'No se pudieron cargar los estudiantes.'),
        );
      },
    });
  }

  protected abrirNuevo(): void {
    this.limpiarMensajes();
    this.editandoId.set(null);
    this.formEstudiante.reset({
      nombre: '',
      apellido: '',
      correo: '',
      carrera: '',
      semestre: 1,
    });
    this.mostrarFormulario.set(true);
  }

  protected editarEstudiante(item: EstudianteItem): void {
    this.limpiarMensajes();
    this.editandoId.set(item.id);
    this.formEstudiante.setValue({
      nombre: item.nombre,
      apellido: item.apellido,
      correo: item.correo,
      carrera: item.carrera,
      semestre: item.semestre,
    });
    this.mostrarFormulario.set(true);
  }

  protected cancelar(): void {
    this.mostrarFormulario.set(false);
    this.editandoId.set(null);
    this.formEstudiante.reset({
      nombre: '',
      apellido: '',
      correo: '',
      carrera: '',
      semestre: 1,
    });
  }

  protected guardarEstudiante(): void {
    this.limpiarMensajes();

    if (this.formEstudiante.invalid) {
      this.formEstudiante.markAllAsTouched();
      this.mensajeError.set('Revisa los campos marcados antes de guardar.');
      return;
    }

    const raw = this.formEstudiante.getRawValue();
    const payload = {
      nombre: raw.nombre.trim(),
      apellido: raw.apellido.trim(),
      correo: raw.correo.trim(),
      carrera: raw.carrera.trim(),
      semestre: Number(raw.semestre),
    };

    const idEdit = this.editandoId();
    this.guardando.set(true);

    const peticion =
      idEdit !== null
        ? this.estudianteService.updateEstudiante(idEdit, payload)
        : this.estudianteService.createEstudiante(payload);

    peticion.subscribe({
      next: (res) => {
        this.guardando.set(false);
        this.mensajeExito.set(res.message);
        this.cancelar();
        this.cargarEstudiantes();
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        this.mensajeError.set(
          this.obtenerMensajeError(err, 'No se pudo guardar el estudiante.'),
        );
      },
    });
  }

  protected eliminarEstudiante(item: EstudianteItem): void {
    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar a ${item.nombre} ${item.apellido}?`,
    );
    if (!confirmar) return;

    this.limpiarMensajes();

    this.estudianteService.deleteEstudiante(item.id).subscribe({
      next: (res) => {
        this.mensajeExito.set(res.message);
        if (this.editandoId() === item.id) {
          this.cancelar();
        }
        this.cargarEstudiantes();
      },
      error: (err: HttpErrorResponse) => {
        this.mensajeError.set(
          this.obtenerMensajeError(err, 'No se pudo eliminar el estudiante.'),
        );
      },
    });
  }

  protected limpiarMensajes(): void {
    this.mensajeExito.set('');
    this.mensajeError.set('');
  }

  private obtenerMensajeError(
    err: HttpErrorResponse,
    respaldo: string,
  ): string {
    if (err.status === 0) {
      return 'No se pudo conectar con el servidor. Verifica que el backend esté iniciado en el puerto 3000.';
    }
    return err.error?.message || respaldo;
  }
}
