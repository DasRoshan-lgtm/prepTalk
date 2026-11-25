import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Send, User, GraduationCap, RefreshCw, BookOpen, Layers } from 'lucide-react';
import axiosClient from '../api/axiosClient.js';

function ChatBubble({ msg }) {
  const isAI = msg.role === 'model' || msg.role === 'assistant';
  return (
    <div className={`flex gap-3 text-left ${isAI ? '' : 'flex-row-reverse'}`}>
      <div className={`w-7 h-7 rounded-md flex-shrink-0 flex items-center justify-center text-white text-xs font-bold mt-0.5 ${
        isAI ? 'bg-stone-900 border border-stone-800' : 'bg-orange-600'
      }`}>
        {isAI ? <GraduationCap className="w-3.5 h-3.5 text-orange-400" /> : <User className="w-3.5 h-3.5" />}
      </div>
      <div className={`max-w-[82%] px-4 py-2.5 rounded-lg text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
        isAI
          ? 'bg-white border border-stone-200 text-stone-900 shadow-subtle'
          : 'bg-stone-950 text-white'
      }`}>
        {msg.content}
      </div>
    </div>
  );
}

export default function AITutorPage() {
  const location = useLocation();
  const [messages, setMessages] = useState([
    {
      role: 'model',
      content: 'Welcome to the Socratic study engine. I can decompose theoretical concepts, verify algorithmic steps, solve proof questions, or evaluate exam preparedness. Specify your course subject and topic below to focus our context.',
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState(location.state?.subject || 'Operating Systems');
  const [topic, setTopic] = useState(location.state?.topic || 'Deadlock');
  const [syllabuses, setSyllabuses] = useState([]);
  const bottomRef = useRef();

  useEffect(() => {
    const fetchSyllabusList = async () => {
      try {
        const res = await axiosClient.get('/syllabus');
        const list = res.data?.syllabuses || [];
        setSyllabuses(list);
        if (list.length > 0 && !location.state?.subject) {
          setSubject(list[0].subject || 'Operating Systems');
          const firstTopic = list[0].topics?.[0]?.topicName || list[0].units?.[0]?.chapters?.[0]?.topics?.[0]?.name || 'Deadlock';
          setTopic(firstTopic);
        }
      } catch {
        // Fallback to defaults
      }
    };
    fetchSyllabusList();
  }, []);

  useEffect(() => {
    if (location.state?.preloadedPrompt) {
      sendMessage(location.state.preloadedPrompt);
    }
  }, [location.state]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;
    setInput('');

    const newMessages = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await axiosClient.post('/ai/tutor-chat', {
        prompt: userMsg,
        subject: subject || 'Academic Study',
        topic: topic || 'General Concept',
        history: newMessages.slice(-10).map(m => ({ role: m.role, content: m.content })),
      });
      setMessages(prev => [...prev, { role: 'model', content: res.data?.reply || 'No response generated. Please refine your inquiry.' }]);
    } catch {
      setMessages(prev => [...prev, { role: 'model', content: 'Inference request failed. Please check your connectivity and retry.' }]);
    }
    setLoading(false);
  };

  const clearChat = () => {
    setMessages([{
      role: 'model',
      content: `Context re-initialized for ${subject} (${topic}). What concept shall we examine?`,
    }]);
  };

  const dynamicSuggestions = [
    `Explain Banker's Algorithm with a concrete allocation state`,
    `Step-by-step breakdown of ${topic || 'this concept'}`,
    `What are the necessary mutual exclusion conditions for ${topic || 'Deadlock'}?`,
    `Provide 3 university exam questions on ${topic || 'this topic'} with model answers`,
    `Analyze edge-case failure modes for ${topic || 'this architecture'}`
  ];

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-3 md:p-6 text-left">
      {/* Context Bar */}
      <div className="p-4 border border-stone-200 bg-white rounded-xl shadow-subtle mb-3 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-stone-950 text-white flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-orange-500" />
            </div>
            <div>
              <h1 className="font-bold text-stone-950 text-sm sm:text-base leading-none">
                Socratic AI Academic Mentor
              </h1>
              <p className="text-[11px] text-stone-500 mt-1 font-mono">
                Context: Deterministic Curriculum Ingestion
              </p>
            </div>
          </div>
          <button
            onClick={clearChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-stone-600 hover:text-stone-950 hover:bg-stone-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Clear History
          </button>
        </div>

        {/* Academic Context Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="flex items-center gap-2 bg-stone-50 px-3 py-1.5 rounded-lg border border-stone-200">
            <BookOpen className="w-4 h-4 text-stone-500 flex-shrink-0" />
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="Subject (e.g. Operating Systems)"
              className="bg-transparent text-xs font-semibold text-stone-900 focus:outline-none w-full"
            />
          </div>
          <div className="flex items-center gap-2 bg-stone-50 px-3 py-1.5 rounded-lg border border-stone-200">
            <Layers className="w-4 h-4 text-orange-600 flex-shrink-0" />
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="Topic (e.g. Deadlock)"
              className="bg-transparent text-xs font-semibold text-stone-900 focus:outline-none w-full"
            />
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50 rounded-xl border border-stone-200 min-h-[360px]">
        {messages.map((msg, i) => <ChatBubble key={i} msg={msg} />)}

        {loading && (
          <div className="flex gap-3 text-left">
            <div className="w-7 h-7 rounded-md bg-stone-900 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
              <GraduationCap className="w-3.5 h-3.5 text-orange-400" />
            </div>
            <div className="px-4 py-2.5 rounded-lg bg-white border border-stone-200 shadow-subtle">
              <span className="text-xs font-mono text-stone-500">Formulating response…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Presets */}
      <div className="px-3 py-2 mt-2 bg-white rounded-lg border border-stone-200">
        <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1.5">
          Curriculum Prompts for {topic || subject}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {dynamicSuggestions.map(s => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              className="px-2.5 py-1 rounded bg-stone-50 border border-stone-200 text-stone-700 text-xs font-medium hover:border-stone-400 hover:text-stone-950 transition-colors text-left cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="px-3 py-2 mt-2 border border-stone-200 bg-white rounded-xl shadow-subtle flex-shrink-0">
        <div className="flex items-center gap-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder={`Ask a question regarding ${subject} · ${topic}...`}
            rows={1}
            className="flex-1 px-2 py-1.5 border-0 text-stone-900 placeholder-stone-400 resize-none focus:outline-none text-xs sm:text-sm max-h-24"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="flex-shrink-0 px-3.5 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer shadow-sm text-xs font-semibold gap-1.5"
          >
            <span>Ask</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
