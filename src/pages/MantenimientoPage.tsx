import { useState, useEffect } from 'react';
import { usePermissions } from '../hooks/useAuth';
import './PaginasModulos.css';

interface Ticket {
  id: number;
  titulo: string;
  descripcion: string;
  prioridad: string;
  estado: string;
  fechaCreacion: string;
  asignadoA?: string;
}

export default function MantenimientoPage() {
  const permisos = usePermissions();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Simular carga de tickets
    setTimeout(() => {
      setTickets([
        { 
          id: 1, 
          titulo: 'Fuga de agua en tubería', 
          descripcion: 'Hay una fuga en el apartamento 301',
          prioridad: 'ALTA', 
          estado: 'PENDIENTE', 
          fechaCreacion: '2025-10-01'
        },
        { 
          id: 2, 
          titulo: 'Luz quemada en pasillo', 
          descripcion: 'Bombilla del segundo piso no funciona',
          prioridad: 'MEDIA', 
          estado: 'EN_PROGRESO', 
          fechaCreacion: '2025-09-30',
          asignadoA: 'Carlos Electricista'
        },
        { 
          id: 3, 
          titulo: 'Ascensor con ruido', 
          descripcion: 'El ascensor principal hace ruidos extraños',
          prioridad: 'URGENTE', 
          estado: 'COMPLETADA', 
          fechaCreacion: '2025-09-28'
        }
      ]);
      setCargando(false);
    }, 1000);
  }, []);

  if (!permisos.canAccessMaintenance) {
    return (
      <div className="sin-permisos">
        <h2>🚫 Acceso Denegado</h2>
        <p>No tienes permisos para acceder al módulo de mantenimiento.</p>
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="cargando">
        <div className="spinner"></div>
        <p>Cargando tickets de mantenimiento...</p>
      </div>
    );
  }

  return (
    <div className="modulo-page">
      <div className="page-header">
        <h1>🔧 Gestión de Mantenimiento</h1>
        {permisos.canCreateTickets && (
          <button className="btn-primary">➕ Nueva Solicitud</button>
        )}
      </div>

      <div className="contenido">
        <div className="resumen-mantenimiento">
          <div className="tarjeta-resumen pendientes">
            <h3>Pendientes</h3>
            <p className="numero">1</p>
          </div>
          <div className="tarjeta-resumen progreso">
            <h3>En Progreso</h3>
            <p className="numero">1</p>
          </div>
          <div className="tarjeta-resumen completadas">
            <h3>Completadas</h3>
            <p className="numero">1</p>
          </div>
        </div>

        <div className="tabla-container">
          <h3>Tickets de Mantenimiento</h3>
          <table className="tabla-datos">
            <thead>
              <tr>
                <th>Título</th>
                <th>Prioridad</th>
                <th>Estado</th>
                <th>Asignado a</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket: Ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <div>
                      <strong>{ticket.titulo}</strong>
                      <br />
                      <small className="descripcion">{ticket.descripcion}</small>
                    </div>
                  </td>
                  <td>
                    <span className={`badge prioridad-${ticket.prioridad.toLowerCase()}`}>
                      {ticket.prioridad}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${ticket.estado.toLowerCase().replace('_', '-')}`}>
                      {ticket.estado.replace('_', ' ')}
                    </span>
                  </td>
                  <td>{ticket.asignadoA || 'Sin asignar'}</td>
                  <td>{new Date(ticket.fechaCreacion).toLocaleDateString('es-CO')}</td>
                  <td>
                    {permisos.canAssignTickets && ticket.estado === 'PENDIENTE' && (
                      <button className="btn-asignar">👤 Asignar</button>
                    )}
                    {ticket.estado === 'EN_PROGRESO' && (
                      <button className="btn-completar">✅ Completar</button>
                    )}
                    <button className="btn-ver">👁️ Ver</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}