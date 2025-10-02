// src/utils/videoDebugger.ts
// Utilidad para debugging del procesamiento de video

export async function testVideoEndpoints(frameBlob: Blob) {
  const baseUrl = '/api/seguridad/ia';
  const apiKey = 'MI_CLAVE_SUPER_SECRETA_12345';
  
  const testConfigs = [
    {
      name: 'Endpoint original con campo "imagen"',
      url: `${baseUrl}/control-vehicular/`,
      fieldName: 'imagen'
    },
    {
      name: 'Endpoint original con campo "image"',
      url: `${baseUrl}/control-vehicular/`,
      fieldName: 'image'
    },
    {
      name: 'Endpoint específico con campo "imagen"',
      url: `${baseUrl}/procesar-imagen/`,
      fieldName: 'imagen'
    },
    {
      name: 'Endpoint específico con campo "file"',
      url: `${baseUrl}/procesar-imagen/`,
      fieldName: 'file'
    }
  ];

  console.log('🧪 Iniciando pruebas de configuración para video...');
  
  for (const config of testConfigs) {
    try {
      console.log(`\n🔍 Probando: ${config.name}`);
      
      const formData = new FormData();
      formData.append(config.fieldName, frameBlob, 'frame.jpg');
      // ✅ AGREGAR EL CAMPO 'placa' REQUERIDO POR EL BACKEND
      formData.append('placa', 'DEBUG-VIDEO-001');
      
      const response = await fetch(config.url, {
        method: 'POST',
        headers: {
          'X-API-KEY': apiKey,
          // No incluir Content-Type para FormData
        },
        body: formData
      });
      
      console.log(`📊 ${config.name}: ${response.status} ${response.statusText}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ ¡ÉXITO! ${config.name}:`, data);
        return { success: true, config, data };
      } else {
        const errorText = await response.text();
        console.log(`❌ ${config.name}: ${errorText}`);
      }
      
    } catch (error) {
      console.log(`💥 ${config.name}: Error de red:`, error);
    }
  }
  
  return { success: false, message: 'Ninguna configuración funcionó' };
}

export function debugFrameCapture(video: HTMLVideoElement, canvas: HTMLCanvasElement): Blob | null {
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No se pudo obtener contexto 2D');
    
    // Configurar dimensiones
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    
    console.log('📹 Info del video:', {
      videoWidth: video.videoWidth,
      videoHeight: video.videoHeight,
      currentTime: video.currentTime,
      duration: video.duration,
      readyState: video.readyState
    });
    
    // Dibujar frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Verificar que se dibujó algo
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const hasContent = imageData.data.some(pixel => pixel !== 0);
    
    console.log('🖼️ Frame capturado:', {
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      hasContent,
      dataLength: imageData.data.length
    });
    
    if (!hasContent) {
      console.warn('⚠️ El frame capturado parece estar vacío');
    }
    
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          console.log('✅ Blob generado:', {
            size: blob.size,
            type: blob.type
          });
          resolve(blob);
        } else {
          reject(new Error('No se pudo generar blob'));
        }
      }, 'image/jpeg', 0.8);
    }) as any;
    
  } catch (error) {
    console.error('❌ Error en captura de frame:', error);
    return null;
  }
}