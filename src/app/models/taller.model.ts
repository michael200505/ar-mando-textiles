export interface Cliente {
  id: string;
  nombre: string;
  telefono?: string;
}

export interface Maquina {
  id: string;
  nombre: string;
  activa: boolean;
  orden: number;
}

export interface Abono {
  monto: number;
  fecha: string;
}

export interface Trabajo {
  id: string;
  clienteId: string;
  clienteNombre: string;
  descripcion: string;
  maquinas: string[];
  valor: number;
  abonos: Abono[];
  saldoPendiente: number;
  estado: 'pendiente' | 'pagado';
  fecha: string;
}