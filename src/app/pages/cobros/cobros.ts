import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatosService } from '../../services/datos';
import { Cliente, Trabajo } from '../../models/taller.model';

@Component({
  selector: 'app-cobros',
  imports: [CommonModule, FormsModule],
  templateUrl: './cobros.html',
  styleUrl: './cobros.css'
})
export class Cobros {
  filtro = '';
  soloPendientes = true;
  abonoMontos: { [trabajoId: string]: number | null } = {};

  // Edición de cliente
  editClienteId: string | null = null;
  editClienteNombre = '';
  editClienteTel = '';

  // Edición de trabajo
  editTrabajoId: string | null = null;
  editTrabajoDesc = '';
  editTrabajoValor: number | null = null;

  constructor(public datos: DatosService) {}

  get clientesFiltrados(): Cliente[] {
    const q = this.filtro.toLowerCase().trim();
    return this.datos.clientes.filter(c => {
      const coincideNombre = c.nombre.toLowerCase().includes(q);
      if (!coincideNombre) return false;
      if (this.soloPendientes) {
        return this.saldoPorCliente(c.id) > 0;
      }
      return true;
    });
  }

  trabajosPorCliente(clienteId: string): Trabajo[] {
    return this.datos.trabajos.filter(t => {
      if (t.clienteId !== clienteId) return false;
      return this.soloPendientes ? t.estado === 'pendiente' : true;
    });
  }

  saldoPorCliente(clienteId: string): number {
    return this.datos.trabajos
      .filter(t => t.clienteId === clienteId)
      .reduce((sum, t) => sum + t.saldoPendiente, 0);
  }

  get totalPorCobrar(): number {
    return this.datos.trabajos.reduce((sum, t) => sum + t.saldoPendiente, 0);
  }

  // ===== Abonos y pagos =====
  abonar(trabajoId: string) {
    const monto = Number(this.abonoMontos[trabajoId] || 0);
    if (monto <= 0) return;
    this.datos.registrarAbono(trabajoId, monto);
    this.abonoMontos[trabajoId] = null;
  }

  pagarTodo(trabajoId: string) {
    this.datos.marcarPagado(trabajoId);
  }

  // ===== Editar / Eliminar Cliente =====
  iniciarEdicionCliente(c: Cliente) {
    this.editClienteId = c.id;
    this.editClienteNombre = c.nombre;
    this.editClienteTel = c.telefono || '';
  }

  guardarEdicionCliente(id: string) {
    if (!this.editClienteNombre.trim()) return;
    this.datos.editarCliente(id, this.editClienteNombre, this.editClienteTel);
    this.editClienteId = null;
  }

  eliminarCliente(c: Cliente) {
    const ok = confirm(
      `¿Eliminar al cliente "${c.nombre}" y todos sus trabajos registrados? Esta acción no se puede deshacer.`
    );
    if (!ok) return;
    this.datos.eliminarCliente(c.id);
  }

  // ===== Editar / Eliminar Trabajo =====
  iniciarEdicionTrabajo(t: Trabajo) {
    this.editTrabajoId = t.id;
    this.editTrabajoDesc = t.descripcion;
    this.editTrabajoValor = t.valor;
  }

  guardarEdicionTrabajo(id: string) {
    const val = Number(this.editTrabajoValor || 0);
    if (!this.editTrabajoDesc.trim() || val <= 0) return;
    this.datos.editarTrabajo(id, this.editTrabajoDesc, val);
    this.editTrabajoId = null;
  }

  eliminarTrabajo(t: Trabajo) {
    const ok = confirm(`¿Eliminar el trabajo "${t.descripcion}"?`);
    if (!ok) return;
    this.datos.eliminarTrabajo(t.id);
  }

  // ===== WhatsApp =====
  enviarWhatsApp(cliente: Cliente) {
    const pendientes = this.datos.trabajos.filter(
      t => t.clienteId === cliente.id && t.estado === 'pendiente'
    );
    if (!pendientes.length) return;

    const total = pendientes.reduce((s, t) => s + t.saldoPendiente, 0);
    const detalle = pendientes
      .map(t => `• ${t.descripcion}: $${t.saldoPendiente.toFixed(2)}`)
      .join('\n');

    const mensaje = `Hola ${cliente.nombre}, le saluda AR-MANDO Servicios Textiles. Le enviamos el resumen de sus trabajos pendientes:\n\n${detalle}\n\n*Total pendiente: $${total.toFixed(2)}*\n\n¡Muchas gracias por su preferencia!`;

    const tel = (cliente.telefono || '').replace(/\D/g, '');
    const numero = tel.startsWith('0') ? '593' + tel.slice(1) : tel;
    const url = numero
      ? `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`
      : `https://wa.me/?text=${encodeURIComponent(mensaje)}`;

    window.open(url, '_blank');
  }
}