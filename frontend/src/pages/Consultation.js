import React, { useState, useEffect, useContext, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserContext, API } from '../App';
import axios from 'axios';
import { toast } from 'sonner';
import { Video, VideoOff, Mic, MicOff, PhoneOff, Send, HeartPulse, MessageCircle } from 'lucide-react';

const Consultation = () => {
  const { language, user } = useContext(UserContext);
  const navigate = useNavigate();
  const [consultations, setConsultations] = useState([]);
  const [activeConsultation, setActiveConsultation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const [localStream, setLocalStream] = useState(null);

  useEffect(() => {
    if (user) {
      fetchConsultations();
    }
  }, [user]);

  useEffect(() => {
    if (activeConsultation) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000); // Poll for new messages
      return () => clearInterval(interval);
    }
  }, [activeConsultation]);

  const fetchConsultations = async () => {
    try {
      const response = await axios.get(`${API}/consultations?user_id=${user.id}`);
      setConsultations(response.data);
    } catch (error) {
      console.error('Error fetching consultations:', error);
    }
  };

  const fetchMessages = async () => {
    if (!activeConsultation) return;
    try {
      const response = await axios.get(`${API}/chat-messages/${activeConsultation.id}`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const startConsultation = async (type) => {
    if (!user) {
      toast.error(language === 'en' ? 'Please login first' : 'कृपया पहिले लगइन गर्नुहोस्');
      navigate('/');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/consultations`, {
        user_id: user.id,
        user_name: user.name,
        consultation_type: type
      });
      toast.success(language === 'en' ? 'Consultation started! Waiting for pharmacist...' : 'परामर्श सुरु भयो! फार्मासिस्ट पर्खिदै...');
      setActiveConsultation(response.data);
      if (type === 'video') {
        await startLocalVideo();
      }
      await fetchConsultations();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error starting consultation');
    } finally {
      setLoading(false);
    }
  };

  const startLocalVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing media devices:', error);
      toast.error('Could not access camera/microphone');
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      videoTrack.enabled = !videoTrack.enabled;
      setVideoEnabled(videoTrack.enabled);
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
      setAudioEnabled(audioTrack.enabled);
    }
  };

  const endConsultation = async () => {
    if (activeConsultation) {
      try {
        await axios.patch(`${API}/consultations/${activeConsultation.id}/complete`);
        toast.success(language === 'en' ? 'Consultation ended' : 'परामर्श समाप्त भयो');
        if (localStream) {
          localStream.getTracks().forEach(track => track.stop());
          setLocalStream(null);
        }
        setActiveConsultation(null);
        setMessages([]);
        await fetchConsultations();
      } catch (error) {
        toast.error('Error ending consultation');
      }
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConsultation) return;

    try {
      await axios.post(`${API}/chat-messages`, {
        consultation_id: activeConsultation.id,
        sender_id: user.id,
        sender_name: user.name,
        message_type: 'text',
        content: newMessage
      });
      setNewMessage('');
      await fetchMessages();
    } catch (error) {
      toast.error('Error sending message');
    }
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
              {language === 'en' ? 'You need to login to start a consultation' : 'परामर्श सुरु गर्न तपाईं लगइन गर्न आवश्यक छ'}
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
        {!activeConsultation ? (
          <>
            <div className="section-header">
              <h2>{language === 'en' ? 'Pharmacist Consultation' : 'फार्मासिस्ट परामर्श'}</h2>
              <p>
                {language === 'en' 
                  ? 'Connect with licensed pharmacists via video call or text chat' 
                  : 'भिडियो कल वा टेक्स्ट च्याट मार्फत इजाजतपत्र प्राप्त फार्मासिस्टहरूसँग जडान गर्नुहोस्'}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
              <div className="card">
                <Video size={48} color="#43a047" style={{ marginBottom: '1rem' }} />
                <h3 style={{ marginBottom: '1rem' }}>{language === 'en' ? 'Video Consultation' : 'भिडियो परामर्श'}</h3>
                <p style={{ marginBottom: '1.5rem', color: '#616161' }}>
                  {language === 'en' 
                    ? 'Real-time video call with a pharmacist for detailed consultation' 
                    : 'विस्तृत परामर्शको लागि फार्मासिस्टसँग वास्तविक समय भिडियो कल'}
                </p>
                <button 
                  onClick={() => startConsultation('video')} 
                  className="btn btn-primary" 
                  style={{ width: '100%' }}
                  disabled={loading}
                >
                  <Video size={20} />
                  {language === 'en' ? 'Start Video Call' : 'भिडियो कल सुरु गर्नुहोस्'}
                </button>
              </div>

              <div className="card">
                <MessageCircle size={48} color="#43a047" style={{ marginBottom: '1rem' }} />
                <h3 style={{ marginBottom: '1rem' }}>{language === 'en' ? 'Text Consultation' : 'टेक्स्ट परामर्श'}</h3>
                <p style={{ marginBottom: '1.5rem', color: '#616161' }}>
                  {language === 'en' 
                    ? 'Chat with a pharmacist via text messages' 
                    : 'टेक्स्ट सन्देशहरू मार्फत फार्मासिस्टसँग च्याट गर्नुहोस्'}
                </p>
                <button 
                  onClick={() => startConsultation('text')} 
                  className="btn btn-primary" 
                  style={{ width: '100%' }}
                  disabled={loading}
                >
                  <MessageCircle size={20} />
                  {language === 'en' ? 'Start Text Chat' : 'टेक्स्ट च्याट सुरु गर्नुहोस्'}
                </button>
              </div>
            </div>

            {consultations.length > 0 && (
              <>
                <h3 style={{ marginBottom: '1.5rem', color: '#2e7d32' }}>
                  {language === 'en' ? 'Your Consultations' : 'तपाईंको परामर्शहरू'}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {consultations.map((consultation) => (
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
                        {consultation.status === 'active' && (
                          <button 
                            onClick={() => setActiveConsultation(consultation)} 
                            className="btn btn-primary"
                          >
                            {language === 'en' ? 'Resume' : 'पुन: सुरु गर्नुहोस्'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: activeConsultation.consultation_type === 'video' ? '2fr 1fr' : '1fr', gap: '2rem' }}>
              {activeConsultation.consultation_type === 'video' && (
                <div>
                  <div className="video-container" style={{ marginBottom: '1rem' }}>
                    <video ref={remoteVideoRef} className="video-remote" autoPlay playsInline />
                    <video ref={localVideoRef} className="video-local" autoPlay playsInline muted />
                    <div className="video-controls">
                      <button onClick={toggleVideo}>
                        {videoEnabled ? <Video size={24} /> : <VideoOff size={24} />}
                      </button>
                      <button onClick={toggleAudio}>
                        {audioEnabled ? <Mic size={24} /> : <MicOff size={24} />}
                      </button>
                      <button onClick={endConsultation} className="end-call">
                        <PhoneOff size={24} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div className="chat-container">
                  <div className="chat-messages">
                    {messages.length === 0 ? (
                      <div style={{ textAlign: 'center', color: '#757575', padding: '2rem' }}>
                        {language === 'en' ? 'No messages yet. Start the conversation!' : 'अहिलेसम्म कुनै सन्देशहरू छैनन्। वार्तालाप सुरु गर्नुहोस्!'}
                      </div>
                    ) : (
                      messages.map((msg) => (
                        <div 
                          key={msg.id} 
                          className={`chat-message ${msg.sender_id === user.id ? 'sent' : 'received'}`}
                        >
                          <div style={{ fontSize: '0.75rem', marginBottom: '0.25rem', opacity: 0.7 }}>
                            {msg.sender_name}
                          </div>
                          {msg.content}
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={sendMessage} className="chat-input-container">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder={language === 'en' ? 'Type a message...' : 'सन्देश टाइप गर्नुहोस्...'}
                    />
                    <button type="submit" className="btn btn-primary">
                      <Send size={20} />
                    </button>
                  </form>
                </div>
                {activeConsultation.consultation_type === 'text' && (
                  <button 
                    onClick={endConsultation} 
                    className="btn btn-secondary" 
                    style={{ width: '100%', marginTop: '1rem' }}
                  >
                    <PhoneOff size={20} />
                    {language === 'en' ? 'End Consultation' : 'परामर्श समाप्त गर्नुहोस्'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Consultation;
