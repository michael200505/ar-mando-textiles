import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatosService } from '../../services/datos';

@Component({
  selector: 'app-nuevo-trabajo',
  imports: [CommonModule, FormsModule],
  templateUrl: './nuevo-trabajo.html',
  styleUrl: './nuevo-trabajo.css'
})
export class NuevoTrabajo {
  clienteId = '';
  descripcion = '';
  valor: number | null = null;
  estado: 'pendiente' | 'pagado' = 'pendiente';
  maquinasSeleccionadas: string[] = [];

  // Para agregar un cliente rápido
  mostrarNuevoCliente = false;
  nuevoClienteNombre = '';
  nuevoClienteTelefono = '';

  // Aviso de guardado
  mensajeExito = '';

  constructor(public datos: DatosService) {}

  get maquinasActivas() {
    return this.datos.maquinas.filter(m => m.activa);
  }

  get trabajosHoy() {
    const hoy = new Date().toDateString();
    return this.datos.trabajos.filter(t => new Date(t.fecha).toDateString() === hoy);
  }

  get pendienteHoy() {
    return this.trabajosHoy.reduce((sum, t) => sum + t.saldoPendiente, 0);
  }

  get ultimoTrabajo() {
    return this.datos.trabajos[0] || null;
  }

  toggleMaquina(nombre: string) {
    const i = this.maquinasSeleccionadas.indexOf(nombre);
    if (i >= 0) {
      this.maquinasSeleccionadas.splice(i, 1);
    } else {
      this.maquinasSeleccionadas.push(nombre);
    }
  }

  guardarClienteRapido() {
    if (!this.nuevoClienteNombre.trim()) return;
    const creado = this.datos.agregarCliente(this.nuevoClienteNombre, this.nuevoClienteTelefono);
    this.clienteId = creado.id;
    this.nuevoClienteNombre = '';
    this.nuevoClienteTelefono = '';
    this.mostrarNuevoCliente = false;
  }

  guardarTrabajo() {
    if (!this.clienteId || !this.descripcion.trim() || !this.valor || this.valor <= 0) {
      alert('Por favor completa el cliente, la descripción y un valor mayor a $0.');
      return;
    }

    const cliente = this.datos.clientes.find(c => c.id === this.clienteId);
    if (!cliente) return;

    this.datos.agregarTrabajo({
      clienteId: cliente.id,
      clienteNombre: cliente.nombre,
      descripcion: this.descripcion.trim(),
      maquinas: [...this.maquinasSeleccionadas],
      valor: Number(this.valor),
      estado: this.estado,
      fecha: new Date().toISOString()
    });

    // Limpiar formulario
    this.descripcion = '';
    this.valor = null;
    this.estado = 'pendiente';
    this.maquinasSeleccionadas = [];

    this.mensajeExito = 'Trabajo guardado con éxito';
    setTimeout(() => (this.mensajeExito = ''), 3000);
  }
}