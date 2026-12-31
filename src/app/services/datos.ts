import { Injectable } from '@angular/core';
import { Cliente, Maquina, Trabajo } from '../models/taller.model';

@Injectable({ providedIn: 'root' })
export class DatosService {
  private readonly KEY_CLIENTES = 'armando_clientes';
  private readonly KEY_MAQUINAS = 'armando_maquinas';
  private readonly KEY_TRABAJOS = 'armando_trabajos';

  clientes: Cliente[] = [];
  maquinas: Maquina[] = [];
  trabajos: Trabajo[] = [];

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos() {
    this.clientes = JSON.parse(localStorage.getItem(this.KEY_CLIENTES) || '[]');
    this.maquinas = JSON.parse(localStorage.getItem(this.KEY_MAQUINAS) || '[]');
    this.trabajos = JSON.parse(localStorage.getItem(this.KEY_TRABAJOS) || '[]');
  }

  private guardarTodo() {
    localStorage.setItem(this.KEY_CLIENTES, JSON.stringify(this.clientes));
    localStorage.setItem(this.KEY_MAQUINAS, JSON.stringify(this.maquinas));
    localStorage.setItem(this.KEY_TRABAJOS, JSON.stringify(this.trabajos));
  }

  // ===== CLIENTES =====
  agregarCliente(nombre: string, telefono = ''): Cliente {
    const nuevo: Cliente = {
      id: 'c' + Date.now(),
      nombre: nombre.trim(),
      telefono: telefono.trim()
    };
    this.clientes.push(nuevo);
    this.guardarTodo();
    return nuevo;
  }

  editarCliente(id: string, nombre: string, telefono = '') {
    const c = this.clientes.find(item => item.id === id);
    if (!c || !nombre.trim()) return;
    c.nombre = nombre.trim();
    c.telefono = telefono.trim();
    // Actualiza el nombre en sus trabajos existentes
    this.trabajos.forEach(t => {
      if (t.clienteId === id) {
        t.clienteNombre = c.nombre;
      }
    });
    this.guardarTodo();
  }

  eliminarCliente(id: string) {
    this.clientes = this.clientes.filter(c => c.id !== id);
    this.trabajos = this.trabajos.filter(t => t.clienteId !== id);
    this.guardarTodo();
  }

  // ===== TRABAJOS =====
  agregarTrabajo(trabajo: {
    clienteId: string;
    clienteNombre: string;
    descripcion: string;
    maquinas: string[];
    valor: number;
    estado: 'pendiente' | 'pagado';
    fecha: string;
  }) {
    const nuevo: Trabajo = {
      id: 't' + Date.now(),
      clienteId: trabajo.clienteId,
      clienteNombre: trabajo.clienteNombre,
      descripcion: trabajo.descripcion,
      maquinas: trabajo.maquinas,
      valor: trabajo.valor,
      abonos: [],
      saldoPendiente: trabajo.estado === 'pagado' ? 0 : trabajo.valor,
      estado: trabajo.estado,
      fecha: trabajo.fecha
    };
    this.trabajos.unshift(nuevo);
    this.guardarTodo();
  }

  editarTrabajo(id: string, descripcion: string, valor: number) {
    const t = this.trabajos.find(item => item.id === id);
    if (!t || !descripcion.trim() || valor <= 0) return;

    const totalAbonado = t.abonos.reduce((sum, a) => sum + a.monto, 0);
    t.descripcion = descripcion.trim();
    t.valor = Number(valor);

    if (t.estado === 'pagado' && totalAbonado === 0) {
      t.saldoPendiente = 0;
    } else {
      t.saldoPendiente = Math.max(0, t.valor - totalAbonado);
      t.estado = t.saldoPendiente === 0 ? 'pagado' : 'pendiente';
    }
    this.guardarTodo();
  }

  eliminarTrabajo(id: string) {
    this.trabajos = this.trabajos.filter(t => t.id !== id);
    this.guardarTodo();
  }

  registrarAbono(trabajoId: string, monto: number) {
    const t = this.trabajos.find(item => item.id === trabajoId);
    if (!t || monto <= 0) return;
    t.abonos.push({ monto, fecha: new Date().toISOString() });
    t.saldoPendiente = Math.max(0, t.saldoPendiente - monto);
    if (t.saldoPendiente === 0) t.estado = 'pagado';
    this.guardarTodo();
  }

  marcarPagado(trabajoId: string) {
    const t = this.trabajos.find(item => item.id === trabajoId);
    if (!t) return;
    t.saldoPendiente = 0;
    t.estado = 'pagado';
    this.guardarTodo();
  }

  // ===== MÁQUINAS =====
  agregarMaquina(nombre: string) {
    const nueva: Maquina = {
      id: 'm' + Date.now(),
      nombre: nombre.trim(),
      activa: true,
      orden: this.maquinas.length + 1
    };
    this.maquinas.push(nueva);
    this.guardarTodo();
  }

  editarMaquina(id: string, nuevoNombre: string) {
    const m = this.maquinas.find(item => item.id === id);
    const limpio = nuevoNombre.trim();
    if (!m || !limpio) return;

    const nombreAnterior = m.nombre;
    m.nombre = limpio;

    // Actualiza el nombre en los trabajos que ya usaban esta máquina
    this.trabajos.forEach(t => {
      t.maquinas = t.maquinas.map(nom => (nom === nombreAnterior ? limpio : nom));
    });
    this.guardarTodo();
  }

  eliminarMaquina(id: string) {
    const m = this.maquinas.find(item => item.id === id);
    if (!m) return;
    this.maquinas = this.maquinas.filter(item => item.id !== id);
    // Reordena los números (#1, #2, #3...)
    this.maquinas.forEach((item, index) => (item.orden = index + 1));
    this.guardarTodo();
  }

  cambiarEstadoMaquina(id: string) {
    const m = this.maquinas.find(item => item.id === id);
    if (m) {
      m.activa = !m.activa;
      this.guardarTodo();
    }
  }
}