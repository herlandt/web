import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePermissions } from '../hooks/useAuth';
import { announcementService } from '../services/api';
import type { Aviso } from '../services/api';
import './PaginasModulos.css';

export default function AvisosPage() {
  const permisos = usePermissions();
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Estados para el modal de creación
  const [mostrarModal, setMostrarModal] = useState(false);
  const [nuevoAviso, setNuevoAviso] = useState({
    titulo: '',
    contenido: '',
    dirigido_a: 'TODOS'
  });

  useEffect(() => {
    cargarAvisos();
  }, []);

  const cargarAvisos = async () => {
    setCargando(true);
    try {
      const response = await announcementService.getAnnouncements();
      setAvisos(response.data);
    } catch (err) {
      setError('No se pudieron cargar los avisos.');
    } finally {
      setCargando(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNuevoAviso(prev => ({ ...prev, [name]: value }));
  };

  const handleGuardarAviso = async () => {
    if (!nuevoAviso.titulo || !nuevoAviso.contenido) {
      setError("El título y el contenido son obligatorios.");
      return;
    }
    try {
      await announcementService.createAnnouncement(nuevoAviso);
      setMostrarModal(false);
      cargarAvisos(); // Recargar lista
    } catch (err) {
      setError("Error al crear el aviso.");
    }
  };

  if (cargando) {
    return <div className="cargando"><div className="spinner"></div><p>Cargando avisos...</p></div>;
  }

  return (
    <div className="modulo-page">
      <div className="page-header">
        <h1>📢 Avisos del Condominio</h1>
        {permisos.isAdmin && (
          <button className="btn-primary" onClick={() => setMostrarModal(true)}>
            ➕ Crear Nuevo Aviso
          </button>
        )}
      </div>

      {error && <div className="alerta-warning">⚠️ {error}</div>}

      <div className="tabla-container">
        <table className="tabla-datos">
          <thead>
            <tr>
              <th>Título</th>
              <th>Dirigido a</th>
              <th>Fecha</th>
              <th>Lecturas</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {avisos.map(aviso => (
              <tr key={aviso.id}>
                <td><strong>{aviso.titulo}</strong></td>
                <td><span className="badge">{aviso.dirigido_a}</span></td>
                <td>{new Date(aviso.fecha_publicacion).toLocaleDateString()}</td>
                <td>
                  {aviso.total_lecturas ?? 0} ({Math.round(aviso.porcentaje_lectura ?? 0)}%)
                </td>
                <td>
                  <Link to={`/avisos/${aviso.id}`} className="btn-ver">
                    👁️ Ver Detalles
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>➕ Crear Nuevo Aviso</h2>
              <button className="btn-cerrar" onClick={() => setMostrarModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group"><label>Título</label><input name="titulo" onChange={handleInputChange} /></div>
              <div className="form-group"><label>Contenido</label><textarea name="contenido" rows={5} onChange={handleInputChange}></textarea></div>
              <div className="form-group">
                <label>Dirigido a</label>
                <select name="dirigido_a" value={nuevoAviso.dirigido_a} onChange={handleInputChange}>
                  <option value="TODOS">Todos</option>
                  <option value="PROPIETARIOS">Solo Propietarios</option>
                  <option value="INQUILINOS">Solo Inquilinos</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setMostrarModal(false)}>Cancelar</button>
              <button className="btn-primary" onClick={handleGuardarAviso}>Publicar Aviso</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}