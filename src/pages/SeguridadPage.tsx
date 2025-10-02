import { useState, useEffect } from 'react';
import { usePermissions } from '../hooks/useAuth';
import './PaginasModulos.css';

interface Visitante {
  id: number;
  nombre: string;
  documento: string;
  residente: string;
  fechaVisita: string;
  estado: string;
}

export default function SeguridadPage() {
  const permisos = usePermissions();
  const [visitantes, setVisitantes] = useState<Visitante[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Simular carga de visitantes
    setTimeout(() => {
      setVisitantes([
        { id: 1, nombre: 'Ana Martínez', documento: '12345678', residente: 'Juan Pérez', fechaVisita: '2025-10-02', estado: 'EN_CURSO' },
        { id: 2, nombre: 'Roberto Silva', documento: '87654321', residente: 'María García', fechaVisita: '2025-10-02', estado: 'FINALIZADA' },
        { id: 3, nombre: 'Laura Gómez', documento: '11223344', residente: 'Carlos López', fechaVisita: '2025-10-03', estado: 'PROGRAMADA' }
      ]);
      setCargando(false);
    }, 1000);
  }, []);

  if (!permisos.canAccessSecurity) {
    return (
      <div className="sin-permisos">
        <h2>🚫 Acceso Denegado</h2>
        <p>No tienes permisos para acceder al módulo de seguridad.</p>
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="cargando">
        <div className="spinner"></div>
        <p>Cargando información de seguridad...</p>
      </div>
    );
  }

  return (
    <div className="modulo-page">
      <div className="page-header">
        <h1>🛡️ Control de Seguridad</h1>
        <button className="btn-primary">👥 Registrar Visitante</button>
      </div>

      <div className="contenido">
        <div className="resumen-seguridad">
          <div className="tarjeta-resumen activas">
            <h3>Visitas Activas</h3>
            <p className="numero">1</p>
          </div>
          <div className="tarjeta-resumen hoy">
            <h3>Visitas Hoy</h3>
            <p className="numero">8</p>
          </div>
        </div>

        <div className="tabla-container">
          <h3>Control de Visitantes</h3>
          <table className="tabla-datos">
            <thead>
              <tr>
                <th>Visitante</th>
                <th>Documento</th>
                <th>Residente</th>
                <th>Fecha Visita</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visitantes.map((visitante: Visitante) => (
                <tr key={visitante.id}>
                  <td>{visitante.nombre}</td>
                  <td>{visitante.documento}</td>
                  <td>{visitante.residente}</td>
                  <td>{new Date(visitante.fechaVisita).toLocaleDateString('es-CO')}</td>
                  <td>
                    <span className={`badge ${visitante.estado.toLowerCase().replace('_', '-')}`}>
                      {visitante.estado.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    {visitante.estado === 'PROGRAMADA' && (
                      <button className="btn-autorizar">✅ Autorizar</button>
                    )}
                    {visitante.estado === 'EN_CURSO' && (
                      <button className="btn-finalizar">🚪 Finalizar</button>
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