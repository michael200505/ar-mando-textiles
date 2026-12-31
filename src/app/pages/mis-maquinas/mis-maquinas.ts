import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatosService } from '../../services/datos';
import { Maquina } from '../../models/taller.model';

@Component({
  selector: 'app-mis-maquinas',
  imports: [CommonModule, FormsModule],
  templateUrl: './mis-maquinas.html',
  styleUrl: './mis-maquinas.css'
})
export class MisMaquinas {
  nuevaMaquina = '';
  mensaje = '';

  editandoId: string | null = null;
  nombreEditado = '';

  constructor(public datos: DatosService) {}

  get activasCount(): number {
    return this.datos.maquinas.filter(m => m.activa).length;
  }

  agregar() {
    const nombre = this.nuevaMaquina.trim();
    if (!nombre) return;

    this.datos.agregarMaquina(nombre);
    this.nuevaMaquina = '';
    this.mostrarAviso(`Máquina "${nombre}" agregada correctamente`);
  }

  iniciarEdicion(m: Maquina) {
    this.editandoId = m.id;
    this.nombreEditado = m.nombre;
  }

  cancelarEdicion() {
    this.editandoId = null;
    this.nombreEditado = '';
  }

  guardarEdicion(id: string) {
    if (!this.nombreEditado.trim()) return;
    this.datos.editarMaquina(id, this.nombreEditado);
    this.cancelarEdicion();
    this.mostrarAviso('Nombre de máquina actualizado');
  }

  eliminar(m: Maquina) {
    const confirmar = confirm(`¿Seguro que deseas eliminar la máquina "${m.nombre}"?`);
    if (!confirmar) return;
    this.datos.eliminarMaquina(m.id);
    this.mostrarAviso(`Máquina "${m.nombre}" eliminada`);
  }

  toggleEstado(id: string) {
    this.datos.cambiarEstadoMaquina(id);
  }

  private mostrarAviso(texto: string) {
    this.mensaje = texto;
    setTimeout(() => (this.mensaje = ''), 2500);
  }
}