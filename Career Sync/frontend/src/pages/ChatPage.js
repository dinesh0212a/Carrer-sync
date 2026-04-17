import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const API = process.env.REACT_APP_API_URL || '';
const initials = (name = '') => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
const fmt = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function ChatPage() {
  const { user } = useAuth();
  const { sendMessage, onMessage, onTyping, onStopTyping, emitTyping, emitStopTyping, onlineUsers } = useSocket();
  const [convos, setConvos] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mentors, setMentors] = useState([]);
  const [showMentors, setShowMentors] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    loadConvos();
    if (user.role === 'user') loadMentors();
  }, []);

  useEffect(() => {
    const off = onMessage(msg => {
      setMessages(p => [...p, msg]);
      loadConvos();
    });
    return off;
  }, [onMessage]);

  useEffect(() => {
    const off = onTyping(({ from }) => { if (selected?._id === from) setTyping(true); });
    const off2 = onStopTyping(({ from }) => { if (selected?._id === from) setTyping(false); });
    return () => { off(); off2(); };
  }, [selected, onTyping, onStopTyping]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConvos = async () => {
    const r = await axios.get(`${API}/api/chat/conversations`);
    setConvos(r.data);
  };

  const loadMentors = async () => {
    const r = await axios.get(`${API}/api/chat/mentors/list`);
    setMentors(r.data);
  };

  const openConvo = async (otherUser) => {
    setSelected(otherUser);
    setLoading(true);
    const r = await axios.get(`${API}/api/chat/${otherUser._id}`);
    setMessages(r.data);
    setLoading(false);
    loadConvos();
  };

  const handleInput = (e) => {
    setInput(e.target.value);
    if (selected) {
      emitTyping(selected._id);
      clearTimeout(typingTimeout);
      setTypingTimeout(setTimeout(() => emitStopTyping(selected._id), 1200));
    }
  };

  const send = (e) => {
    e?.preventDefault();
    if (!input.trim() || !selected) return;
    const content = input.trim();
    setInput('');
    emitStopTyping(selected._id);
    sendMessage(selected._id, content, (msg) => {
      setMessages(p => [...p, msg]);
    });
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  const isOnline = (id) => onlineUsers.has(id?.toString());

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 0px)', overflow: 'hidden' }}>
      {/* Sidebar */}
      <div className="chat-sidebar">
        <div className="chat-list-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Messages</span>
          {user.role === 'user' && <button className="btn btn-sm btn-ghost" onClick={() => setShowMentors(!showMentors)}>+ New</button>}
        </div>

        {showMentors && (
          <div style={{ padding: '10px', borderBottom: '1px solid var(--b)' }}>
            <div style={{ fontSize: 11, color: 'var(--t2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.8px' }}>Start conversation with</div>
            {mentors.map(m => (
              <div key={m._id} className="chat-item" onClick={() => { openConvo(m); setShowMentors(false); }}>
                <div className="avatar avatar-teal" style={{ width: 30, height: 30, fontSize: 11 }}>{initials(m.name)}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--t2)' }}>{m.designation}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {convos.length === 0 && !showMentors && (
          <div style={{ padding: 20, textAlign: 'center', color: 'var(--t2)', fontSize: 13 }}>
            {user.role === 'user' ? 'Click + New to message a mentor' : 'No conversations yet'}
          </div>
        )}

        {convos.map(({ user: u, lastMessage, unread }) => (
          <div key={u?._id} className={`chat-item${selected?._id === u?._id ? ' active' : ''}`} onClick={() => openConvo(u)}>
            <div style={{ position: 'relative' }}>
              <div className="avatar avatar-blue" style={{ width: 36, height: 36, fontSize: 13 }}>{initials(u?.name)}</div>
              {isOnline(u?._id) && <span style={{ position: 'absolute', bottom: 0, right: 0, width: 9, height: 9, background: 'var(--teal)', borderRadius: '50%', border: '2px solid var(--bg2)' }} />}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                <span style={{ fontSize: 13.5, fontWeight: 600 }}>{u?.name}</span>
                <span style={{ fontSize: 10, color: 'var(--t3)' }}>{fmt(lastMessage?.createdAt)}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--t2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {lastMessage?.content}
              </div>
            </div>
            {unread > 0 && <span className="nav-badge" style={{ marginLeft: 4 }}>{unread}</span>}
          </div>
        ))}
      </div>

      {/* Chat area */}
      {selected ? (
        <div className="chat-area">
          <div className="chat-header">
            <div style={{ position: 'relative' }}>
              <div className="avatar avatar-blue">{initials(selected.name)}</div>
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{selected.name}</div>
              <div style={{ fontSize: 12, color: isOnline(selected._id) ? 'var(--teal)' : 'var(--t2)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <span className={`online-dot ${isOnline(selected._id) ? '' : 'offline-dot'}`} style={{ width: 6, height: 6 }} />
                {isOnline(selected._id) ? 'Online' : `${selected.designation || ''} · ${selected.company || ''}`}
              </div>
            </div>
          </div>

          <div className="messages-area">
            {loading && <div className="spinner spinner-lg" />}
            {messages.map((msg, i) => {
              const mine = msg.sender?._id === user._id || msg.sender === user._id;
              return (
                <div key={msg._id || i} className={`msg ${mine ? 'mine' : 'other'}`}>
                  {!mine && <div className="msg-avatar" style={{ background: 'rgba(77,142,246,0.2)', color: 'var(--blue)' }}>{initials(selected.name)}</div>}
                  <div>
                    <div className="msg-bubble">{msg.content}</div>
                    <div className="msg-time">{fmt(msg.createdAt)}</div>
                  </div>
                </div>
              );
            })}
            {typing && <div className="typing-indicator">✦ {selected.name} is typing...</div>}
            <div ref={bottomRef} />
          </div>

          <div className="chat-input-area">
            <textarea className="chat-input" placeholder={`Message ${selected.name}...`} rows={1} value={input} onChange={handleInput} onKeyDown={handleKeyDown} />
            <button className="btn btn-primary" onClick={send} disabled={!input.trim()}>↑</button>
          </div>
        </div>
      ) : (
        <div className="chat-area" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <div className="empty-title">Your Messages</div>
            <div className="empty-sub">Select a conversation or start a new one</div>
          </div>
        </div>
      )}
    </div>
  );
}
