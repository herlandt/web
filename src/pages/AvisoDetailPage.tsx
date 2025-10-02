import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { announcementService } from '../services/api';
import type { Aviso, EstadisticasAviso, LecturaAviso } from '../services/api';
import './PaginasModulos.css';

export default function AvisoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [estadisticas, setEstadisticas] = useState<EstadisticasAviso | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [yaLeido, setYaLeido] = useState(false);

  useEffect(() => {
    if (id) {
      cargarAviso();
      cargarEstadisticas();
    }
  }, [id]);

  const cargarAviso = async () => {
    try {
      const response = await announcementService.getAnnouncement(Number(id));
      setAviso(response.data);
      
      // Verificar si el usuario ya leyó este aviso
      const usuarioLeyo = response.data.lecturas?.some(
        (lectura: LecturaAviso) => lectura.usuario_id === user?.id
      );
      setYaLeido(usuarioLeyo || false);
      
      // Si no ha leído, marcar como leído automáticamente
      if (!usuarioLeyo) {
        marcarComoLeido();
      }
    } catch (err) {
      setError('No se pudo cargar el aviso.');
    } finally {
      setCargando(false);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const response = await announcementService.getAnnouncementStats(Number(id));
      setEstadisticas(response.data);
    } catch (err) {
      console.error('Error al cargar estadísticas:', err);
    }
  };

  const marcarComoLeido = async () => {
    try {
      await announcementService.markAsRead(Number(id));
      setYaLeido(true);
      // Recargar estadísticas para actualizar contadores
      cargarEstadisticas();
    } catch (err) {
      console.error('Error al marcar como leído:', err);
    }
  };

  if (cargando) {
    return <div className="cargando"><div className="spinner"></div><p>Cargando aviso...</p></div>;
  }

  if (error || !aviso) {
    return (
      <div className="modulo-page">
        <div className="alerta-error">❌ {error || 'Aviso no encontrado'}</div>
        <Link to="/avisos" className="btn-secondary">⬅️ Volver a Avisos</Link>
      </div>
    );
  }

  return (
    <div className="modulo-page">
      <div className="page-header">
        <Link to="/avisos" className="btn-secondary">⬅️ Volver a Avisos</Link>
        <h1>📢 {aviso.titulo}</h1>
        {yaLeido && <span className="badge-success">✅ Leído</span>}
      </div>

      <div className="aviso-detalle">
        <div className="aviso-content">
          <div className="aviso-meta">
            <div><strong>📅 Fecha:</strong> {new Date(aviso.fecha_publicacion).toLocaleDateString()}</div>
            <div><strong>👥 Dirigido a:</strong> <span className="badge">{aviso.dirigido_a}</span></div>
            <div><strong>👤 Publicado por:</strong> {aviso.autor}</div>
          </div>
          
          <div className="aviso-contenido">
            <h3>📝 Contenido</h3>
            <div className="contenido-texto">
              {aviso.contenido.split('\n').map((linea, index) => (
                <p key={index}>{linea}</p>
              ))}
            </div>
          </div>
        </div>

        {estadisticas && (
          <div className="estadisticas-container">
            <h3>📊 Estadísticas de Lectura</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-numero">{estadisticas.total_lecturas}</div>
                <div className="stat-label">Total Lecturas</div>
              </div>
              <div className="stat-card">
                <div className="stat-numero">{Math.round(estadisticas.porcentaje_lectura)}%</div>
                <div className="stat-label">Porcentaje Leído</div>
              </div>
              <div className="stat-card">
                <div className="stat-numero">{estadisticas.usuarios_objetivo - estadisticas.total_lecturas}</div>
                <div className="stat-label">Pendientes</div>
              </div>
            </div>

            {estadisticas.lecturas_por_usuario && estadisticas.lecturas_por_usuario.length > 0 && (
              <div className="lecturas-detalle">
                <h4>👥 Usuarios que han leído</h4>
                <div className="tabla-container">
                  <table className="tabla-datos">
                    <thead>
                      <tr>
                        <th>Usuario</th>
                        <th>Fecha de Lectura</th>
                      </tr>
                    </thead>
                    <tbody>
                      {estadisticas.lecturas_por_usuario.map((lectura: { usuario_nombre: string; fecha_lectura: string }, index: number) => (
                        <tr key={index}>
                          <td>{lectura.usuario_nombre}</td>
                          <td>{new Date(lectura.fecha_lectura).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}