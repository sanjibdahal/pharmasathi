import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserContext, API } from '../App';
import axios from 'axios';
import { toast } from 'sonner';
import { User, MessageCircle, Video, HeartPulse, LogOut, CheckCircle } from 'lucide-react';

const PharmacistDashboard = () => {
  const { language, user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const [queries, setQueries] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'pharmacist') {
      navigate('/');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [queriesRes, consultationsRes] = await Promise.all([
        axios.get(`${API}/queries`),
        axios.get(`${API}/consultations?status=waiting`)
      ]);
      setQueries(queriesRes.data.filter(q => q.status !== 'pending'));
      setConsultations(consultationsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (queryId) => {
    if (!review.trim()) {
      toast.error(language === 'en' ? 'Please enter your review' : 'कृपया आफ्नो समीक्षा इन्टर गर्नुहोस्');
      return;
    }

    try {
      await axios.patch(`${API}/queries/${queryId}/review`, {
        specialist_response: review,
        reviewed_by: user.name
      });
      toast.success(language === 'en' ? 'Review submitted successfully' : 'समीक्षा सफलतापूर्वक पेश गरियो');
      setReview('');
      setSelectedQuery(null);
      await fetchData();
    } catch (error) {
      toast.error('Error submitting review');
    }
  };

  const acceptConsultation = async (consultationId) => {
    try {
      await axios.patch(`${API}/consultations/${consultationId}/accept?pharmacist_id=${user.id}&pharmacist_name=${user.name}`);
      toast.success(language === 'en' ? 'Consultation accepted' : 'परामर्श स्वीकार गरियो');
      await fetchData();
    } catch (error) {
      toast.error('Error accepting consultation');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user || user.role !== 'pharmacist') return null;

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
            <button onClick={handleLogout} className="btn btn-secondary">
              <LogOut size={18} />
              {language === 'en' ? 'Logout' : 'बाहिर निस्कनुहोस्'}
            </button>
          </div>
        </div>
      </nav>

      <div className="content-section">
        <div className="section-header">
          <h2>{language === 'en' ? 'Pharmacist Dashboard' : 'फार्मासिस्ट ड्यासबोर्ड'}</h2>
          <p>{language === 'en' ? `Welcome, Dr. ${user.name}` : `स्वागत छ, Dr. ${user.name}`}</p>
        </div>

        {/* User Info Card */}
        <div className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)', color: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={40} />
            </div>
            <div>
              <h3 style={{ marginBottom: '0.5rem' }}>Dr. {user.name}</h3>
              <p style={{ opacity: 0.9 }}>{language === 'en' ? 'Licensed Pharmacist' : 'इजाजतपत्र प्राप्त फार्मासिस्ट'}</p>
              <p style={{ opacity: 0.9 }}>{user.email}</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
          <div className="card" style={{ background: 'rgba(255, 152, 0, 0.1)' }}>
            <MessageCircle size={32} color="#ff9800" style={{ marginBottom: '0.75rem' }} />
            <h2 style={{ color: '#f57c00', marginBottom: '0.5rem' }}>
              {queries.filter(q => q.status === 'ai_responded').length}
            </h2>
            <p style={{ color: '#616161' }}>{language === 'en' ? 'Pending Reviews' : 'समीक्षा बाँकी'}</p>
          </div>
          <div className="card" style={{ background: 'rgba(67, 160, 71, 0.1)' }}>
            <CheckCircle size={32} color="#43a047" style={{ marginBottom: '0.75rem' }} />
            <h2 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>
              {queries.filter(q => q.status === 'specialist_reviewed').length}
            </h2>
            <p style={{ color: '#616161' }}>{language === 'en' ? 'Reviewed' : 'समीक्षा गरिएको'}</p>
          </div>
          <div className="card" style={{ background: 'rgba(33, 150, 243, 0.1)' }}>
            <Video size={32} color="#2196f3" style={{ marginBottom: '0.75rem' }} />
            <h2 style={{ color: '#1976d2', marginBottom: '0.5rem' }}>{consultations.length}</h2>
            <p style={{ color: '#616161' }}>{language === 'en' ? 'Waiting Consultations' : 'पर्खिरहेका परामर्शहरू'}</p>
          </div>
        </div>

        {/* Pending Consultations */}
        {consultations.length > 0 && (
          <div style={{ marginBottom: '3rem' }}>
            <h3 style={{ marginBottom: '1.5rem', color: '#2e7d32' }}>
              {language === 'en' ? 'Waiting Consultations' : 'पर्खिरहेका परामर्शहरू'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {consultations.map((consultation) => (
                <div key={consultation.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4>{consultation.user_name}</h4>
                      <p style={{ color: '#616161', marginTop: '0.5rem' }}>
                        <strong>{language === 'en' ? 'Type:' : 'प्रकार:'}</strong> {consultation.consultation_type}
                      </p>
                    </div>
                    <button 
                      onClick={() => acceptConsultation(consultation.id)} 
                      className="btn btn-primary"
                    >
                      {language === 'en' ? 'Accept' : 'स्वीकार गर्नुहोस्'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Queries to Review */}
        <div>
          <h3 style={{ marginBottom: '1.5rem', color: '#2e7d32' }}>
            {language === 'en' ? 'Queries to Review' : 'समीक्षा गर्न बाँकी प्रश्नहरू'}
          </h3>
          {loading ? (
            <p>{language === 'en' ? 'Loading...' : 'लोड हुँदैछ...'}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {queries.filter(q => q.status === 'ai_responded').map((query) => (
                <div key={query.id} className="card">
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <span style={{ 
                        fontSize: '0.875rem', 
                        fontWeight: 600,
                        color: '#ff9800',
                        background: 'rgba(255, 152, 0, 0.1)',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '6px'
                      }}>
                        {language === 'en' ? 'Needs Review' : 'समीक्षा आवश्यक'}
                      </span>
                    </div>
                    <h4 style={{ marginBottom: '0.5rem' }}>{query.user_name}</h4>
                  </div>

                  <div style={{ padding: '1rem', background: '#f5f5f5', borderRadius: '12px', marginBottom: '1rem' }}>
                    <strong style={{ color: '#2e7d32' }}>{language === 'en' ? 'Question:' : 'प्रश्न:'}</strong>
                    <p style={{ marginTop: '0.5rem', color: '#424242' }}>{query.query_text}</p>
                  </div>

                  {query.ai_response && (
                    <div style={{ padding: '1rem', background: 'rgba(67, 160, 71, 0.05)', borderRadius: '12px', borderLeft: '4px solid #43a047', marginBottom: '1rem' }}>
                      <strong style={{ color: '#43a047' }}>{language === 'en' ? 'AI Response:' : 'AI प्रतिक्रिया:'}</strong>
                      <p style={{ marginTop: '0.5rem', color: '#424242', lineHeight: 1.6 }}>{query.ai_response}</p>
                    </div>
                  )}

                  {selectedQuery === query.id ? (
                    <div>
                      <textarea
                        value={review}
                        onChange={(e) => setReview(e.target.value)}
                        placeholder={language === 'en' ? 'Enter your professional review...' : 'आफ्नो व्यावसायिक समीक्षा इन्टर गर्नुहोस्...'}
                        style={{
                          width: '100%',
                          minHeight: '120px',
                          padding: '1rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '12px',
                          fontSize: '1rem',
                          fontFamily: 'Poppins, sans-serif',
                          marginBottom: '1rem'
                        }}
                      />
                      <div style={{ display: 'flex', gap: '1rem' }}>
                        <button 
                          onClick={() => handleReview(query.id)} 
                          className="btn btn-primary"
                        >
                          <CheckCircle size={20} />
                          {language === 'en' ? 'Submit Review' : 'समीक्षा पेश गर्नुहोस्'}
                        </button>
                        <button 
                          onClick={() => { setSelectedQuery(null); setReview(''); }} 
                          className="btn btn-secondary"
                        >
                          {language === 'en' ? 'Cancel' : 'रद्द गर्नुहोस्'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setSelectedQuery(query.id)} 
                      className="btn btn-primary"
                    >
                      {language === 'en' ? 'Review This Query' : 'यो प्रश्न समीक्षा गर्नुहोस्'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PharmacistDashboard;
