import React, { useState, useEffect } from 'react';
import { useAIStore } from '../../store/useAIStore';

const AIAssistant: React.FC = () => {
  const { 
    assistant, 
    conversation, 
    toggleAssistant, 
    addConversationMessage, 
    setAssistantListening,
    setAssistantSpeaking,
    setAssistantMessage 
  } = useAIStore();

  const [inputMessage, setInputMessage] = useState('');
  const [isListening, setIsListening] = useState(false);

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    // Add user message
    addConversationMessage(inputMessage, true);
    setInputMessage('');

    // Simulate AI response
    setTimeout(() => {
      const responses = [
        "I'd be happy to help you find the perfect holographic product!",
        "That's a great choice! Let me show you some similar items.",
        "I can see you're interested in that category. Here are my recommendations.",
        "Would you like me to help you compare different options?",
        "I've found some amazing deals that match your preferences!"
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      addConversationMessage(randomResponse, false);
    }, 1000);
  };

  const handleVoiceInput = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setAssistantListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        addConversationMessage(transcript, true);
      };

      recognition.onend = () => {
        setIsListening(false);
        setAssistantListening(false);
      };

      recognition.start();
    } else {
      alert('Speech recognition is not supported in this browser.');
    }
  };

  if (!assistant.isVisible) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      width: '350px',
      height: '500px',
      background: 'rgba(0, 0, 0, 0.95)',
      backdropFilter: 'blur(20px)',
      border: '2px solid rgba(0, 243, 255, 0.5)',
      borderRadius: '20px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        padding: '15px',
        borderBottom: '2px solid rgba(0, 243, 255, 0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            animation: assistant.avatarState === 'speaking' ? 'pulse 1s infinite' : 'none'
          }}>
            🤖
          </div>
          <div>
            <h3 style={{ margin: 0, color: 'white', fontSize: '16px' }}>AI Assistant</h3>
            <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.7)', fontSize: '12px' }}>
              {assistant.avatarState === 'listening' ? 'Listening...' : 
               assistant.avatarState === 'speaking' ? 'Speaking...' : 'Ready to help'}
            </p>
          </div>
        </div>
        <button
          onClick={toggleAssistant}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            fontSize: '20px',
            cursor: 'pointer',
            padding: '5px'
          }}
        >
          ×
        </button>
      </div>

      {/* Conversation */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '15px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        {conversation.length === 0 ? (
          <div style={{
            textAlign: 'center',
            color: 'rgba(255, 255, 255, 0.7)',
            padding: '20px'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🤖</div>
            <p>Hello! I'm your AI shopping assistant. How can I help you today?</p>
          </div>
        ) : (
          conversation.map((message) => (
            <div
              key={message.id}
              style={{
                alignSelf: message.isUser ? 'flex-end' : 'flex-start',
                maxWidth: '80%'
              }}
            >
              <div style={{
                background: message.isUser 
                  ? 'linear-gradient(135deg, #00F3FF, #FF00E4)' 
                  : 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                padding: '10px 15px',
                borderRadius: '15px',
                fontSize: '14px',
                lineHeight: '1.4',
                border: message.isUser ? 'none' : '1px solid rgba(0, 243, 255, 0.3)'
              }}>
                {message.message}
              </div>
              <div style={{
                fontSize: '10px',
                color: 'rgba(255, 255, 255, 0.5)',
                marginTop: '5px',
                textAlign: message.isUser ? 'right' : 'left'
              }}>
                {message.timestamp.toLocaleTimeString()}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <div style={{
        padding: '15px',
        borderTop: '2px solid rgba(0, 243, 255, 0.3)',
        display: 'flex',
        gap: '10px',
        alignItems: 'center'
      }}>
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Type your message..."
          style={{
            flex: 1,
            padding: '10px',
            border: '2px solid rgba(0, 243, 255, 0.3)',
            borderRadius: '20px',
            background: 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            outline: 'none',
            fontSize: '14px'
          }}
        />
        <button
          onClick={handleVoiceInput}
          style={{
            background: isListening ? '#FF00E4' : 'rgba(0, 243, 255, 0.3)',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '18px',
            transition: 'all 0.3s ease'
          }}
        >
          🎤
        </button>
        <button
          onClick={handleSendMessage}
          style={{
            background: 'linear-gradient(135deg, #00F3FF, #FF00E4)',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '18px',
            transition: 'all 0.3s ease'
          }}
        >
          ➤
        </button>
      </div>

      {/* Holographic Animation CSS */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default AIAssistant;