import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { UserContext, API } from '../App';
import axios from 'axios';
import { Search, Activity, HeartPulse } from 'lucide-react';

const Diseases = () => {
  const { language, user } = useContext(UserContext);
  const [diseases, setDiseases] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDiseases();
  }, [language, search]);

  const fetchDiseases = async () => {
    try {
      const response = await axios.get(`${API}/diseases?language=${language}&search=${search}`);
      setDiseases(response.data);
    } catch (error) {
      console.error('Error fetching diseases:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <nav className="navbar">
        <div className="navbar-content">
          <Link to="/" className="navbar-logo">
            <HeartPulse size={32} />
            <span>{language === 'en' ? 'Pharma Sathi' : 'फार्मा साथी'}</span>
          </Link>
          <div className="navbar-links">
            <Link to="/" className="nav-link">{language === 'en' ? 'Home' : 'गृहपृष्ठ'}</Link>
            {user && (
              <Link to="/dashboard" className="nav-link">
                {language === 'en' ? 'Dashboard' : 'ड्यासबोर्ड'}
              </Link>
            )}
          </div>
        </div>
      </nav>

      <div className="content-section">
        <div className="section-header">
          <h2>{language === 'en' ? 'Disease Information' : 'रोग जानकारी'}</h2>
          <p>
            {language === 'en' 
              ? 'Learn about common diseases with symptoms, prevention, and treatment' 
              : 'लक्षण, रोकथाम र उपचारको साथ सामान्य रोगहरूको बारेमा जान्नुहोस्'}
          </p>
        </div>

        <div className="search-bar">
          <Search size={20} color="#616161" />
          <input
            type="text"
            placeholder={language === 'en' ? 'Search diseases by name or symptoms...' : 'नाम वा लक्षणद्वारा रोगहरू खोज्नुहोस्...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p>{language === 'en' ? 'Loading diseases...' : 'रोगहरू लोड हुँदैछ...'}</p>
          </div>
        ) : diseases.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <Activity size={64} color="#bdbdbd" style={{ margin: '0 auto 1rem' }} />
            <p style={{ color: '#757575' }}>
              {language === 'en' ? 'No diseases found. Try a different search.' : 'कुनै रोग भेटिएन। फरक खोजी प्रयास गर्नुहोस्।'}
            </p>
          </div>
        ) : (
          <div className="cards-grid">
            {diseases.map((disease) => (
              <Link key={disease.id} to={`/diseases/${disease.id}`} style={{ textDecoration: 'none' }}>
                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <Activity size={24} color="#43a047" />
                    <h3>{disease.name}</h3>
                  </div>
                  <p style={{ marginBottom: '0.75rem' }}>
                    <strong>{language === 'en' ? 'Symptoms:' : 'लक्षणहरू:'}</strong> {disease.symptoms.substring(0, 100)}...
                  </p>
                  <p style={{ color: '#43a047', fontWeight: 600, marginTop: '1rem' }}>
                    {language === 'en' ? 'Learn More →' : 'थप जान्नुहोस् →'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Diseases;
