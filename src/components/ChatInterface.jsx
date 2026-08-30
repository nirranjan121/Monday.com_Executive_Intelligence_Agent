import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, HelpCircle, ArrowRight } from 'lucide-react';
import { resolveQueryIntent } from '../services/biEngine';
import FormattedText from './FormattedText';

// Typing indicator bubble
function TypingIndicator() {
  return (
    <div className="animate-fade-in" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
      <div style={{ background: 'var(--accent-blue)', color: '#fff', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Bot size={16} />
      </div>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: '12px 16px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        {[0, 1, 2].map(i => (
          <span key={i} style={{
            width: '7px', height: '7px', borderRadius: '50%',
            background: '#60a5fa', display: 'inline-block',
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`
          }} />
        ))}
      </div>
    </div>
  );
}

export default function ChatInterface({ analyticsData, setActiveTab }) {
  const [messages, setMessages] = useState([
    {
      id: 'msg_1',
      sender: 'agent',
      text: "Hello! I am your **Monday.com Executive Intelligence Agent**. I dynamically query your **Deals Board** (Sales Funnel) and **Work Orders Board** (Operational Delivery) to provide strategic cross-board revenue and execution context.\n\nHow can I assist your leadership team today?",
      options: null
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [context, setContext] = useState({ lastTopic: null, lastSector: null });
  const chatListRef = useRef(null);

  useEffect(() => {
    if (chatListRef.current) {
      chatListRef.current.scrollTop = chatListRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const enrichQueryWithContext = (query) => {
    const q = query.toLowerCase();
    const isFollowUp = q.includes('narrow') || q.includes('filter') || q.includes('what about') ||
      q.startsWith('and ') || q.startsWith('now ') || q.startsWith('those') || q.startsWith('them') ||
      q.includes('same sector') || q.includes('same topic');

    if (isFollowUp && context.lastTopic) {
      return `${context.lastTopic} ${query}`;
    }
    return query;
  };

  const handleSend = (textToSend) => {
    const rawQuery = textToSend || input;
    if (!rawQuery.trim() || isTyping) return;

    const enrichedQuery = enrichQueryWithContext(rawQuery);
    setMessages(prev => [...prev, { id: `user_${Date.now()}`, sender: 'user', text: rawQuery }]);
    if (!textToSend) setInput('');

    // Show typing indicator
    setIsTyping(true);

    setTimeout(() => {
      const intentResult = resolveQueryIntent(enrichedQuery, analyticsData);

      // Update context
      if (enrichedQuery.includes('revenue') || enrichedQuery.includes('pipeline')) {
        setContext(c => ({ ...c, lastTopic: 'revenue pipeline' }));
      } else if (enrichedQuery.includes('sector')) {
        setContext(c => ({ ...c, lastTopic: 'sector' }));
      } else if (enrichedQuery.includes('work order') || enrichedQuery.includes('operation')) {
        setContext(c => ({ ...c, lastTopic: 'work orders operations' }));
      } else if (enrichedQuery.includes('ar') || enrichedQuery.includes('receivable') || enrichedQuery.includes('collect')) {
        setContext(c => ({ ...c, lastTopic: 'accounts receivable' }));
      } else if (enrichedQuery.includes('client') || enrichedQuery.includes('customer')) {
        setContext(c => ({ ...c, lastTopic: 'clients' }));
      } else if (enrichedQuery.includes('owner') || enrichedQuery.includes('team')) {
        setContext(c => ({ ...c, lastTopic: 'owner team' }));
      }

      setIsTyping(false);

      if (intentResult.type === 'ambiguous_clarification') {
        setMessages(prev => [...prev, {
          id: `agent_${Date.now()}`, sender: 'agent',
          text: intentResult.prompt, isClarification: true, options: intentResult.options
        }]);
      } else if (intentResult.type === 'leadership_brief') {
        setActiveTab('leadership');
        setMessages(prev => [...prev, {
          id: `agent_${Date.now()}`, sender: 'agent',
          text: "Generated C-Suite Leadership Update in the **Leadership Studio** tab."
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: `agent_${Date.now()}`, sender: 'agent',
          text: intentResult.text, metrics: intentResult.metrics
        }]);
      }
    }, 600); // slightly longer to make typing indicator visible
  };

  const handleOptionClick = (option) => {
    setMessages(prev => [...prev, { id: `user_${Date.now()}`, sender: 'user', text: `Selected: ${option.label}` }]);
    setIsTyping(true);

    setTimeout(() => {
      const k = analyticsData.kpis;
      let responseText = '';

      if (option.action === 'show_unbilled_risk') {
        responseText = `**Unbilled Execution Risk**: Total unbilled work order value stands at **₹${(k.totalAmountToBill / 1e5).toFixed(2)} Lakhs** across **${k.ongoingOrders} active projects**. Recommend accelerating invoice generation to prevent revenue recognition delay.`;
        setContext(c => ({ ...c, lastTopic: 'unbilled risk operations' }));
      } else if (option.action === 'show_ar_exposure') {
        responseText = `**Accounts Receivable Exposure**: Outstanding accounts receivable total **₹${(k.totalReceivable / 1e5).toFixed(2)} Lakhs**. Recommend immediate collection prioritization for top priority accounts.`;
        setContext(c => ({ ...c, lastTopic: 'accounts receivable' }));
      } else if (option.action === 'show_won_no_wo') {
        const wonNoWoCount = analyticsData.anomalies.wonDealsWithoutWO.length;
        const wonNoWoVal = (analyticsData.anomalies.wonDealsWithoutWO.reduce((acc, d) => acc + d.dealValue, 0) / 1e5).toFixed(2);
        responseText = `**Won Deals Initiation Gap**: Identified **${wonNoWoCount} Won Deals** generating **₹${wonNoWoVal} Lakhs** with no corresponding Work Orders. These are visible in the **Anomaly Radar** panel on the Dashboard.`;
        setContext(c => ({ ...c, lastTopic: 'won deals missing work orders' }));
      } else {
        responseText = `**Combined Enterprise Risk**: Total exposure: **₹${(k.totalReceivable / 1e5).toFixed(2)} Lakhs AR** + **₹${(k.totalAmountToBill / 1e5).toFixed(2)} Lakhs unbilled**. Check the Anomaly Radar panel on the Dashboard for deal-level detail.`;
        setContext(c => ({ ...c, lastTopic: 'risk exposure' }));
      }

      setIsTyping(false);
      setMessages(prev => [...prev, { id: `agent_${Date.now()}`, sender: 'agent', text: responseText }]);
    }, 500);
  };

  const quickPrompts = [
    "Revenue & Pipeline Status",
    "Top Clients",
    "AR & Collections",
    "Anomalies",
    "Owner Performance",
    "Generate Leadership Update"
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', maxHeight: '100%', overflow: 'hidden', background: 'rgba(9,13,22,0.95)', borderRight: '1px solid var(--border-color)' }}>
      {/* Header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        <div style={{ background: 'rgba(59,130,246,0.15)', padding: '8px', borderRadius: '8px', color: 'var(--accent-blue)' }}>
          <Bot size={20} />
        </div>
        <div>
          <h2 style={{ fontSize: '0.95rem', fontWeight: 600, margin: 0, color: '#f9fafb' }}>Executive Conversational Assistant</h2>
          <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0 }}>
            15+ Intent Categories · Context-Aware Follow-Ups
            {context.lastTopic && (
              <span style={{ marginLeft: '6px', color: '#60a5fa', fontWeight: 600 }}>· {context.lastTopic}</span>
            )}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div ref={chatListRef} style={{ flex: 1, padding: '18px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px', minHeight: 0 }}>
        {messages.map(msg => (
          <div key={msg.id} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', maxWidth: '92%' }}>
              {msg.sender === 'agent' && (
                <div style={{ background: 'var(--accent-blue)', color: '#fff', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                  <Bot size={16} />
                </div>
              )}
              <div style={{
                background: msg.sender === 'user' ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' : 'var(--bg-card)',
                border: msg.sender === 'agent' ? '1px solid var(--border-color)' : 'none',
                color: '#f9fafb', padding: '12px 16px', borderRadius: '12px', fontSize: '0.875rem', lineHeight: '1.5'
              }}>
                <FormattedText text={msg.text} />

                {msg.metrics && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px', marginTop: '12px' }}>
                    {msg.metrics.map((m, idx) => (
                      <div key={idx} style={{ background: 'rgba(0,0,0,0.3)', padding: '8px 10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', minWidth: 0 }}>
                        <div style={{ fontSize: '0.68rem', color: '#9ca3af', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.label}</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#60a5fa', wordBreak: 'break-word' }}>{m.value}</div>
                      </div>
                    ))}
                  </div>
                )}

                {msg.options && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '12px' }}>
                    <div style={{ fontSize: '0.75rem', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                      <HelpCircle size={14} /> Select Clarification Option:
                    </div>
                    {msg.options.map((opt, idx) => (
                      <button key={idx} className="btn-chip"
                        style={{ textAlign: 'left', padding: '6px 12px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                        onClick={() => handleOptionClick(opt)}>
                        {opt.label} <ArrowRight size={12} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {msg.sender === 'user' && (
                <div style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                  <User size={16} />
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && <TypingIndicator />}
      </div>

      {/* Quick Chips */}
      <div style={{ padding: '8px 14px', display: 'flex', gap: '6px', overflowX: 'auto', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)', flexShrink: 0 }}>
        {quickPrompts.map((qp, idx) => (
          <button key={idx} className="btn-chip" onClick={() => handleSend(qp)}>{qp}</button>
        ))}
      </div>

      {/* Input */}
      <div style={{ padding: '14px', borderTop: '1px solid var(--border-color)', flexShrink: 0 }}>
        <form onSubmit={e => { e.preventDefault(); handleSend(); }} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder='Try: "top clients", "AR status", "anomalies", "owner performance"...'
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isTyping}
            style={{ flex: 1, background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: '#fff', padding: '10px 14px', borderRadius: '8px', fontSize: '0.875rem', outline: 'none', opacity: isTyping ? 0.6 : 1 }}
          />
          <button type="submit" className="btn-primary" style={{ padding: '10px 16px' }} disabled={isTyping}>
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
