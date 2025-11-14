import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserContext, API } from '../App';
import axios from 'axios';
import { toast } from 'sonner';
import { Pill, BookOpen, MessageCircle, Video, HeartPulse, Users } from 'lucide-react';

const Home = () => {
  const { user, login, logout, language, setLanguage } = useContext(UserContext);
  const navigate = useNavigate();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'user',
    phone: ''
  });

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (authMode === 'login') {
        const response = await axios.post(`${API}/auth/login`, {
          email: formData.email,
          password: formData.password
        });
        login(response.data);
        toast.success('Welcome back!');
        setShowAuthModal(false);
        navigate('/dashboard');
      } else {
        const response = await axios.post(`${API}/auth/register`, formData);
        toast.success('Registration successful! Please login.');
        setAuthMode('login');
        setFormData({ ...formData, password: '' });
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'An error occurred');
    }
  };

  return (
    <div className="fade-in">
      {/* Navbar */}
      <nav className="navbar" data-testid="navbar">
        <div className="navbar-content">
          <Link to="/" className="navbar-logo" data-testid="logo-link">
            <HeartPulse size={32} />
            <span>{language === 'en' ? 'Pharma Sathi' : 'फार्मा साथी'}</span>
          </Link>
          <div className="navbar-links">
            <div className="language-toggle" data-testid="language-toggle">
              <button
                className={language === 'en' ? 'active' : ''}
                onClick={() => setLanguage('en')}
                data-testid="lang-en-btn"
              >
                English
              </button>
              <button
                className={language === 'ne' ? 'active' : ''}
                onClick={() => setLanguage('ne')}
                data-testid="lang-ne-btn"
              >
                नेपाली
              </button>
            </div>
            <Link to="/drugs" className="nav-link" data-testid="drugs-link">
              {language === 'en' ? 'Drugs' : 'औषधि'}
            </Link>
            <Link to="/diseases" className="nav-link" data-testid="diseases-link">
              {language === 'en' ? 'Diseases' : 'रोगहरू'}
            </Link>
            <Link to="/health-education" className="nav-link" data-testid="health-education-link">
              {language === 'en' ? 'Health Education' : 'स्वास्थ्य शिक्षा'}
            </Link>
            <Link to="/queries" className="nav-link" data-testid="queries-link">
              {language === 'en' ? 'Ask Query' : 'प्रश्न सोध्नुहोस्'}
            </Link>
            {user ? (
              <>
                <Link to="/dashboard" className="nav-link" data-testid="dashboard-link">
                  {language === 'en' ? 'Dashboard' : 'ड्यासबोर्ड'}
                </Link>
                <button onClick={logout} className="btn btn-secondary" data-testid="logout-btn">
                  {language === 'en' ? 'Logout' : 'बाहिर निस्कनुहोस्'}
                </button>
              </>
            ) : (
              <button 
                onClick={() => setShowAuthModal(true)} 
                className="btn btn-primary"
                data-testid="login-btn"
              >
                {language === 'en' ? 'Login' : 'लगइन'}
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero" data-testid="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1 data-testid="hero-title">
              {language === 'en' 
                ? 'Your Trusted Virtual Pharmacist Friend' 
                : 'तपाईंको भरपर्दो भर्चुअल फार्मासिस्ट साथी'}
            </h1>
            <p data-testid="hero-description">
              {language === 'en'
                ? 'Access authentic drug information, disease guidance, and professional pharmacist consultations from anywhere in Nepal.'
                : 'नेपालको जुनसुकै ठाउँबाट प्रामाणिक औषधि जानकारी, रोग मार्गदर्शन र पेशेवर फार्मासिस्ट परामर्श प्राप्त गर्नुहोस्।'}
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                onClick={() => navigate('/consultation')} 
                className="btn btn-primary"
                data-testid="start-consultation-btn"
              >
                <Video size={20} />
                {language === 'en' ? 'Start Consultation' : 'परामर्श सुरु गर्नुहोस्'}
              </button>
              <button 
                onClick={() => navigate('/queries')} 
                className="btn btn-secondary"
                data-testid="ask-question-btn"
              >
                <MessageCircle size={20} />
                {language === 'en' ? 'Ask a Question' : 'प्रश्न सोध्नुहोस्'}
              </button>
            </div>
          </div>

          <div className="hero-features" data-testid="hero-features">
            <div className="feature-card">
              <Pill size={32} color="#43a047" />
              <h3>{language === 'en' ? 'Drug Database' : 'औषधि डाटाबेस'}</h3>
              <p>
                {language === 'en'
                  ? 'Comprehensive information on medicines, dosage, and usage'
                  : 'औषधि, खुराक र प्रयोगमा विस्तृत जानकारी'}
              </p>
            </div>
            <div className="feature-card">
              <BookOpen size={32} color="#43a047" />
              <h3>{language === 'en' ? 'Disease Info' : 'रोग जानकारी'}</h3>
              <p>
                {language === 'en'
                  ? 'Learn about common diseases with text, images, and videos'
                  : 'पाठ, तस्बिर र भिडियोद्वारा सामान्य रोगहरूको बारेमा जान्नुहोस्'}
              </p>
            </div>
            <div className="feature-card">
              <MessageCircle size={32} color="#43a047" />
              <h3>{language === 'en' ? 'AI + Expert Review' : 'एआई + विशेषज्ञ समीक्षा'}</h3>
              <p>
                {language === 'en'
                  ? 'Get instant AI responses verified by professional pharmacists'
                  : 'पेशेवर फार्मासिस्टहरूद्वारा प्रमाणित तत्काल एआई प्रतिक्रिया प्राप्त गर्नुहोस्'}
              </p>
            </div>
            <div className="feature-card">
              <Video size={32} color="#43a047" />
              <h3>{language === 'en' ? 'Video Consultation' : 'भिडियो परामर्श'}</h3>
              <p>
                {language === 'en'
                  ? 'Real-time video calls with licensed pharmacists'
                  : 'इजाजतपत्र प्राप्त फार्मासिस्टहरूसँग वास्तविक समय भिडियो कल'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="content-section" style={{ background: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(12px)' }} data-testid="features-overview">
        <div className="section-header">
          <h2>{language === 'en' ? 'Why Choose Pharma Sathi?' : 'किन फार्मा साथी छान्ने?'}</h2>
          <p>{language === 'en' ? 'Healthcare made accessible for rural Nepal' : 'ग्रामीण नेपालका लागि स्वास्थ्य सेवा पहुँचयोग्य बनाइयो'}</p>
        </div>
        <div className="cards-grid">
          <div className="card">
            <Users size={40} color="#43a047" style={{ marginBottom: '1rem' }} />
            <h3>{language === 'en' ? 'Bilingual Support' : 'द्विभाषिक सहयोग'}</h3>
            <p>{language === 'en' ? 'All information available in both English and Nepali for better understanding.' : 'राम्रो बुझाइका लागि सबै जानकारी अंग्रेजी र नेपाली दुवैमा उपलब्ध छ।'}</p>
          </div>
          <div className="card">
            <HeartPulse size={40} color="#43a047" style={{ marginBottom: '1rem' }} />
            <h3>{language === 'en' ? 'Public Health Education' : 'सार्वजनिक स्वास्थ्य शिक्षा'}</h3>
            <p>{language === 'en' ? 'Learn about disease prevention, hygiene, nutrition, and mental well-being.' : 'रोग रोकथाम, सरसफाई, पोषण र मानसिक स्वास्थ्य बारे जान्नुहोस्।'}</p>
          </div>
          <div className="card">
            <MessageCircle size={40} color="#43a047" style={{ marginBottom: '1rem' }} />
            <h3>{language === 'en' ? 'Free AI Assistance' : 'नि:शुल्क एआई सहायता'}</h3>
            <p>{language === 'en' ? 'Get instant answers to your health queries with AI, reviewed by experts.' : 'विशेषज्ञहरूद्वारा समीक्षा गरिएको एआईको साथ तपाईंको स्वास्थ्य प्रश्नहरूको तत्काल जवाफ पाउनुहोस्।'}</p>
          </div>
        </div>
      </section>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="modal-overlay" data-testid="auth-modal" onClick={(e) => {
          if (e.target.className === 'modal-overlay') setShowAuthModal(false);
        }}>
          <div className="modal-content">
            <button className="modal-close" onClick={() => setShowAuthModal(false)} data-testid="modal-close-btn">×</button>
            <h2 style={{ marginBottom: '1.5rem', color: '#2e7d32' }}>
              {authMode === 'login' 
                ? (language === 'en' ? 'Login' : 'लगइन') 
                : (language === 'en' ? 'Register' : 'दर्ता')}
            </h2>
            <form onSubmit={handleAuth}>
              {authMode === 'register' && (
                <>
                  <div className="form-group">
                    <label>{language === 'en' ? 'Full Name' : 'पूरा नाम'}</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      data-testid="register-name-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>{language === 'en' ? 'Phone' : 'फोन'}</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      data-testid="register-phone-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>{language === 'en' ? 'Role' : 'भूमिका'}</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      data-testid="register-role-select"
                    >
                      <option value="user">{language === 'en' ? 'User' : 'प्रयोगकर्ता'}</option>
                      <option value="pharmacist">{language === 'en' ? 'Pharmacist' : 'फार्मासिस्ट'}</option>
                    </select>
                  </div>
                </>
              )}
              <div className="form-group">
                <label>{language === 'en' ? 'Email' : 'इमेल'}</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  data-testid="auth-email-input"
                />
              </div>
              <div className="form-group">
                <label>{language === 'en' ? 'Password' : 'पासवर्ड'}</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  data-testid="auth-password-input"
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} data-testid="auth-submit-btn">
                {authMode === 'login' 
                  ? (language === 'en' ? 'Login' : 'लगइन') 
                  : (language === 'en' ? 'Register' : 'दर्ता')}
              </button>
            </form>
            <p style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              {authMode === 'login' 
                ? (language === 'en' ? "Don't have an account? " : 'खाता छैन? ')
                : (language === 'en' ? 'Already have an account? ' : 'पहिले नै खाता छ? ')}
              <button
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                style={{ background: 'none', border: 'none', color: '#43a047', fontWeight: 600, cursor: 'pointer' }}
                data-testid="toggle-auth-mode-btn"
              >
                {authMode === 'login' 
                  ? (language === 'en' ? 'Register' : 'दर्ता गर्नुहोस्')
                  : (language === 'en' ? 'Login' : 'लगइन गर्नुहोस्')}
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
