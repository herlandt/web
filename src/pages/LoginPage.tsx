import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { config } from '../config';
import './LoginPage.css';

interface FormularioLogin {
  username: string;
  password: string;
}

export default function LoginPage() {
  const [datosFormulario, setDatosFormulario] = useState<FormularioLogin>({
    username: '',
    password: ''
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Evitar múltiples envíos
    if (cargando) {
      console.log('⏳ Login ya en progreso, ignorando envío...');
      return;
    }
    
    console.log('📝 Procesando login para:', datosFormulario.username);
    setCargando(true);
    setError(null);

    try {
      const exito = await login(datosFormulario.username, datosFormulario.password);
      if (!exito) {
        setError('Credenciales inválidas. Por favor, intenta de nuevo.');
      }
    } catch (err) {
      setError('Error al iniciar sesión. Verifica tu conexión e intenta de nuevo.');
      console.error('Error de login:', err);
    } finally {
      setCargando(false);
    }
  };

  const manejarCambioInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDatosFormulario(anterior => ({
      ...anterior,
      [name]: value
    }));
  };

  const llenarCredencialesPrueba = (tipoUsuario: keyof typeof config.testCredentials) => {
    if (cargando) {
      console.log('⏳ Login en progreso, ignorando botón de prueba...');
      return;
    }
    
    console.log('🧪 Llenando credenciales de prueba para:', tipoUsuario);
    const credenciales = config.testCredentials[tipoUsuario];
    setDatosFormulario({
      username: credenciales.username,
      password: credenciales.password
    });
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Sistema de Gestión de Condominios</h1>
          <p>Accede a tu cuenta para continuar</p>
        </div>

        <form onSubmit={manejarEnvio} className="login-form">
          {error && (
            <div className="mensaje-error" role="alert">
              {error}
            </div>
          )}

          <div className="grupo-formulario">
            <label htmlFor="username">Usuario:</label>
            <input
              id="username"
              name="username"
              type="text"
              value={datosFormulario.username}
              onChange={manejarCambioInput}
              required
              disabled={cargando}
              autoComplete="username"
              placeholder="Ingresa tu usuario"
            />
          </div>

          <div className="grupo-formulario">
            <label htmlFor="password">Contraseña:</label>
            <input
              id="password"
              name="password"
              type="password"
              value={datosFormulario.password}
              onChange={manejarCambioInput}
              required
              disabled={cargando}
              autoComplete="current-password"
              placeholder="Ingresa tu contraseña"
            />
          </div>

          <button 
            type="submit" 
            disabled={cargando || !datosFormulario.username || !datosFormulario.password}
            className="boton-login"
          >
            {cargando ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>

        {/* Usuarios de prueba para desarrollo */}
        {import.meta.env.DEV && (
          <div className="usuarios-prueba">
            <h3>Usuarios de Prueba (Desarrollo)</h3>
            <div className="botones-prueba">
              <button 
                type="button" 
                onClick={() => llenarCredencialesPrueba('admin')}
                className="btn-prueba admin"
              >
                🔧 Administrador
                <small>Acceso completo</small>
              </button>
              <button 
                type="button" 
                onClick={() => llenarCredencialesPrueba('resident')}
                className="btn-prueba resident"
              >
                🏠 Residente
                <small>Finanzas y solicitudes</small>
              </button>
              <button 
                type="button" 
                onClick={() => llenarCredencialesPrueba('security')}
                className="btn-prueba security"
              >
                🛡️ Seguridad
                <small>Control de acceso</small>
              </button>
              <button 
                type="button" 
                onClick={() => llenarCredencialesPrueba('maintenance')}
                className="btn-prueba maintenance"
              >
                🔧 Mantenimiento
                <small>Tickets asignados</small>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}