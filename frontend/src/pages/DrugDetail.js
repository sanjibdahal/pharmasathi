import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { UserContext, API } from '../App';
import axios from 'axios';
import { ArrowLeft, HeartPulse } from 'lucide-react';

const DrugDetail = () => {
  const { id } = useParams();
  const { language } = useContext(UserContext);
  const [drug, setDrug] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrug();
  }, [id]);

  const fetchDrug = async () => {
    try {
      const response = await axios.get(`${API}/drugs/${id}`);
      setDrug(response.data);
    } catch (error) {
      console.error('Error fetching drug:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!drug) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Drug not found</p>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <nav className="navbar" data-testid="navbar">
        <div className="navbar-content">
          <Link to="/" className="navbar-logo">
            <HeartPulse size={32} />
            <span>{language === 'en' ? 'Pharma Sathi' : 'फार्मा साथी'}</span>
          </Link>
        </div>
      </nav>

      <div className="content-section">
        <Link to="/drugs" className="btn btn-secondary" style={{ marginBottom: '2rem', display: 'inline-flex' }}>
          <ArrowLeft size={20} /> {language === 'en' ? 'Back to Drugs' : 'औषधिहरूमा फर्कनुहोस्'}
        </Link>

        <div className="card" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h1 style={{ color: '#2e7d32', marginBottom: '2rem' }}>{drug.name}</h1>
          
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <div>
              <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Purpose/Indication' : 'उद्देश्य'}</h3>
              <p>{drug.purpose}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Dosage' : 'खुराक'}</h3>
                <p>{drug.dosage}</p>
              </div>
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Frequency' : 'आवृत्ति'}</h3>
                <p>{drug.frequency}</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Duration' : 'अवधि'}</h3>
                <p>{drug.duration}</p>
              </div>
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Route of Administration' : 'प्रशासन मार्ग'}</h3>
                <p>{drug.route_of_administration}</p>
              </div>
            </div>

            <div>
              <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Timing' : 'समय'}</h3>
              <p>{drug.timing}</p>
            </div>

            {drug.special_information && (
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Special Information' : 'विशेष जानकारी'}</h3>
                <p>{drug.special_information}</p>
              </div>
            )}

            {drug.side_effects && (
              <div>
                <h3 style={{ color: '#e53935', marginBottom: '0.5rem' }}>{language === 'en' ? 'Possible Side Effects' : 'सम्भावित साइड इफेक्टहरू'}</h3>
                <p>{drug.side_effects}</p>
              </div>
            )}

            {drug.adverse_effects && (
              <div>
                <h3 style={{ color: '#e53935', marginBottom: '0.5rem' }}>{language === 'en' ? 'Adverse Effects' : 'प्रतिकूल प्रभावहरू'}</h3>
                <p>{drug.adverse_effects}</p>
              </div>
            )}

            {drug.preventive_measures && (
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Preventive Measures' : 'रोकथाम उपायहरू'}</h3>
                <p>{drug.preventive_measures}</p>
              </div>
            )}

            {drug.contraindications && (
              <div>
                <h3 style={{ color: '#e53935', marginBottom: '0.5rem' }}>{language === 'en' ? 'Contraindications' : 'विरोधाभास'}</h3>
                <p>{drug.contraindications}</p>
              </div>
            )}

            {drug.storage && (
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Storage' : 'भण्डारण'}</h3>
                <p>{drug.storage}</p>
              </div>
            )}

            {drug.precautions && (
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Precautions' : 'सावधानीहरू'}</h3>
                <p>{drug.precautions}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DrugDetail;
