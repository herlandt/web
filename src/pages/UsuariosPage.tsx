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

  // Estado del formulario
  const [formulario, setFormulario] = useState<CreateUserData>({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    is_active: true,
    perfil: {
      rol: 'RESIDENTE',
      telefono: '',
      propiedad: ''
    }
  });

  // Cargar usuarios al iniciar
  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    setCargando(true);
    setError(null);
    try {
      const response = await usersService.getUsers();
      setUsuarios(response.data);
    } catch (err) {
      setError('Error al cargar usuarios. Mostrando datos de ejemplo.');
      // Datos de ejemplo si falla la API
      setUsuarios([
        {
          id: 1,
          username: 'admin',
          email: 'admin@condominio.com',
          first_name: 'Administrador',
          last_name: 'Sistema',
          is_active: true,
          date_joined: '2025-01-01',
          perfil: { rol: 'PROPIETARIO', telefono: '123456789', propiedad: 'Administración' }
        },
        {
          id: 2,
          username: 'residente1',
          email: 'residente@condominio.com',
          first_name: 'Juan',
          last_name: 'Pérez',
          is_active: true,
          date_joined: '2025-01-15',
          perfil: { rol: 'RESIDENTE', telefono: '987654321', propiedad: 'Apt 101' }
        },
        {
          id: 3,
          username: 'seguridad1',
          email: 'seguridad@condominio.com',
          first_name: 'Carlos',
          last_name: 'López',
          is_active: true,
          date_joined: '2025-02-01',
          perfil: { rol: 'SEGURIDAD', telefono: '555666777', propiedad: 'Caseta' }
        }
      ]);
    }
    setCargando(false);
  };

  const abrirModalCrear = () => {
    setUsuarioEditando(null);
    setFormulario({
      username: '',
      email: '',
      first_name: '',
      last_name: '',
      password: '',
      is_active: true,
      perfil: {
        rol: 'RESIDENTE',
        telefono: '',
        propiedad: ''
      }
    });
    setMostrarModal(true);
  };

  const abrirModalEditar = (usuario: UserListItem) => {
    setUsuarioEditando(usuario);
    setFormulario({
      username: usuario.username,
      email: usuario.email,
      first_name: usuario.first_name,
      last_name: usuario.last_name,
      password: '', // No mostrar contraseña actual
      is_active: usuario.is_active,
      perfil: {
        rol: usuario.perfil?.rol || 'RESIDENTE',
        telefono: usuario.perfil?.telefono || '',
        propiedad: usuario.perfil?.propiedad || ''
      }
    });
    setMostrarModal(true);
  };

  const manejarCambioFormulario = (campo: string, valor: any) => {
    if (campo.startsWith('perfil.')) {
      const campoPerfil = campo.split('.')[1];
      setFormulario(prev => ({
        ...prev,
        perfil: {
          ...prev.perfil!,
          [campoPerfil]: valor
        }
      }));
    } else {
      setFormulario(prev => ({
        ...prev,
        [campo]: valor
      }));
    }
  };

  const guardarUsuario = async () => {
    try {
      if (usuarioEditando) {
        // Editar usuario existente
        const { password, ...dataParaActualizar } = formulario;
        await usersService.updateUser(usuarioEditando.id, dataParaActualizar);
      } else {
        // Crear nuevo usuario
        await usersService.createUser(formulario);
      }
      setMostrarModal(false);
      cargarUsuarios();
    } catch (err) {
      console.error('Error al guardar usuario:', err);
      // En caso de error, actualizar la lista local para demo
      if (usuarioEditando) {
        setUsuarios(prev => prev.map(u => 
          u.id === usuarioEditando.id 
            ? { ...u, ...formulario, perfil: formulario.perfil } 
            : u
        ));
      } else {
        const nuevoUsuario: UserListItem = {
          id: Date.now(),
          ...formulario,
          date_joined: new Date().toISOString().split('T')[0],
          perfil: formulario.perfil
        };
        setUsuarios(prev => [...prev, nuevoUsuario]);
      }
      setMostrarModal(false);
    }
  };

  const eliminarUsuario = async (id: number) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este usuario?')) return;
    
    try {
      await usersService.deleteUser(id);
      cargarUsuarios();
    } catch (err) {
      console.error('Error al eliminar usuario:', err);
      // En caso de error, actualizar la lista local para demo
      setUsuarios(prev => prev.filter(u => u.id !== id));
    }
  };

  const cambiarEstadoUsuario = async (id: number, nuevoEstado: boolean) => {
    try {
      await usersService.toggleUserStatus(id, nuevoEstado);
      cargarUsuarios();
    } catch (err) {
      console.error('Error al cambiar estado:', err);
      // En caso de error, actualizar la lista local para demo
      setUsuarios(prev => prev.map(u => 
        u.id === id ? { ...u, is_active: nuevoEstado } : u
      ));
    }
  };

  // Filtrar usuarios por búsqueda
  const usuariosFiltrados = usuarios.filter(usuario =>
    usuario.first_name.toLowerCase().includes(busqueda.toLowerCase()) ||
    usuario.last_name.toLowerCase().includes(busqueda.toLowerCase()) ||
    usuario.username.toLowerCase().includes(busqueda.toLowerCase()) ||
    usuario.email.toLowerCase().includes(busqueda.toLowerCase()) ||
    (usuario.perfil?.rol || '').toLowerCase().includes(busqueda.toLowerCase())
  );

  if (!permisos.canManageUsers) {
    return (
      <div className="sin-permisos">
        <h2>🚫 Acceso Denegado</h2>
        <p>No tienes permisos para gestionar usuarios.</p>
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="cargando">
        <div className="spinner"></div>
        <p>Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className="modulo-page">
      <div className="page-header">
        <h1>👥 Gestión de Usuarios</h1>
        <div className="header-actions">
          <div className="search-box">
            <input
              type="text"
              placeholder="🔍 Buscar usuarios..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="input-busqueda"
            />
          </div>
          <button className="btn-primary" onClick={abrirModalCrear}>
            ➕ Nuevo Usuario
          </button>
        </div>
      </div>

      {error && (
        <div className="alerta-warning">
          ⚠️ {error}
        </div>
      )}

      <div className="contenido">
        <div className="tabla-container">
          <table className="tabla-datos">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Nombre Completo</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Propiedad</th>
                <th>Estado</th>
                <th>Fecha Registro</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuariosFiltrados.map((usuario) => (
                <tr key={usuario.id}>
                  <td>
                    <strong>{usuario.username}</strong>
                  </td>
                  <td>{usuario.first_name} {usuario.last_name}</td>
                  <td>{usuario.email}</td>
                  <td>
                    <span className={`badge ${(usuario.perfil?.rol || 'residente').toLowerCase()}`}>
                      {usuario.perfil?.rol || 'RESIDENTE'}
                    </span>
                  </td>
                  <td>{usuario.perfil?.propiedad || '-'}</td>
                  <td>
                    <span className={`estado ${usuario.is_active ? 'activo' : 'inactivo'}`}>
                      {usuario.is_active ? '✅ Activo' : '❌ Inactivo'}
                    </span>
                  </td>
                  <td>{new Date(usuario.date_joined).toLocaleDateString()}</td>
                  <td>
                    <div className="acciones">
                      <button 
                        className="btn-editar"
                        onClick={() => abrirModalEditar(usuario)}
                        title="Editar usuario"
                      >
                        ✏️
                      </button>
                      <button 
                        className={`btn-estado ${usuario.is_active ? 'desactivar' : 'activar'}`}
                        onClick={() => cambiarEstadoUsuario(usuario.id, !usuario.is_active)}
                        title={usuario.is_active ? 'Desactivar' : 'Activar'}
                      >
                        {usuario.is_active ? '🔒' : '🔓'}
                      </button>
                      <button 
                        className="btn-eliminar"
                        onClick={() => eliminarUsuario(usuario.id)}
                        title="Eliminar usuario"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {usuariosFiltrados.length === 0 && (
            <div className="sin-resultados">
              <p>🔍 No se encontraron usuarios con esos criterios.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal para crear/editar usuario */}
      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{usuarioEditando ? '✏️ Editar Usuario' : '➕ Nuevo Usuario'}</h2>
              <button 
                className="btn-cerrar"
                onClick={() => setMostrarModal(false)}
              >
                ✕
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Usuario *</label>
                  <input
                    type="text"
                    value={formulario.username}
                    onChange={(e) => manejarCambioFormulario('username', e.target.value)}
                    placeholder="Nombre de usuario"
                    disabled={!!usuarioEditando}
                  />
                </div>
                
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={formulario.email}
                    onChange={(e) => manejarCambioFormulario('email', e.target.value)}
                    placeholder="correo@ejemplo.com"
                  />
                </div>
                
                <div className="form-group">
                  <label>Nombre *</label>
                  <input
                    type="text"
                    value={formulario.first_name}
                    onChange={(e) => manejarCambioFormulario('first_name', e.target.value)}
                    placeholder="Nombre"
                  />
                </div>
                
                <div className="form-group">
                  <label>Apellido *</label>
                  <input
                    type="text"
                    value={formulario.last_name}
                    onChange={(e) => manejarCambioFormulario('last_name', e.target.value)}
                    placeholder="Apellido"
                  />
                </div>
                
                {!usuarioEditando && (
                  <div className="form-group">
                    <label>Contraseña *</label>
                    <input
                      type="password"
                      value={formulario.password}
                      onChange={(e) => manejarCambioFormulario('password', e.target.value)}
                      placeholder="Contraseña"
                    />
                  </div>
                )}
                
                <div className="form-group">
                  <label>Rol *</label>
                  <select
                    value={formulario.perfil?.rol}
                    onChange={(e) => manejarCambioFormulario('perfil.rol', e.target.value)}
                  >
                    <option value="RESIDENTE">Residente</option>
                    <option value="PROPIETARIO">Propietario</option>
                    <option value="SEGURIDAD">Seguridad</option>
                    <option value="MANTENIMIENTO">Mantenimiento</option>
                    <option value="INVITADO">Invitado</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="tel"
                    value={formulario.perfil?.telefono}
                    onChange={(e) => manejarCambioFormulario('perfil.telefono', e.target.value)}
                    placeholder="123-456-7890"
                  />
                </div>
                
                <div className="form-group">
                  <label>Propiedad</label>
                  <input
                    type="text"
                    value={formulario.perfil?.propiedad}
                    onChange={(e) => manejarCambioFormulario('perfil.propiedad', e.target.value)}
                    placeholder="Apt 101, Casa 5, etc."
                  />
                </div>
                
                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formulario.is_active}
                      onChange={(e) => manejarCambioFormulario('is_active', e.target.checked)}
                    />
                    Usuario activo
                  </label>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="btn-secondary"
                onClick={() => setMostrarModal(false)}
              >
                Cancelar
              </button>
              <button 
                className="btn-primary"
                onClick={guardarUsuario}
              >
                {usuarioEditando ? 'Actualizar' : 'Crear'} Usuario
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}