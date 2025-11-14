import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { UserContext, API } from '../App';
import axios from 'axios';
import { BookOpen, HeartPulse, Droplet, Apple, Activity, Syringe, Brain } from 'lucide-react';

const categories = [
  { value: 'hygiene', icon: Droplet, label_en: 'Hygiene', label_ne: 'सरसफाई' },
  { value: 'nutrition', icon: Apple, label_en: 'Nutrition', label_ne: 'पोषण' },
  { value: 'exercise', icon: Activity, label_en: 'Exercise', label_ne: 'व्यायाम' },
  { value: 'vaccination', icon: Syringe, label_en: 'Vaccination', label_ne: 'टिकाकरण' },
  { value: 'mental_health', icon: Brain, label_en: 'Mental Health', label_ne: 'मानसिक स्वास्थ्य' },
];

const HealthEducation = () => {
  const { language, user } = useContext(UserContext);
  const [articles, setArticles] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArticles();
  }, [language, selectedCategory]);

  const fetchArticles = async () => {
    try {
      const response = await axios.get(`${API}/health-education?language=${language}&category=${selectedCategory}`);
      setArticles(response.data);
    } catch (error) {
      console.error('Error fetching articles:', error);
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
          <h2>{language === 'en' ? 'Public Health Education' : 'सार्वजनिक स्वास्थ्य शिक्षा'}</h2>
          <p>
            {language === 'en' 
              ? 'Learn about disease prevention, hygiene, nutrition, and wellness' 
              : 'रोग रोकथाम, सरसफाई, पोषण र तन्दुरुस्तीको बारेमा जान्नुहोस्'}
          </p>
        </div>

        {/* Category Filter */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <button
            onClick={() => setSelectedCategory('')}
            className={selectedCategory === '' ? 'btn btn-primary' : 'btn btn-secondary'}
            style={{ padding: '0.75rem 1.5rem' }}
          >
            {language === 'en' ? 'All' : 'सबै'}
          </button>
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={selectedCategory === cat.value ? 'btn btn-primary' : 'btn btn-secondary'}
                style={{ padding: '0.75rem 1.5rem' }}
              >
                <Icon size={18} />
                {language === 'en' ? cat.label_en : cat.label_ne}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p>{language === 'en' ? 'Loading articles...' : 'लेखहरू लोड हुँदैछ...'}</p>
          </div>
        ) : articles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <BookOpen size={64} color="#bdbdbd" style={{ margin: '0 auto 1rem' }} />
            <p style={{ color: '#757575' }}>
              {language === 'en' ? 'No articles available yet.' : 'अहिले कुनै लेखहरू उपलब्ध छैनन्।'}
            </p>
          </div>
        ) : (
          <div className="cards-grid">
            {articles.map((article) => (
              <div key={article.id} className="card">
                {article.image_url && (
                  <img 
                    src={article.image_url} 
                    alt={article.title} 
                    style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '12px', marginBottom: '1rem' }} 
                  />
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <span style={{ 
                    background: 'rgba(67, 160, 71, 0.1)', 
                    color: '#43a047', 
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '6px', 
                    fontSize: '0.875rem',
                    fontWeight: 600
                  }}>
                    {categories.find(c => c.value === article.category)?.[language === 'en' ? 'label_en' : 'label_ne'] || article.category}
                  </span>
                </div>
                <h3 style={{ marginBottom: '1rem' }}>{article.title}</h3>
                <p style={{ color: '#616161', lineHeight: 1.6 }}>{article.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HealthEducation;
