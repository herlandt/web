import { useState, useEffect } from 'react';
import { usePermissions } from '../hooks/useAuth';
import { usersService } from '../services/api';
import type { UserListItem, CreateUserData } from '../services/api';
import './PaginasModulos.css';

export default function UsuariosPage() {
  const permisos = usePermissions();
  const [usuarios, setUsuarios] = useState<UserListItem[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<UserListItem | null>(null);
  const [busqueda, setBusqueda] = useState('');

  // SOLUCIÓN: Estado inicial del formulario ahora es plano
  const estadoInicialFormulario: CreateUserData = {
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    is_active: true,
    rol: 'inquilino',
    propiedad_id: '',
  };
  const [formulario, setFormulario] = useState<CreateUserData>(estadoInicialFormulario);

  useEffect(() => {
    if (permisos.canManageUsers) {
      cargarUsuarios();
    } else {
      setCargando(false);
    }
  }, [permisos.canManageUsers]);

  const cargarUsuarios = async () => {
    setCargando(true);
    setError(null);
    try {
      const response = await usersService.getUsers();
      if (Array.isArray(response.data)) {
        setUsuarios(response.data);
      } else {
        setError('Error: El formato de datos de usuarios es incorrecto.');
        setUsuarios([]);
      }
    } catch (err) {
      setError('Error al cargar usuarios desde la API.');
      setUsuarios([]);
    } finally {
      setCargando(false);
    }
  };

  const abrirModalCrear = () => {
    setUsuarioEditando(null);
    setFormulario(estadoInicialFormulario);
    setMostrarModal(true);
  };

  const abrirModalEditar = (usuario: UserListItem) => {
    setUsuarioEditando(usuario);
    setFormulario({
      username: usuario.usuario.username,
      email: usuario.usuario.email,
      first_name: usuario.usuario.first_name,
      last_name: usuario.usuario.last_name,
      password: '',
      is_active: usuario.usuario.is_active,
      rol: usuario.rol || 'inquilino',
      propiedad_id: usuario.propiedad?.id || '',
    });
    setMostrarModal(true);
  };

  // SOLUCIÓN: Manejar el cambio de formulario con la estructura plana
  const manejarCambioFormulario = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormulario(prev => ({ ...prev, [name]: value }));
  };
  
  const guardarUsuario = async () => {
    // Convertir propiedad_id a número si no está vacío
    const datosParaEnviar = {
      ...formulario,
      propiedad_id: formulario.propiedad_id ? Number(formulario.propiedad_id) : undefined,
    };

    // Omitir campos que no se envían al crear
    if (!datosParaEnviar.propiedad_id) {
        delete datosParaEnviar.propiedad_id;
    }

    try {
        if (usuarioEditando) {
            // Lógica de edición
            delete (datosParaEnviar as Partial<CreateUserData>).username;
            if (!datosParaEnviar.password) {
                delete (datosParaEnviar as Partial<CreateUserData>).password;
            }
            await usersService.updateUser(usuarioEditando.usuario.id, datosParaEnviar);
        } else {
            // Lógica de creación con la estructura correcta
            await usersService.createUser(datosParaEnviar as CreateUserData);
        }
        setMostrarModal(false);
        cargarUsuarios();
    } catch (err: any) {
      const apiError = err.response?.data ? JSON.stringify(err.response.data) : err.message;
      setError(`No se pudo guardar: ${apiError}`);
      console.error('Error al guardar usuario:', err);
    }
  };

                                                             
  const eliminarUsuario = async (id: number) => {
    if (!window.confirm('¿Estás seguro? Esta acción no se puede deshacer.')) return;
    try {
      await usersService.deleteUser(id);
      cargarUsuarios();
    } catch (err) {
      setError('No se pudo eliminar el usuario.');
    }
  };

  const usuariosFiltrados = usuarios.filter(usuario =>
    Object.values(usuario.usuario).some(val => 
        String(val).toLowerCase().includes(busqueda.toLowerCase())
    ) || usuario.rol.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (!permisos.canManageUsers) {
    return (<div className="sin-permisos"><h2>🚫 Acceso Denegado</h2><p>No tienes permisos.</p></div>);
  }

  // ... (El resto del código JSX es igual, no necesita cambios)
  return (
    <div className="modulo-page">
      <div className="page-header">
        <h1>👥 Gestión de Usuarios</h1>
        <div className="header-actions">
          <input type="text" placeholder="🔍 Buscar..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="input-busqueda"/>
          <button className="btn-primary" onClick={abrirModalCrear}>➕ Nuevo Usuario</button>
        </div>
      </div>

      {error && <div className="alerta-warning">⚠️ {error}</div>}

      <div className="tabla-container">
        <table className="tabla-datos">
          <thead>
            <tr>
              <th>Usuario</th><th>Nombre Completo</th><th>Email</th><th>Rol</th><th>Propiedad</th><th>Estado</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr><td colSpan={7} className="cargando"><div className="spinner"></div></td></tr>
            ) : usuariosFiltrados.length > 0 ? (
              usuariosFiltrados.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.usuario.username}</strong></td>
                  <td>{item.usuario.first_name} {item.usuario.last_name}</td>
                  <td>{item.usuario.email}</td>
                  <td><span className={`badge ${item.rol.toLowerCase()}`}>{item.rol}</span></td>
                  <td>{item.propiedad?.numero_casa || 'N/A'}</td>
                  <td><span className={`estado ${item.usuario.is_active ? 'activo' : 'inactivo'}`}>{item.usuario.is_active ? '✅ Activo' : '❌ Inactivo'}</span></td>
                  <td>
                    <div className="acciones">
                      <button className="btn-editar" title="Editar" onClick={() => abrirModalEditar(item)}>✏️</button>
                      <button className="btn-eliminar" title="Eliminar" onClick={() => eliminarUsuario(item.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={7} className="sin-resultados">🔍 No se encontraron usuarios.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {mostrarModal && (
         <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{usuarioEditando ? '✏️ Editar Usuario' : '➕ Nuevo Usuario'}</h2>
              <button className="btn-cerrar" onClick={() => setMostrarModal(false)}>✕</button>
            </div>
            <div className="modal-body form-grid">
                <div className="form-group">
                    <label>Usuario</label>
                    <input name="username" value={formulario.username} onChange={manejarCambioFormulario} disabled={!!usuarioEditando} />
                </div>
                <div className="form-group">
                    <label>Email</label>
                    <input name="email" type="email" value={formulario.email || ''} onChange={manejarCambioFormulario} />
                </div>
                <div className="form-group">
                    <label>Nombre</label>
                    <input name="first_name" value={formulario.first_name || ''} onChange={manejarCambioFormulario} />
                </div>
                <div className="form-group">
                    <label>Apellido</label>
                    <input name="last_name" value={formulario.last_name || ''} onChange={manejarCambioFormulario} />
                </div>
                <div className="form-group">
                    <label>Contraseña {usuarioEditando && '(Dejar en blanco para no cambiar)'}</label>
                    <input name="password" type="password" value={formulario.password || ''} onChange={manejarCambioFormulario} />
                </div>
                <div className="form-group">
                    <label>Rol</label>
                    <select name="rol" value={formulario.rol || ''} onChange={manejarCambioFormulario}>
                        <option value="propietario">Propietario</option>
                        <option value="inquilino">Inquilino</option>
                        <option value="otro">Otro</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>ID de Propiedad (Opcional)</label>
                    {/* Nota: Idealmente, esto sería un selector, pero por ahora un input de texto funciona */}
                    <input name="propiedad_id" type="text" placeholder="Ej: 1, 2, 3..." value={formulario.propiedad_id || ''} onChange={manejarCambioFormulario} />
                </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setMostrarModal(false)}>Cancelar</button>
              <button className="btn-primary" onClick={guardarUsuario}>{usuarioEditando ? 'Actualizar' : 'Crear'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}