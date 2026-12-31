import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatosService } from '../../services/datos';

interface ResumenMaquina {
  nombre: string;
  activa: boolean;
  trabajosCount: number;
  totalGenerado: number;
  porcentajeUso: number;
}

@Component({
  selector: 'app-reporte-maquinas',
  imports: [CommonModule, FormsModule],
  templateUrl: './reporte-maquinas.html',
  styleUrl: './reporte-maquinas.css'
})
export class ReporteMaquinas {
  periodo: 'todo' | 'hoy' | 'semana' | 'mes' = 'todo';

  constructor(public datos: DatosService) {}

  get trabajosFiltrados() {
    const ahora = new Date();
    return this.datos.trabajos.filter(t => {
      if (this.periodo === 'todo') return true;
      const fecha = new Date(t.fecha);

      if (this.periodo === 'hoy') {
        return fecha.toDateString() === ahora.toDateString();
      }

      if (this.periodo === 'semana') {
        const hace7Dias = new Date();
        hace7Dias.setDate(ahora.getDate() - 7);
        return fecha >= hace7Dias;
      }

      if (this.periodo === 'mes') {
        return (
          fecha.getMonth() === ahora.getMonth() &&
          fecha.getFullYear() === ahora.getFullYear()
        );
      }

      return true;
    });
  }

  get resumenPorMaquina(): ResumenMaquina[] {
    const trabajos = this.trabajosFiltrados;
    const totalTrabajos = trabajos.length || 1;

    return this.datos.maquinas
      .map(m => {
        const usos = trabajos.filter(t => t.maquinas.includes(m.nombre));
        const totalGenerado = usos.reduce((sum, t) => sum + t.valor, 0);

        return {
          nombre: m.nombre,
          activa: m.activa,
          trabajosCount: usos.length,
          totalGenerado,
          porcentajeUso: Math.round((usos.length / totalTrabajos) * 100)
        };
      })
      .sort((a, b) => b.trabajosCount - a.trabajosCount);
  }

  get totalTrabajosPeriodo(): number {
    return this.trabajosFiltrados.length;
  }

  get totalFacturadoPeriodo(): number {
    return this.trabajosFiltrados.reduce((sum, t) => sum + t.valor, 0);
  }

  get totalCobradoPeriodo(): number {
    return this.trabajosFiltrados.reduce(
      (sum, t) => sum + (t.valor - t.saldoPendiente),
      0
    );
  }
}