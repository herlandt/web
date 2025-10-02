import { useState, useEffect } from 'react';
import { usePermissions } from '../hooks/useAuth';
import { securityService, propertyService } from '../services/api';
import type { Vehiculo, Visitante, Propiedad } from '../services/api';
import './PaginasModulos.css';

export default function SeguridadPage() {
  const permisos = usePermissions();
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [propiedades, setPropiedades] = useState<Propiedad[]>([]);
  const [visitantes, setVisitantes] = useState<Visitante[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados para el modal y formulario de nuevo vehículo
  const [mostrarModal, setMostrarModal] = useState(false);
  const [nuevoVehiculo, setNuevoVehiculo] = useState({
    placa: '',
    propiedad: '', // Usamos string para el select
    visitante: ''  // Usamos string para el select
  });

  useEffect(() => {
    if (permisos.canAccessSecurity) {
      cargarDatos();
    } else {
      setCargando(false);
    }
  }, [permisos.canAccessSecurity]);

  const cargarDatos = async () => {
    setCargando(true);
    setError(null);
    try {
      // Cargar vehículos, propiedades y visitantes en paralelo
      const [vehiculosRes, propiedadesRes, visitantesRes] = await Promise.all([
        securityService.getVehicles(),
        propertyService.getProperties(),
        securityService.getVisitors()
      ]);
      
      setVehiculos(vehiculosRes.data);
      setPropiedades(propiedadesRes.data);
      setVisitantes(visitantesRes.data);
    } catch (err) {
      setError("No se pudieron cargar los datos.");
    } finally {
      setCargando(false);
    }
  };

  const cargarVehiculos = async () => {
    try {
      const response = await securityService.getVehicles();
      setVehiculos(response.data);
    } catch (err) {
      setError("No se pudieron cargar los vehículos.");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNuevoVehiculo(prev => ({ ...prev, [name]: value }));
  };

  const handleGuardarVehiculo = async () => {
    if (!nuevoVehiculo.placa) {
      setError("La matrícula (placa) es obligatoria.");
      return;
    }

    // Preparar los datos para enviar a la API
    const dataToSend = {
      placa: nuevoVehiculo.placa,
      propiedad: nuevoVehiculo.propiedad ? Number(nuevoVehiculo.propiedad) : undefined,
      visitante: nuevoVehiculo.visitante ? Number(nuevoVehiculo.visitante) : undefined,
    };

    try {
      await securityService.createVehicle(dataToSend);
      setMostrarModal(false);
      cargarVehiculos(); // Recargar solo la lista de vehículos
      // Limpiar el formulario
      setNuevoVehiculo({ placa: '', propiedad: '', visitante: '' });
    } catch (err: any) {
      const apiError = err.response?.data ? JSON.stringify(err.response.data) : err.message;
      setError(`Error al registrar el vehículo: ${apiError}`);
    }
  };
  
  const handleEliminarVehiculo = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este vehículo?')) {
        try {
            await securityService.deleteVehicle(id);
            cargarVehiculos(); // Recargar la lista
        } catch (err) {
            setError("Error al eliminar el vehículo.");
        }
    }
  };

  // Funciones auxiliares para obtener nombres
  const obtenerNombrePropiedad = (id: number | null) => {
    if (!id) return 'N/A';
    const propiedad = propiedades.find(p => p.id === id);
    return propiedad ? `${propiedad.numero}${propiedad.torre ? ` - Torre ${propiedad.torre}` : ''}` : `ID: ${id}`;
  };

  const obtenerNombreVisitante = (id: number | null) => {
    if (!id) return 'N/A';
    const visitante = visitantes.find(v => v.id === id);
    return visitante ? visitante.nombre_completo : `ID: ${id}`;
  };

  if (!permisos.canAccessSecurity) {
    return (<div className="sin-permisos"><h2>🚫 Acceso Denegado</h2><p>No tienes permisos para este módulo.</p></div>);
  }
  
  return (
    <div className="modulo-page">
      <div className="page-header">
        <h1>🛡️ Gestión de Vehículos Autorizados</h1>
        <button className="btn-primary" onClick={() => { setMostrarModal(true); setError(null); }}>
          ➕ Registrar Vehículo
        </button>
      </div>

      {error && <div className="alerta-warning">⚠️ {error}</div>}
      
      {cargando ? (
         <div className="cargando"><div className="spinner"></div><p>Cargando vehículos...</p></div>
      ) : (
        <div className="tabla-container">
          <h3>Vehículos Registrados en el Sistema</h3>
          <table className="tabla-datos">
            <thead>
              <tr>
                <th>Matrícula (Placa)</th>
                <th>Propiedad</th>
                <th>Visitante</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {vehiculos.map((vehiculo) => (
                <tr key={vehiculo.id}>
                  <td><strong>{vehiculo.placa.toUpperCase()}</strong></td>
                  <td>{obtenerNombrePropiedad(vehiculo.propiedad)}</td>
                  <td>{obtenerNombreVisitante(vehiculo.visitante)}</td>
                  <td>
                    <button className="btn-eliminar" onClick={() => handleEliminarVehiculo(vehiculo.id)}>
                      🗑️ Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal para registrar nuevo vehículo */}
      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>➕ Registrar Nuevo Vehículo</h2>
              <button className="btn-cerrar" onClick={() => setMostrarModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p>Añade un vehículo al sistema para que sea reconocido por la IA en los puntos de control.</p>
              <div className="form-group">
                <label>Matrícula (Placa) *</label>
                <input 
                  name="placa" 
                  type="text" 
                  value={nuevoVehiculo.placa}
                  onChange={handleInputChange} 
                  placeholder="Ej: ABC1234" 
                  style={{textTransform: 'uppercase'}} 
                />
              </div>
              <div className="form-group">
                <label>Asociar a Propiedad (Opcional)</label>
                <select 
                  name="propiedad" 
                  value={nuevoVehiculo.propiedad}
                  onChange={handleInputChange}
                >
                  <option value="">Seleccionar propiedad...</option>
                  {propiedades.map(propiedad => (
                    <option key={propiedad.id} value={propiedad.id}>
                      {propiedad.numero}{propiedad.torre ? ` - Torre ${propiedad.torre}` : ''} 
                      {propiedad.propietario && ` (${propiedad.propietario})`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Asociar a Visitante (Opcional)</label>
                <select 
                  name="visitante" 
                  value={nuevoVehiculo.visitante}
                  onChange={handleInputChange}
                >
                  <option value="">Seleccionar visitante...</option>
                  {visitantes.map(visitante => (
                    <option key={visitante.id} value={visitante.id}>
                      {visitante.nombre_completo} - {visitante.documento}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setMostrarModal(false)}>Cancelar</button>
              <button className="btn-primary" onClick={handleGuardarVehiculo}>Guardar Vehículo</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}