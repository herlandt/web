import { useState, useEffect } from 'react';
import { useAuthState, usePermissions } from '../hooks/useAuth';
import { financeService, securityService, maintenanceService } from '../services/api';
import './Dashboard.css';

interface EstadisticasDashboard {
  gastosTotal: number;
  gastosPendientes: number;
  visitasHoy: number;
  ticketsAbiertos: number;
}

export default function Dashboard() {
  const { user } = useAuthState();
  const permisos = usePermissions();
  const [estadisticas, setEstadisticas] = useState<EstadisticasDashboard>({
    gastosTotal: 0,
    gastosPendientes: 0,
    visitasHoy: 0,
    ticketsAbiertos: 0
  });
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatosDashboard();
  }, []);

  const cargarDatosDashboard = async () => {
    try {
      setCargando(true);
      
      // Cargar datos según permisos del usuario
      const promesas = [];

      if (permisos.canAccessFinance) {
        promesas.push(financeService.getExpenses());
      }

      if (permisos.canAccessSecurity) {
        promesas.push(securityService.getVisitors());
      }

      if (permisos.canAccessMaintenance) {
        promesas.push(maintenanceService.getTickets());
      }

      await Promise.allSettled(promesas);
      
      // Procesar resultados (simulado por ahora)
      setEstadisticas({
        gastosTotal: 1250000,
        gastosPendientes: 3,
        visitasHoy: 8,
        ticketsAbiertos: 5
      });

    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      setCargando(false);
    }
  };

  const obtenerSaludo = () => {
    const hora = new Date().getHours();
    if (hora < 12) return 'Buenos días';
    if (hora < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  const formatearMoneda = (cantidad: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(cantidad);
  };

  if (cargando) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Cargando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>
          {obtenerSaludo()}, {user?.usuario?.first_name || user?.usuario?.username}! 👋
        </h1>
        <p>Aquí tienes un resumen de la actividad del condominio</p>
      </div>

      <div className="dashboard-stats">
        {permisos.canAccessFinance && (
          <>
            <div className="stat-card finanzas">
              <div className="stat-icon">💰</div>
              <div className="stat-info">
                <h3>Ingresos Totales</h3>
                <p className="stat-number">{formatearMoneda(estadisticas.gastosTotal)}</p>
                <span className="stat-label">Este mes</span>
              </div>
            </div>

            <div className="stat-card pendientes">
              <div className="stat-icon">⏰</div>
              <div className="stat-info">
                <h3>Pagos Pendientes</h3>
                <p className="stat-number">{estadisticas.gastosPendientes}</p>
                <span className="stat-label">Facturas sin pagar</span>
              </div>
            </div>
          </>
        )}

        {permisos.canAccessSecurity && (
          <div className="stat-card seguridad">
            <div className="stat-icon">🛡️</div>
            <div className="stat-info">
              <h3>Visitas Hoy</h3>
              <p className="stat-number">{estadisticas.visitasHoy}</p>
              <span className="stat-label">Visitantes registrados</span>
            </div>
          </div>
        )}

        {permisos.canAccessMaintenance && (
          <div className="stat-card mantenimiento">
            <div className="stat-icon">🔧</div>
            <div className="stat-info">
              <h3>Tickets Abiertos</h3>
              <p className="stat-number">{estadisticas.ticketsAbiertos}</p>
              <span className="stat-label">Solicitudes pendientes</span>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <h2>Acciones Rápidas</h2>
          <div className="quick-actions">
            {permisos.canAccessFinance && (
              <button className="action-btn finanzas">
                💳 Ver Estado de Cuenta
              </button>
            )}
            {permisos.canCreateTickets && (
              <button className="action-btn mantenimiento">
                🔧 Crear Solicitud
              </button>
            )}
            {permisos.canAccessSecurity && (
              <button className="action-btn seguridad">
                👥 Registrar Visitante
              </button>
            )}
          </div>
        </div>

        <div className="dashboard-section">
          <h2>Actividad Reciente</h2>
          <div className="recent-activity">
            <div className="activity-item">
              <span className="activity-icon">💰</span>
              <div className="activity-info">
                <p>Pago de cuota de administración recibido</p>
                <span className="activity-time">Hace 2 horas</span>
              </div>
            </div>
            <div className="activity-item">
              <span className="activity-icon">🛡️</span>
              <div className="activity-info">
                <p>Nuevo visitante registrado</p>
                <span className="activity-time">Hace 4 horas</span>
              </div>
            </div>
            <div className="activity-item">
              <span className="activity-icon">🔧</span>
              <div className="activity-info">
                <p>Ticket de mantenimiento completado</p>
                <span className="activity-time">Hace 1 día</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}