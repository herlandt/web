// src/components/security/VideoProcessor.tsx

import { useState, useRef, useEffect } from 'react';
import { securityService } from '../../services/api';
import type { ControlAccesoResponse } from '../../services/api';
import { testVideoEndpoints } from '../../utils/videoDebugger';
import './VideoProcessor.css';

interface VideoProcessorProps {
  onDetection?: (result: ControlAccesoResponse) => void;
}

export default function VideoProcessor({ onDetection }: VideoProcessorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState<ControlAccesoResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [useCamera, setUseCamera] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setUseCamera(true);
        setError(null);
      }
    } catch (err) {
      setError('No se pudo acceder a la cámara. Usa el video de prueba.');
      console.error('Error accessing camera:', err);
    }
  };

  const loadTestVideo = () => {
    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.src = '/test_video.mp4';
      videoRef.current.load();
      setUseCamera(false);
      setError(null);
    }
  };

  const captureFrame = (): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      if (!videoRef.current || !canvasRef.current) {
        reject(new Error('Referencias de video o canvas no disponibles'));
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('No se pudo obtener contexto 2D del canvas'));
        return;
      }

      // Configurar canvas con las dimensiones del video
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      // Dibujar frame actual
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convertir canvas a Blob
      canvas.toBlob((blob) => {
        if (blob) {
          console.log('✅ Blob creado:', blob.size, 'bytes');
          resolve(blob);
        } else {
          reject(new Error('No se pudo crear blob desde canvas'));
        }
      }, 'image/jpeg', 0.8);
    });
  };

  const processFrame = async () => {
    if (isProcessing) return;

    try {
      setIsProcessing(true);
      setError(null);

      const frameBlob = await captureFrame();
      if (!frameBlob) {
        throw new Error('No se pudo capturar el frame');
      }

      // Probar múltiples configuraciones si hay error
      console.log('📸 Intentando envío estándar...');
      
      try {
        // Intento estándar primero
        const formData = new FormData();
        formData.append('imagen', frameBlob, 'frame.jpg');
        // ✅ AGREGAR EL CAMPO 'placa' REQUERIDO POR EL BACKEND
        formData.append('placa', 'VIDEO-001'); // Placa identificadora para procesamiento de video

        console.log('📸 Enviando frame al servidor...');
        console.log('📦 FormData preparado:', {
          size: frameBlob.size,
          type: frameBlob.type,
          filename: 'frame.jpg',
          placa: 'VIDEO-001'
        });
        
        const response = await securityService.controlVehicularIAImagen(formData);
        const result = response.data;
        
        setLastResult(result);
        onDetection?.(result);
        console.log('🎯 Detección de IA:', result);
        
      } catch (standardError: any) {
        console.log('❌ Error en método estándar, probando configuraciones alternativas...');
        
        // Si el método estándar falla, probar configuraciones alternativas
        const debugResult = await testVideoEndpoints(frameBlob);
        
        if (debugResult.success) {
          console.log('✅ ¡Configuración exitosa encontrada!', debugResult.config);
          setLastResult(debugResult.data);
          onDetection?.(debugResult.data);
        } else {
          throw standardError; // Lanzar el error original si nada funciona
        }
      }

    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || err.message;
      setError(`Error de procesamiento: ${errorMsg}`);
      console.error('❌ Error procesando frame:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const debugAllConfigurations = async () => {
    if (isProcessing) return;
    
    try {
      setIsProcessing(true);
      setError(null);
      
      const frameBlob = await captureFrame();
      if (!frameBlob) {
        throw new Error('No se pudo capturar frame para debug');
      }
      
      console.log('🧪 Ejecutando debug completo de configuraciones...');
      const result = await testVideoEndpoints(frameBlob);
      
      if (result.success) {
        setLastResult(result.data);
        setError(null);
      } else {
        setError('Ninguna configuración de endpoint funcionó');
      }
      
    } catch (err: any) {
      setError(`Error en debug: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const startAutoProcessing = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    intervalRef.current = setInterval(processFrame, 3000); // Cada 3 segundos
  };

  const stopAutoProcessing = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopAutoProcessing();
      // Detener cámara al desmontar
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleVideoLoad = () => {
    setIsVideoLoaded(true);
    setError(null);
  };

  const handleVideoError = () => {
    setError('No se pudo cargar el video test_video.mp4. Verifica que esté en la carpeta /public');
    setIsVideoLoaded(false);
  };

  return (
    <div className="video-processor">
      <div className="video-controls">
        <button 
          className="btn-secondary" 
          onClick={startCamera}
          disabled={isProcessing}
        >
          📹 Usar Cámara
        </button>
        <button 
          className="btn-secondary" 
          onClick={loadTestVideo}
          disabled={isProcessing}
        >
          🎬 Usar Video Test
        </button>
        <button 
          className="btn-primary" 
          onClick={processFrame}
          disabled={isProcessing || (!useCamera && !isVideoLoaded)}
        >
          {isProcessing ? '🔄 Procesando...' : '📸 Analizar Frame'}
        </button>
      </div>

      <div className="video-container">
        <video 
          ref={videoRef}
          autoPlay
          muted
          playsInline
          onLoadedData={handleVideoLoad}
          onError={handleVideoError}
          style={{ width: '100%', maxWidth: '640px', height: 'auto' }}
        />
        <canvas 
          ref={canvasRef} 
          style={{ display: 'none' }} 
        />
      </div>

      <div className="processing-controls">
        <button 
          className="btn-success" 
          onClick={startAutoProcessing}
          disabled={isProcessing || (!useCamera && !isVideoLoaded)}
        >
          ▶️ Iniciar Procesamiento Automático
        </button>
        <button 
          className="btn-warning" 
          onClick={stopAutoProcessing}
        >
          ⏹️ Detener Procesamiento
        </button>
        <button 
          className="btn-secondary" 
          onClick={debugAllConfigurations}
          disabled={isProcessing || (!useCamera && !isVideoLoaded)}
          style={{ backgroundColor: '#6f42c1', color: 'white' }}
        >
          🧪 Debug Configuraciones
        </button>
      </div>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {lastResult && (
        <div className={`result-display ${lastResult.acceso_permitido ? 'success' : 'denied'}`}>
          <h4>🎯 Última Detección:</h4>
          <p><strong>Matrícula:</strong> {lastResult.placa}</p>
          <p><strong>Estado:</strong> {lastResult.mensaje}</p>
          <p><strong>Acceso:</strong> {lastResult.acceso_permitido ? '✅ PERMITIDO' : '❌ DENEGADO'}</p>
        </div>
      )}

      <div className="instructions">
        <h4>📋 Instrucciones:</h4>
        <ul>
          <li><strong>Video Test:</strong> Coloca <code>test_video.mp4</code> en la carpeta <code>/public</code></li>
          <li><strong>Cámara:</strong> Permite el acceso cuando el navegador lo solicite</li>
          <li><strong>Procesamiento:</strong> Manual (un frame) o automático (cada 3 segundos)</li>
          <li><strong>Resultados:</strong> Se muestran en tiempo real con estado de acceso</li>
        </ul>
      </div>
    </div>
  );
}