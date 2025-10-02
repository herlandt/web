import { useState, useEffect } from 'react';
import { usePermissions } from '../hooks/useAuth';
import './PaginasModulos.css';

interface Gasto {
  id: number;
  concepto: string;
  monto: number;
  estado: string;
  fechaVencimiento: string;
}

export default function FinanzasPage() {
  const permisos = usePermissions();
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Simular carga de gastos
    setTimeout(() => {
      setGastos([
        { id: 1, concepto: 'Cuota de Administración', monto: 350000, estado: 'PAGADO', fechaVencimiento: '2025-10-15' },
        { id: 2, concepto: 'Fondo de Reserva', monto: 120000, estado: 'PENDIENTE', fechaVencimiento: '2025-10-20' },
        { id: 3, concepto: 'Servicios Públicos', monto: 85000, estado: 'VENCIDO', fechaVencimiento: '2025-09-30' }
      ]);
      setCargando(false);
    }, 1000);
  }, []);

  const formatearMoneda = (cantidad: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(cantidad);
  };

  if (!permisos.canAccessFinance) {
    return (
      <div className="sin-permisos">
        <h2>🚫 Acceso Denegado</h2>
        <p>No tienes permisos para acceder al módulo de finanzas.</p>
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="cargando">
        <div className="spinner"></div>
        <p>Cargando información financiera...</p>
      </div>
    );
  }

  return (
    <div className="modulo-page">
      <div className="page-header">
        <h1>💰 Gestión Financiera</h1>
        <button className="btn-primary">💳 Registrar Pago</button>
      </div>

      <div className="contenido">
        <div className="resumen-financiero">
          <div className="tarjeta-resumen pagado">
            <h3>Total Pagado</h3>
            <p className="monto">{formatearMoneda(350000)}</p>
          </div>
          <div className="tarjeta-resumen pendiente">
            <h3>Pendiente de Pago</h3>
            <p className="monto">{formatearMoneda(205000)}</p>
          </div>
        </div>

        <div className="tabla-container">
          <h3>Estado de Cuenta</h3>
          <table className="tabla-datos">
            <thead>
              <tr>
                <th>Concepto</th>
                <th>Monto</th>
                <th>Vencimiento</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {gastos.map((gasto: Gasto) => (
                <tr key={gasto.id}>
                  <td>{gasto.concepto}</td>
                  <td>{formatearMoneda(gasto.monto)}</td>
                  <td>{new Date(gasto.fechaVencimiento).toLocaleDateString('es-CO')}</td>
                  <td>
                    <span className={`badge ${gasto.estado.toLowerCase()}`}>
                      {gasto.estado}
                    </span>
                  </td>
                  <td>
                    {gasto.estado === 'PENDIENTE' && (
                      <button className="btn-pagar">💳 Pagar</button>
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