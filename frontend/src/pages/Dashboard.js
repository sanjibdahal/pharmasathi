import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserContext, API } from '../App';
import axios from 'axios';
import { User, MessageCircle, Video, HeartPulse, LogOut } from 'lucide-react';

const Dashboard = () => {
  const { language, user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const [queries, setQueries] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    fetchUserData();
  }, [user]);

  const fetchUserData = async () => {
    try {
      const [queriesRes, consultationsRes] = await Promise.all([
        axios.get(`${API}/queries?user_id=${user.id}`),
        axios.get(`${API}/consultations?user_id=${user.id}`)
      ]);
      setQueries(queriesRes.data);
      setConsultations(consultationsRes.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return null;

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
          <h2>{language === 'en' ? 'My Dashboard' : 'मेरो ड्यासबोर्ड'}</h2>
          <p>{language === 'en' ? `Welcome back, ${user.name}!` : `फेरि स्वागत छ, ${user.name}!`}</p>
        </div>

        {/* User Info Card */}
        <div className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, #43a047 0%, #2e7d32 100%)', color: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={40} />
            </div>
            <div>
              <h3 style={{ marginBottom: '0.5rem', color: 'white' }}>{user.name}</h3>
              <p style={{ opacity: 0.9, color: 'white' }}>{user.email}</p>
              {user.phone && <p style={{ opacity: 0.9, color: 'white' }}>{user.phone}</p>}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
          <div className="card" style={{ background: 'rgba(67, 160, 71, 0.1)' }}>
            <MessageCircle size={32} color="#43a047" style={{ marginBottom: '0.75rem' }} />
            <h2 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>{queries.length}</h2>
            <p style={{ color: '#616161' }}>{language === 'en' ? 'Total Queries' : 'कुल प्रश्नहरू'}</p>
          </div>
          <div className="card" style={{ background: 'rgba(33, 150, 243, 0.1)' }}>
            <Video size={32} color="#2196f3" style={{ marginBottom: '0.75rem' }} />
            <h2 style={{ color: '#1976d2', marginBottom: '0.5rem' }}>{consultations.length}</h2>
            <p style={{ color: '#616161' }}>{language === 'en' ? 'Total Consultations' : 'कुल परामर्शहरू'}</p>
          </div>
        </div>

        {/* Recent Queries */}
        <div style={{ marginBottom: '3rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: '#2e7d32' }}>
            {language === 'en' ? 'Recent Queries' : 'हालैका प्रश्नहरू'}
          </h3>
          {loading ? (
            <p>{language === 'en' ? 'Loading...' : 'लोड हुँदैछ...'}</p>
          ) : queries.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <MessageCircle size={48} color="#bdbdbd" style={{ margin: '0 auto 1rem' }} />
              <p style={{ color: '#757575' }}>
                {language === 'en' ? 'No queries yet' : 'अहिलेसम्म कुनै प्रश्नहरू छैनन्'}
              </p>
              <button onClick={() => navigate('/queries')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                {language === 'en' ? 'Ask Your First Question' : 'आफ्नो पहिलो प्रश्न सोध्नुहोस्'}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {queries.slice(0, 3).map((query) => (
                <div key={query.id} className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <span style={{ 
                      fontSize: '0.875rem', 
                      fontWeight: 600,
                      color: query.status === 'specialist_reviewed' ? '#43a047' : '#ff9800',
                      background: query.status === 'specialist_reviewed' ? 'rgba(67, 160, 71, 0.1)' : 'rgba(255, 152, 0, 0.1)',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '6px'
                    }}>
                      {query.status === 'specialist_reviewed' 
                        ? (language === 'en' ? 'Reviewed' : 'समीक्षित')
                        : (language === 'en' ? 'AI Response' : 'AI प्रतिक्रिया')}
                    </span>
                  </div>
                  <p style={{ marginBottom: '0.5rem', color: '#424242' }}>{query.query_text.substring(0, 100)}...</p>
                </div>
              ))}
              <button onClick={() => navigate('/queries')} className="btn btn-secondary">
                {language === 'en' ? 'View All Queries' : 'सबै प्रश्नहरू हेर्नुहोस्'}
              </button>
            </div>
          )}
        </div>

        {/* Recent Consultations */}
        <div>
          <h3 style={{ marginBottom: '1.5rem', color: '#2e7d32' }}>
            {language === 'en' ? 'Recent Consultations' : 'हालैका परामर्शहरू'}
          </h3>
          {consultations.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <Video size={48} color="#bdbdbd" style={{ margin: '0 auto 1rem' }} />
              <p style={{ color: '#757575' }}>
                {language === 'en' ? 'No consultations yet' : 'अहिलेसम्म कुनै परामर्शहरू छैनन्'}
              </p>
              <button onClick={() => navigate('/consultation')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                {language === 'en' ? 'Start Your First Consultation' : 'आफ्नो पहिलो परामर्श सुरु गर्नुहोस्'}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {consultations.slice(0, 3).map((consultation) => (
                <div key={consultation.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4>{language === 'en' ? 'Consultation' : 'परामर्श'} #{consultation.id.substring(0, 8)}</h4>
                      <p style={{ color: '#616161', marginTop: '0.5rem' }}>
                        <strong>{language === 'en' ? 'Status:' : 'स्थिति:'}</strong> {consultation.status}
                      </p>
                      {consultation.pharmacist_name && (
                        <p style={{ color: '#616161', marginTop: '0.25rem' }}>
                          <strong>{language === 'en' ? 'Pharmacist:' : 'फार्मासिस्ट:'}</strong> {consultation.pharmacist_name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={() => navigate('/consultation')} className="btn btn-secondary">
                {language === 'en' ? 'View All Consultations' : 'सबै परामर्शहरू हेर्नुहोस्'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
