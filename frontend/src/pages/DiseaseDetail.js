import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { UserContext, API } from '../App';
import axios from 'axios';
import { ArrowLeft, HeartPulse } from 'lucide-react';

const DiseaseDetail = () => {
  const { id } = useParams();
  const { language } = useContext(UserContext);
  const [disease, setDisease] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDisease();
  }, [id]);

  const fetchDisease = async () => {
    try {
      const response = await axios.get(`${API}/diseases/${id}`);
      setDisease(response.data);
    } catch (error) {
      console.error('Error fetching disease:', error);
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

  if (!disease) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Disease not found</p>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <nav className="navbar">
        <div className="navbar-content">
          <Link to="/" className="navbar-logo">
            <HeartPulse size={32} />
            <span>{language === 'en' ? 'Pharma Sathi' : 'फार्मा साथी'}</span>
          </Link>
        </div>
      </nav>

      <div className="content-section">
        <Link to="/diseases" className="btn btn-secondary" style={{ marginBottom: '2rem', display: 'inline-flex' }}>
          <ArrowLeft size={20} /> {language === 'en' ? 'Back to Diseases' : 'रोगहरूमा फर्कनुहोस्'}
        </Link>

        <div className="card" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h1 style={{ color: '#2e7d32', marginBottom: '2rem' }}>{disease.name}</h1>
          
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <div>
              <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Causes' : 'कारणहरू'}</h3>
              <p>{disease.causes}</p>
            </div>

            {disease.pathophysiology && (
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Pathophysiology' : 'रोगविज्ञान'}</h3>
                <p>{disease.pathophysiology}</p>
              </div>
            )}

            <div>
              <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Symptoms' : 'लक्षणहरू'}</h3>
              <p>{disease.symptoms}</p>
            </div>

            {disease.diagnosis && (
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Diagnosis' : 'निदान'}</h3>
                <p>{disease.diagnosis}</p>
              </div>
            )}

            <div>
              <h3 style={{ color: '#43a047', marginBottom: '0.5rem' }}>{language === 'en' ? 'Preventive Measures' : 'रोकथाम उपायहरू'}</h3>
              <p>{disease.preventive_measures}</p>
            </div>

            {disease.otc_drugs && (
              <div>
                <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'OTC Drugs' : 'ओटीसी औषधिहरू'}</h3>
                <p>{disease.otc_drugs}</p>
              </div>
            )}

            <div>
              <h3 style={{ color: '#424242', marginBottom: '0.5rem' }}>{language === 'en' ? 'Advice' : 'सल्लाह'}</h3>
              <p>{disease.advice}</p>
            </div>

            {disease.images && disease.images.length > 0 && (
              <div>
                <h3 style={{ color: '#424242', marginBottom: '1rem' }}>{language === 'en' ? 'Images' : 'तस्बिरहरू'}</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  {disease.images.map((img, idx) => (
                    <img key={idx} src={img} alt={`Disease ${idx + 1}`} style={{ width: '100%', borderRadius: '8px' }} />
                  ))}
                </div>
              </div>
            )}

            {disease.videos && disease.videos.length > 0 && (
              <div>
                <h3 style={{ color: '#424242', marginBottom: '1rem' }}>{language === 'en' ? 'Videos' : 'भिडियोहरू'}</h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {disease.videos.map((video, idx) => (
                    <div key={idx} style={{ aspectRatio: '16/9' }}>
                      <iframe
                        src={video}
                        style={{ width: '100%', height: '100%', borderRadius: '8px', border: 'none' }}
                        allowFullScreen
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiseaseDetail;
