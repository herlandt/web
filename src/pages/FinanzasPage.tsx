import { useState, useEffect } from 'react';
import { usePermissions } from '../hooks/useAuth';
import { financeService } from '../services/api';
import type { Ingreso, Egreso } from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import './PaginasModulos.css';

export default function FinanzasPage() {
  const permisos = usePermissions();
  // Creamos estados separados para ingresos y egresos
  const [ingresos, setIngresos] = useState<Ingreso[]>([]);
  const [egresos, setEgresos] = useState<Egreso[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // --- Estados para el modal y el formulario ---
  const [mostrarModal, setMostrarModal] = useState(false);
  const [tipoFormulario, setTipoFormulario] = useState<'ingreso' | 'egreso'>('ingreso');
  const [formulario, setFormulario] = useState<Partial<Ingreso> | Partial<Egreso>>({});

  useEffect(() => {
    // Solo cargar si el usuario tiene permisos
    if (permisos.canAccessFinance) {
      cargarDatosFinancieros();
    } else {
      setCargando(false);
    }
  }, [permisos.canAccessFinance]);

  const cargarDatosFinancieros = async () => {
    setCargando(true);
    setError(null);
    try {
      // Usamos Promise.all para cargar ambos listados en paralelo
      const [respuestaIngresos, respuestaEgresos] = await Promise.all([
        financeService.getIncome(),
        financeService.getGeneralExpenses()
      ]);

      setIngresos(respuestaIngresos.data);
      setEgresos(respuestaEgresos.data);

    } catch (err) {
      console.error("Error al cargar datos financieros:", err);
      setError("No se pudieron cargar los datos financieros.");
    } finally {
      setCargando(false);
    }
  };

  const formatearMoneda = (cantidad: number | string) => {
    const valorNumerico = typeof cantidad === 'string' ? parseFloat(cantidad) : cantidad;
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(valorNumerico);
  };

  // FUNCIÓN PARA EXPORTAR A PDF
  const exportarAPDF = () => {
    const doc = new jsPDF();
    
    // Configurar el documento
    doc.setFontSize(16);
    doc.text('Informe Financiero - Ingresos y Egresos', 20, 20);
    doc.setFontSize(12);
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString('es-CO')}`, 20, 30);

    // Calcular totales
    const totalIngresos = ingresos.reduce((sum, ing) => sum + parseFloat(ing.monto), 0);
    const totalEgresos = egresos.reduce((sum, egr) => sum + parseFloat(egr.monto), 0);
    const balance = totalIngresos - totalEgresos;

    // Resumen financiero
    doc.text('RESUMEN FINANCIERO:', 20, 45);
    doc.text(`Total Ingresos: ${formatearMoneda(totalIngresos)}`, 20, 55);
    doc.text(`Total Egresos: ${formatearMoneda(totalEgresos)}`, 20, 65);
    doc.text(`Balance: ${formatearMoneda(balance)}`, 20, 75);

    // Tabla de Ingresos
    if (ingresos.length > 0) {
      autoTable(doc, {
        head: [['Fecha', 'Concepto', 'Monto']],
        body: ingresos.map(ing => [
          new Date(ing.fecha).toLocaleDateString('es-CO'),
          ing.concepto,
          formatearMoneda(ing.monto)
        ]),
        startY: 85,
        headStyles: { fillColor: [76, 175, 80] }
      });
    }

    // Tabla de Egresos
    if (egresos.length > 0) {
      const startY = ingresos.length > 0 ? (doc as any).lastAutoTable.finalY + 15 : 85;
      autoTable(doc, {
        head: [['Fecha', 'Concepto', 'Categoría', 'Monto']],
        body: egresos.map(egr => [
          new Date(egr.fecha).toLocaleDateString('es-CO'),
          egr.concepto,
          egr.categoria,
          formatearMoneda(egr.monto)
        ]),
        startY: startY,
        headStyles: { fillColor: [244, 67, 54] }
      });
    }

    // Descargar el PDF
    doc.save(`informe-financiero-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  // FUNCIÓN PARA EXPORTAR A EXCEL
  const exportarAExcel = () => {
    // Crear un nuevo libro de trabajo
    const wb = XLSX.utils.book_new();

    // Hoja de resumen
    const totalIngresos = ingresos.reduce((sum, ing) => sum + parseFloat(ing.monto), 0);
    const totalEgresos = egresos.reduce((sum, egr) => sum + parseFloat(egr.monto), 0);
    const balance = totalIngresos - totalEgresos;

    const resumenData = [
      ['INFORME FINANCIERO'],
      [`Fecha de generación: ${new Date().toLocaleDateString('es-CO')}`],
      [''],
      ['RESUMEN:'],
      ['Total Ingresos', totalIngresos],
      ['Total Egresos', totalEgresos],
      ['Balance', balance],
    ];

    const wsResumen = XLSX.utils.aoa_to_sheet(resumenData);
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

    // Hoja de Ingresos
    if (ingresos.length > 0) {
      const ingresosData = [
        ['Fecha', 'Concepto', 'Monto', 'Descripción'],
        ...ingresos.map(ing => [
          new Date(ing.fecha).toLocaleDateString('es-CO'),
          ing.concepto,
          parseFloat(ing.monto),
          ing.descripcion || ''
        ])
      ];
      const wsIngresos = XLSX.utils.aoa_to_sheet(ingresosData);
      XLSX.utils.book_append_sheet(wb, wsIngresos, 'Ingresos');
    }

    // Hoja de Egresos
    if (egresos.length > 0) {
      const egresosData = [
        ['Fecha', 'Concepto', 'Categoría', 'Monto', 'Descripción'],
        ...egresos.map(egr => [
          new Date(egr.fecha).toLocaleDateString('es-CO'),
          egr.concepto,
          egr.categoria,
          parseFloat(egr.monto),
          egr.descripcion || ''
        ])
      ];
      const wsEgresos = XLSX.utils.aoa_to_sheet(egresosData);
      XLSX.utils.book_append_sheet(wb, wsEgresos, 'Egresos');
    }

    // Descargar el archivo Excel
    XLSX.writeFile(wb, `informe-financiero-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // --- FUNCIONES PARA EL MODAL Y FORMULARIO ---
  const abrirModal = (tipo: 'ingreso' | 'egreso') => {
    setTipoFormulario(tipo);
    // Reiniciar formulario con valores por defecto
    setFormulario(tipo === 'egreso' ? { categoria: 'OTROS' } : {});
    setMostrarModal(true);
    setError(null); // Limpiar errores al abrir
  };

  const manejarCambioFormulario = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormulario(prev => ({ ...prev, [name]: value }));
  };

  const guardarRegistro = async () => {
    try {
      if (tipoFormulario === 'ingreso') {
        await financeService.createIncome(formulario as Partial<Ingreso>);
      } else {
        await financeService.createGeneralExpense(formulario as Partial<Egreso>);
      }
      setMostrarModal(false);
      cargarDatosFinancieros(); // Recargar los datos
    } catch (err: any) {
      const apiError = err.response?.data ? JSON.stringify(err.response.data) : err.message;
      setError(`Error al guardar: ${apiError}`);
      console.error("Error al guardar registro:", err);
    }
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
        <h1>💰 Gestión Financiera General</h1>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => abrirModal('ingreso')} style={{backgroundColor: '#28a745'}}>
            ✅ Registrar Ingreso
          </button>
          <button className="btn-primary" onClick={() => abrirModal('egreso')} style={{backgroundColor: '#dc3545'}}>
            ❌ Registrar Egreso
          </button>
          <button className="btn-secondary" onClick={exportarAPDF} title="Exportar a PDF">
            📄 Exportar PDF
          </button>
          <button className="btn-primary" onClick={exportarAExcel} title="Exportar a Excel">
            📊 Exportar Excel
          </button>
        </div>
      </div>

      {error && <div className="alerta-warning">⚠️ {error}</div>}

      {cargando ? (
        <div className="cargando"><div className="spinner"></div><p>Cargando...</p></div>
      ) : (
        <div className="contenido" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
          {/* Tabla de Ingresos */}
          <div className="tabla-container">
            <h3>✅ Ingresos Registrados</h3>
            <table className="tabla-datos">
              <thead><tr><th>Fecha</th><th>Concepto</th><th>Monto</th></tr></thead>
              <tbody>
                {ingresos.map((ing) => (
                  <tr key={ing.id}><td>{new Date(ing.fecha).toLocaleDateString()}</td><td>{ing.concepto}</td><td>{formatearMoneda(ing.monto)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tabla de Egresos */}
          <div className="tabla-container">
            <h3>❌ Egresos Registrados</h3>
            <table className="tabla-datos">
              <thead><tr><th>Fecha</th><th>Concepto</th><th>Categoría</th><th>Monto</th></tr></thead>
              <tbody>
                {egresos.map((eg) => (
                  <tr key={eg.id}><td>{new Date(eg.fecha).toLocaleDateString()}</td><td>{eg.concepto}</td><td><span className="badge">{eg.categoria}</span></td><td>{formatearMoneda(eg.monto)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- Modal para crear Ingreso/Egreso --- */}
      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{tipoFormulario === 'ingreso' ? '✅ Nuevo Ingreso' : '❌ Nuevo Egreso'}</h2>
              <button className="btn-cerrar" onClick={() => setMostrarModal(false)}>✕</button>
            </div>
            <div className="modal-body form-grid">
              <div className="form-group">
                <label>Concepto *</label>
                <input name="concepto" type="text" onChange={manejarCambioFormulario} placeholder="Ej: Pago cuota admin, Compra de focos..." />
              </div>
              <div className="form-group">
                <label>Monto *</label>
                <input name="monto" type="number" step="0.01" onChange={manejarCambioFormulario} placeholder="Ej: 150000" />
              </div>
              {tipoFormulario === 'egreso' && (
                <div className="form-group">
                  <label>Categoría *</label>
                  <select name="categoria" value={(formulario as Partial<Egreso>).categoria} onChange={manejarCambioFormulario}>
                    <option value="MANTENIMIENTO">Mantenimiento</option>
                    <option value="SERVICIOS">Servicios Públicos</option>
                    <option value="SUELDOS">Sueldos y Salarios</option>
                    <option value="ADMIN">Administrativos</option>
                    <option value="LIMPIEZA">Limpieza</option>
                    <option value="SEGURIDAD">Seguridad</option>
                    <option value="OTROS">Otros</option>
                  </select>
                </div>
              )}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Descripción (Opcional)</label>
                <input name="descripcion" type="text" onChange={manejarCambioFormulario} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setMostrarModal(false)}>Cancelar</button>
              <button className="btn-primary" onClick={guardarRegistro}>Guardar Registro</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}