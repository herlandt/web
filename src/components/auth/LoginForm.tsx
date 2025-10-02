import { useState } from 'react';
import { useAuthState } from '../../hooks/useAuth';
import { config } from '../../config';

interface LoginFormData {
  username: string;
  password: string;
}

export default function LoginForm() {
  const [formData, setFormData] = useState<LoginFormData>({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuthState();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const success = await login(formData.username, formData.password);
      if (!success) {
        setError('Invalid credentials. Please try again.');
      }
    } catch (err) {
      setError('Login failed. Please check your connection and try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const fillTestCredentials = (userType: keyof typeof config.testCredentials) => {
    const credentials = config.testCredentials[userType];
    setFormData({
      username: credentials.username,
      password: credentials.password
    });
  };

  return (
    <div className="login-container">
      <form onSubmit={handleSubmit} className="login-form">
        <h1>Condominium Management System</h1>
        
        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="username">Username:</label>
          <input
            id="username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleInputChange}
            required
            disabled={loading}
            autoComplete="username"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password:</label>
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleInputChange}
            required
            disabled={loading}
            autoComplete="current-password"
          />
        </div>

        <button 
          type="submit" 
          disabled={loading || !formData.username || !formData.password}
          className="login-button"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>

        {/* Development: Quick test user buttons */}
        {import.meta.env.DEV && (
          <div className="test-users">
            <h3>Test Users (Development)</h3>
            <div className="test-buttons">
              <button 
                type="button" 
                onClick={() => fillTestCredentials('admin')}
                className="test-btn admin"
              >
                Admin (Full Access)
              </button>
              <button 
                type="button" 
                onClick={() => fillTestCredentials('resident')}
                className="test-btn resident"
              >
                Resident (Limited)
              </button>
              <button 
                type="button" 
                onClick={() => fillTestCredentials('security')}
                className="test-btn security"
              >
                Security Guard
              </button>
              <button 
                type="button" 
                onClick={() => fillTestCredentials('maintenance')}
                className="test-btn maintenance"
              >
                Maintenance
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}