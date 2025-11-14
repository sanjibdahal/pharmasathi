import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { UserContext, API } from '../App';
import axios from 'axios';
import { Search, Pill, HeartPulse } from 'lucide-react';

const Drugs = () => {
  const { language, user } = useContext(UserContext);
  const [drugs, setDrugs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrugs();
  }, [language, search]);

  const fetchDrugs = async () => {
    try {
      const response = await axios.get(`${API}/drugs?language=${language}&search=${search}`);
      setDrugs(response.data);
    } catch (error) {
      console.error('Error fetching drugs:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <nav className="navbar" data-testid="navbar">
        <div className="navbar-content">
          <Link to="/" className="navbar-logo" data-testid="logo-link">
            <HeartPulse size={32} />
            <span>{language === 'en' ? 'Pharma Sathi' : 'फार्मा साथी'}</span>
          </Link>
          <div className="navbar-links">
            <Link to="/" className="nav-link" data-testid="home-link">{language === 'en' ? 'Home' : 'गृहपृष्ठ'}</Link>
            {user && (
              <Link to="/dashboard" className="nav-link" data-testid="dashboard-link">
                {language === 'en' ? 'Dashboard' : 'ड्यासबोर्ड'}
              </Link>
            )}
          </div>
        </div>
      </nav>

      <div className="content-section" data-testid="drugs-section">
        <div className="section-header">
          <h2 data-testid="page-title">{language === 'en' ? 'Drug Information Database' : 'औषधि जानकारी डाटाबेस'}</h2>
          <p data-testid="page-description">
            {language === 'en' 
              ? 'Search for comprehensive information about medicines' 
              : 'औषधिहरूको बारेमा विस्तृत जानकारी खोज्नुहोस्'}
          </p>
        </div>

        <div className="search-bar" data-testid="search-bar">
          <Search size={20} color="#616161" />
          <input
            type="text"
            placeholder={language === 'en' ? 'Search drugs by name or purpose...' : 'नाम वा उद्देश्यद्वारा औषधि खोज्नुहोस्...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="search-input"
          />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }} data-testid="loading-indicator">
            <p>{language === 'en' ? 'Loading drugs...' : 'औषधिहरू लोड हुँदैछ...'}</p>
          </div>
        ) : drugs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }} data-testid="no-drugs-message">
            <Pill size={64} color="#bdbdbd" style={{ margin: '0 auto 1rem' }} />
            <p style={{ color: '#757575' }}>
              {language === 'en' ? 'No drugs found. Try a different search.' : 'कुनै औषधि भेटिएन। फरक खोजी प्रयास गर्नुहोस्।'}
            </p>
          </div>
        ) : (
          <div className="cards-grid" data-testid="drugs-grid">
            {drugs.map((drug) => (
              <Link 
                key={drug.id} 
                to={`/drugs/${drug.id}`} 
                style={{ textDecoration: 'none' }}
                data-testid={`drug-card-${drug.id}`}
              >
                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <Pill size={24} color="#43a047" />
                    <h3>{drug.name}</h3>
                  </div>
                  <p style={{ marginBottom: '0.75rem' }}>
                    <strong>{language === 'en' ? 'Purpose:' : 'उद्देश्य:'}</strong> {drug.purpose}
                  </p>
                  <p style={{ marginBottom: '0.75rem' }}>
                    <strong>{language === 'en' ? 'Dosage:' : 'खुराक:'}</strong> {drug.dosage}
                  </p>
                  <p style={{ color: '#43a047', fontWeight: 600, marginTop: '1rem' }}>
                    {language === 'en' ? 'View Details →' : 'विवरण हेर्नुहोस् →'}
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

export default Drugs;
