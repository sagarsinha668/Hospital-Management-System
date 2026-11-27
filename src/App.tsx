import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';
import ServerWakeGate from './components/common/ServerWakeGate';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      {/* Wait for the (possibly sleeping) API before AuthProvider checks the session */}
      <ServerWakeGate>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ServerWakeGate>
    </BrowserRouter>
  );
}

export default App;
