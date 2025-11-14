import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import '@/App.css';
import Home from './pages/Home';
import Drugs from './pages/Drugs';
import DrugDetail from './pages/DrugDetail';
import Diseases from './pages/Diseases';
import DiseaseDetail from './pages/DiseaseDetail';
import HealthEducation from './pages/HealthEducation';
import Queries from './pages/Queries';
import Consultation from './pages/Consultation';
import Dashboard from './pages/Dashboard';
import PharmacistDashboard from './pages/PharmacistDashboard';
import { Toaster } from './components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const UserContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    const storedUser = localStorage.getItem('pharma_sathi_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('pharma_sathi_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('pharma_sathi_user');
  };

  return (
    <UserContext.Provider value={{ user, login, logout, language, setLanguage }}>
      <BrowserRouter>
        <div className="App">
          <Toaster position="top-right" />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/drugs" element={<Drugs />} />
            <Route path="/drugs/:id" element={<DrugDetail />} />
            <Route path="/diseases" element={<Diseases />} />
            <Route path="/diseases/:id" element={<DiseaseDetail />} />
            <Route path="/health-education" element={<HealthEducation />} />
            <Route path="/queries" element={<Queries />} />
            <Route path="/consultation" element={<Consultation />} />
            <Route 
              path="/dashboard" 
              element={user ? (user.role === 'pharmacist' ? <PharmacistDashboard /> : <Dashboard />) : <Navigate to="/" />} 
            />
          </Routes>
        </div>
      </BrowserRouter>
    </UserContext.Provider>
  );
}

export default App;
