// En: src/pages/VehicleTestingPage.tsx

import { useState } from 'react';
import { usePermissions } from '../hooks/useAuth';
import { securityService } from '../services/api';
import type { ControlAccesoResponse } from '../services/api';
import VideoProcessor from '../components/security/VideoProcessor';
import './PaginasModulos.css';

export default function VehicleTestingPage() {
  const permisos = usePermissions();
  const [placa, setPlaca] = useState('');
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState<ControlAccesoResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modoActivo, setModoActivo] = useState<'simulador' | 'video'>('simulador');

  const handleVerificarPlaca = async () => {
    if (!placa.trim()) {
      setError('Por favor ingresa una placa');
      return;
    }

    setCargando(true);
    setError(null);
    setResultado(null);

    try {
      console.log('🔍 Verificando placa:', placa);
      const response = await securityService.controlVehicularIA(placa.toUpperCase().trim(), 'INGRESO');
      
      console.log('📊 Respuesta del servidor:', response.data);
      setResultado(response.data);
      
    } catch (err: any) {
      console.error('❌ Error:', err);
      setError(err.message || 'Error desconocido');
    } finally {
      setCargando(false);
    }
  };

  const handleVideoDetection = (result: ControlAccesoResponse) => {
    setResultado(result);
    setError(null);
  };

  if (!permisos.canAccessSecurity) {
    return (
      <div className="sin-permisos">
        <h2>🚫 Acceso Denegado</h2>
        <p>No tienes permisos para esta funcionalidad.</p>
      </div>
    );
  }

  return (
    <div className="modulo-page">
      <div className="page-header">
        <h1>🔬 Testing de IA - Control Vehicular</h1>
        <p className="page-subtitle">
          Prueba el reconocimiento vehicular con simulador de texto o video/cámara real
        </p>
      </div>

      <div className="contenido">
        {/* Selector de Modo */}
        <div className="mode-selector" style={{ textAlign: 'center', marginBottom: '30px' }}>
          <button 
            className="btn-mode"
            style={{
              padding: '12px 24px',
              margin: '0 8px',
              border: modoActivo === 'simulador' ? '2px solid #007bff' : '2px solid #dee2e6',
              background: modoActivo === 'simulador' ? '#007bff' : 'white',
              color: modoActivo === 'simulador' ? 'white' : 'black',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.3s ease'
            }}
            onClick={() => setModoActivo('simulador')}
          >
            📝 Simulador de Texto
          </button>
          <button 
            className="btn-mode"
            style={{
              padding: '12px 24px',
              margin: '0 8px',
              border: modoActivo === 'video' ? '2px solid #007bff' : '2px solid #dee2e6',
              background: modoActivo === 'video' ? '#007bff' : 'white',
              color: modoActivo === 'video' ? 'white' : 'black',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.3s ease'
            }}
            onClick={() => setModoActivo('video')}
          >
            🎥 Video/Cámara
          </button>
        </div>

        {/* Simulador de Texto */}
        {modoActivo === 'simulador' && (
          <div className="tabla-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ padding: '20px' }}>
              <h3>Simulador de Lector de Matrículas</h3>
              <p style={{ marginBottom: '20px', color: '#666' }}>
                Ingresa una matrícula para simular su detección y enviarla al sistema de control de acceso.
              </p>
              <div className="form-group">
                <label>Matrícula (Placa)</label>
                <input
                  type="text"
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                  placeholder="Ej: ABC1234"
                  maxLength={10}
                  style={{ textTransform: 'uppercase' }}
                />
              </div>
              <button className="btn-primary" onClick={handleVerificarPlaca} disabled={cargando || !placa.trim()}>
                {cargando ? '🔄 Verificando...' : '🔍 Verificar Acceso'}
              </button>

              {/* Botones de prueba */}
              <div style={{ marginTop: '20px' }}>
                <h4>🧪 Placas de Prueba:</h4>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
                  <button 
                    className="btn-secondary" 
                    onClick={() => setPlaca('ABC123')}
                    style={{ padding: '8px 12px', fontSize: '14px' }}
                  >
                    ABC123 (Autorizada)
                  </button>
                  <button 
                    className="btn-secondary" 
                    onClick={() => setPlaca('DEF456')}
                    style={{ padding: '8px 12px', fontSize: '14px' }}
                  >
                    DEF456 (Autorizada)
                  </button>
                  <button 
                    className="btn-secondary" 
                    onClick={() => setPlaca('XXX999')}
                    style={{ padding: '8px 12px', fontSize: '14px' }}
                  >
                    XXX999 (No registrada)
                  </button>
                  <button 
                    className="btn-secondary" 
                    onClick={() => setPlaca('GHI345')}
                    style={{ padding: '8px 12px', fontSize: '14px' }}
                  >
                    GHI345 (Sin asignar)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Procesador de Video */}
        {modoActivo === 'video' && (
          <div className="tabla-container">
            <VideoProcessor onDetection={handleVideoDetection} />
          </div>
        )}

        {/* Resultado Unificado */}
        {(resultado || error) && (
          <div className="tabla-container" style={{ maxWidth: '600px', margin: '30px auto 0' }}>
            <div style={{ padding: '20px', borderTop: '1px solid #e1e5e9' }}>
              <h4>🎯 Último Resultado:</h4>
              {error && <div className="alerta-warning" style={{ backgroundColor: '#f8d7da', color: '#721c24' }}>{error}</div>}
              {resultado && (
                <div 
                  className="alerta-warning" 
                  style={{
                    backgroundColor: resultado.acceso_permitido ? '#d4edda' : '#f8d7da',
                    color: resultado.acceso_permitido ? '#155724' : '#721c24',
                    fontWeight: 'bold',
                  }}
                >
                  <p>Matrícula: {resultado.placa}</p>
                  <p>Resultado: {resultado.mensaje}</p>
                  <p>Acceso: {resultado.acceso_permitido ? '✅ PERMITIDO' : '❌ DENEGADO'}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}