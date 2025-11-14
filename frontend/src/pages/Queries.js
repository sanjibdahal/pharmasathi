import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserContext, API } from '../App';
import axios from 'axios';
import { toast } from 'sonner';
import { MessageCircle, Send, HeartPulse, CheckCircle, Clock } from 'lucide-react';

const Queries = () => {
  const { language, user } = useContext(UserContext);
  const navigate = useNavigate();
  const [queries, setQueries] = useState([]);
  const [newQuery, setNewQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingQueries, setFetchingQueries] = useState(true);

  useEffect(() => {
    if (user) {
      fetchQueries();
    } else {
      setFetchingQueries(false);
    }
  }, [user]);

  const fetchQueries = async () => {
    try {
      const response = await axios.get(`${API}/queries?user_id=${user.id}`);
      setQueries(response.data);
    } catch (error) {
      console.error('Error fetching queries:', error);
    } finally {
      setFetchingQueries(false);
    }
  };

  const handleSubmitQuery = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error(language === 'en' ? 'Please login to ask a question' : 'प्रश्न सोध्न कृपया लगइन गर्नुहोस्');
      navigate('/');
      return;
    }

    if (!newQuery.trim()) {
      toast.error(language === 'en' ? 'Please enter your question' : 'कृपया आफ्नो प्रश्न इन्टर गर्नुहोस्');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/queries`, {
        user_id: user.id,
        user_name: user.name,
        query_text: newQuery,
        query_images: []
      });
      toast.success(language === 'en' ? 'Query submitted! AI is generating a response...' : 'प्रश्न पेश गरियो! AI प्रतिक्रिया उत्पन्न गर्दैछ...');
      setNewQuery('');
      setTimeout(fetchQueries, 2000); // Refresh after 2 seconds to get AI response
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error submitting query');
    } finally {
        setLoading(false);
    }
  };

  // UPDATED: Function to render rich text responses with markdown parsing
  const renderRichText = (text) => {
    if (!text) return null;

    let processedText = text;

    // 1. Replace image placeholder first
    // In a real application, you'd have the image URL from your backend
    processedText = processedText.replace(/`<img>`/g, '<p class="image-placeholder">[Image]</p>');

    // 2. Process markdown for bold text: **text** -> <strong>text</strong>
    processedText = processedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    const lines = processedText.split('\n');
    const elements = [];
    let inList = false;
    let listItems = [];

    lines.forEach((line, index) => {
      // Handle horizontal rule
      if (line.trim() === '---') {
        if (inList) { // Close previous list if any
          elements.push(<ul key={`ul-${elements.length}`}>{listItems}</ul>);
          listItems = [];
          inList = false;
        }
        elements.push(<hr key={`hr-${elements.length}`} style={{ margin: '1.5rem 0', borderColor: '#e0e0e0' }} />);
      } 
      // Handle bullet points (* or -)
      else if (line.match(/^[\*\-]\s/)) {
        const content = line.replace(/^[\*\-]\s/, '').trim();
        listItems.push(<li key={`li-${elements.length}-${listItems.length}`} dangerouslySetInnerHTML={{ __html: content }} />);
        inList = true;
      } 
      // Handle numbered lists (1. or 2.)
      else if (line.match(/^\d+\.\s/)) {
          const content = line.replace(/^\d+\.\s/, '').trim();
          listItems.push(<li key={`li-${elements.length}-${listItems.length}`} dangerouslySetInnerHTML={{ __html: content }} />);
          inList = true; // Treat numbered lists similarly for now, but could be <ol>
      }
      else {
        if (inList) { // Close previous list
          elements.push(<ul key={`ul-${elements.length}`}>{listItems}</ul>);
          listItems = [];
          inList = false;
        }
        // Handle paragraphs, including potential remaining bold/image tags
        const content = line.trim();
        if (content) {
            elements.push(<p key={`p-${elements.length}`} style={{ marginBottom: '0.5rem', lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: content }} />);
        }
      }
    });

    // Close any open list at the end
    if (inList) {
      elements.push(<ul key={`ul-final`}>{listItems}</ul>);
    }

    return elements;
  };

  if (!user) {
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
        <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ color: '#2e7d32', marginBottom: '1rem' }}>
              {language === 'en' ? 'Please Login' : 'कृपया लगइन गर्नुहोस्'}
            </h2>
            <p style={{ marginBottom: '2rem', color: '#616161' }}>
              {language === 'en' ? 'You need to login to ask questions' : 'प्रश्न सोध्न तपाईं लगइन गर्न आवश्यक छ'}
            </p>
            <button onClick={() => navigate('/')} className="btn btn-primary">
              {language === 'en' ? 'Go to Home' : 'गृहपृष्ठमा जानुहोस्'}
            </button>
          </div>
        </div>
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
          <div className="navbar-links">
            <Link to="/" className="nav-link">{language === 'en' ? 'Home' : 'गृहपृष्ठ'}</Link>
            <Link to="/dashboard" className="nav-link">
              {language === 'en' ? 'Dashboard' : 'ड्यासबोर्ड'}
            </Link>
          </div>
        </div>
      </nav>

      <div className="content-section">
        <div className="section-header">
          <h2>{language === 'en' ? 'Ask Your Health Questions' : 'आफ्नो स्वास्थ्य प्रश्नहरू सोध्नुहोस्'}</h2>
          <p>
            {language === 'en' 
              ? 'Get instant AI responses verified by professional pharmacists' 
              : 'पेशेवर फार्मासिस्टहरूद्वारा प्रमाणित तत्काल AI प्रतिक्रिया प्राप्त गर्नुहोस्'}
          </p>
        </div>

        {/* Submit Query Form */}
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto 3rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: '#2e7d32' }}>
            {language === 'en' ? 'Ask a Question' : 'प्रश्न सोध्नुहोस्'}
          </h3>
          <form onSubmit={handleSubmitQuery}>
            <textarea
              value={newQuery}
              onChange={(e) => setNewQuery(e.target.value)}
              placeholder={language === 'en' ? 'Type your health or medicine-related question here...' : 'यहाँ आफ्नो स्वास्थ्य वा औषधि सम्बन्धी प्रश्न टाइप गर्नुहोस्...'}
              style={{
                width: '100%',
                minHeight: '150px',
                padding: '1rem',
                border: '2px solid #e0e0e0',
                borderRadius: '12px',
                fontSize: '1rem',
                fontFamily: 'Poppins, sans-serif',
                resize: 'vertical'
              }}
              required
            />
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ marginTop: '1rem', width: '100%' }}
              disabled={loading}
            >
              <Send size={20} />
              {loading 
                ? (language === 'en' ? 'Submitting...' : 'पेश गर्दै...')
                : (language === 'en' ? 'Submit Question' : 'प्रश्न पेश गर्नुहोस्')}
            </button>
          </form>
        </div>

        {/* Previous Queries */}
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h3 style={{ marginBottom: '1.5rem', color: '#2e7d32' }}>
            {language === 'en' ? 'Your Questions' : 'तपाईंको प्रश्नहरू'}
          </h3>
          {fetchingQueries ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p>{language === 'en' ? 'Loading...' : 'लोड हुँदैछ...'}</p>
            </div>
          ) : queries.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <MessageCircle size={64} color="#bdbdbd" style={{ margin: '0 auto 1rem' }} />
              <p style={{ color: '#757575' }}>
                {language === 'en' ? 'No questions yet. Ask your first question above!' : 'अहिलेसम्म कुनै प्रश्नहरू छैनन्। माथि आफ्नो पहिलो प्रश्न सोध्नुहोस्!'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {queries.map((query) => (
                <div key={query.id} className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    {query.status === 'specialist_reviewed' ? (
                      <CheckCircle size={20} color="#43a047" />
                    ) : (
                      <Clock size={20} color="#ff9800" />
                    )}
                    <span style={{ 
                      fontSize: '0.875rem', 
                      fontWeight: 600,
                      color: query.status === 'specialist_reviewed' ? '#43a047' : '#ff9800'
                    }}>
                      {query.status === 'specialist_reviewed' 
                        ? (language === 'en' ? 'Reviewed by Specialist' : 'विशेषज्ञद्वारा समीक्षित')
                        : (language === 'en' ? 'AI Response' : 'AI प्रतिक्रिया')}
                    </span>
                  </div>

                  <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#f5f5f5', borderRadius: '12px' }}>
                    <strong style={{ color: '#2e7d32' }}>{language === 'en' ? 'Your Question:' : 'तपाईंको प्रश्न:'}</strong>
                    <p style={{ marginTop: '0.5rem', color: '#424242' }}>{query.query_text}</p>
                  </div>

                  {query.ai_response && (
                    <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(67, 160, 71, 0.05)', borderRadius: '12px', borderLeft: '4px solid #43a047' }}>
                      <strong style={{ color: '#43a047' }}>{language === 'en' ? 'AI Response:' : 'AI प्रतिक्रिया:'}</strong>
                      {/* Render AI response using the new function */}
                      {renderRichText(query.ai_response)}
                    </div>
                  )}

                  {query.specialist_response && (
                    <div style={{ padding: '1rem', background: 'rgba(33, 150, 243, 0.05)', borderRadius: '12px', borderLeft: '4px solid #2196f3' }}>
                      <strong style={{ color: '#2196f3' }}>{language === 'en' ? 'Specialist Review:' : 'विशेषज्ञ समीक्षा:'}</strong>
                      {/* You can also apply renderRichText to specialist responses if they follow similar formatting */}
                      {renderRichText(query.specialist_response)}
                      {query.reviewed_by && (
                        <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', color: '#757575' }}>
                          {language === 'en' ? 'Reviewed by:' : 'समीक्षाकर्ता:'} <strong>{query.reviewed_by}</strong>
                        </p>
                      )}
                    </div>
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

export default Queries;