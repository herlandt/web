import './LoadingSpinner.css';

interface LoadingSpinnerProps {
  mensaje?: string;
  tamaño?: 'pequeño' | 'mediano' | 'grande';
}

export default function LoadingSpinner({ 
  mensaje = 'Cargando...', 
  tamaño = 'mediano' 
}: LoadingSpinnerProps) {
  return (
    <div className="loading-container">
      <div className={`loading-spinner ${tamaño}`}>
        <div className="spinner"></div>
      </div>
      <p className="loading-mensaje">{mensaje}</p>
    </div>
  );
}