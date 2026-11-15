import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, Send, Sparkles, User, GraduationCap, RefreshCw, BookOpen, Layers, CheckCircle2 } from 'lucide-react';
import axiosClient from '../api/axiosClient.js';

function ChatBubble({ msg }) {
  const isAI = msg.role === 'model' || msg.role === 'assistant';
  return (
    <div className={`flex gap-3 ${isAI ? '' : 'flex-row-reverse'}`}>
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold mt-0.5 ${isAI ? 'bg-gradient-to-br from-indigo-500 to-violet-600' : 'bg-gradient-to-br from-slate-400 to-slate-500'}`}>
        {isAI ? <GraduationCap className="w-4 h-4" /> : <User className="w-4 h-4" />}
      </div>
      <div className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
        isAI
          ? 'bg-white border border-slate-200 text-slate-800 shadow-sm rounded-tl-sm'
          : 'bg-indigo-600 text-white rounded-tr-sm'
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
      content: 'Hi! I\'m your personalized academic AI study mentor. I can explain complex concepts, solve difficult doubts, break down algorithms, and generate practice questions. Select a subject and topic or ask me directly! 📚',
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState(location.state?.subject || 'Operating Systems');
  const [topic, setTopic] = useState(location.state?.topic || 'Deadlock');
  const [syllabuses, setSyllabuses] = useState([]);
  const bottomRef = useRef();

  // Load user's syllabuses to populate subject & topic choices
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

  // Preloaded prompt from MockTest or other pages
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
      setMessages(prev => [...prev, { role: 'model', content: res.data?.reply || 'I didn\'t get a response. Please try again.' }]);
    } catch {
      setMessages(prev => [...prev, { role: 'model', content: '⚠️ I couldn\'t connect to Gemini. Please verify your connection or try again.' }]);
    }
    setLoading(false);
  };

  const clearChat = () => {
    setMessages([{
      role: 'model',
      content: `Chat cleared! We are focusing on ${subject} (${topic}). What would you like to explore? 📚`,
    }]);
  };

  // Dynamic context suggestions
  const dynamicSuggestions = [
    `Explain Banker's Algorithm with an example`,
    `Explain ${topic || 'this concept'} step-by-step with real-world examples`,
    `What are the 4 conditions required for ${topic || 'Deadlock'} to occur?`,
    `Generate 3 practice questions on ${topic || 'this topic'} with solutions`,
    `How does ${topic || 'this concept'} appear in competitive exams?`
  ];

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-2 md:p-4">
      {/* Header with Subject & Topic Context Controls */}
      <div className="p-4 border border-slate-200 bg-white rounded-3xl shadow-sm mb-3 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-base md:text-lg">AI Academic Tutor</h1>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-slate-500 font-medium">Context-Aware Gemini Engine</span>
              </div>
            </div>
          </div>
          <button onClick={clearChat} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Clear Chat
          </button>
        </div>

        {/* Academic Context Selector (Requirement 6: Example: Subject: Operating Systems, Topic: Deadlock) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 border-t border-slate-100">
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <BookOpen className="w-4 h-4 text-indigo-500 flex-shrink-0" />
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="Subject (e.g. Operating Systems)"
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none w-full"
            />
          </div>
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Layers className="w-4 h-4 text-amber-500 flex-shrink-0" />
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="Topic (e.g. Deadlock)"
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none w-full"
            />
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4 bg-slate-50/80 rounded-3xl border border-slate-200 min-h-[350px]">
        {messages.map((msg, i) => <ChatBubble key={i} msg={msg} />)}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center flex-shrink-0 mt-0.5">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 font-medium">Mentor is analyzing…</span>
                <div className="flex gap-1 ml-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Dynamic Academic Context Suggestions */}
      <div className="px-3 py-2.5 mt-2 bg-white rounded-2xl border border-slate-200">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Suggested Questions for {topic || subject}</p>
        <div className="flex flex-wrap gap-1.5">
          {dynamicSuggestions.map(s => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              className="px-2.5 py-1 rounded-xl bg-indigo-50/70 border border-indigo-100 text-indigo-700 text-xs font-medium hover:bg-indigo-100 transition-colors text-left"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="px-3 py-2.5 mt-2 border border-slate-200 bg-white rounded-2xl flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder={`Ask a question about ${subject} - ${topic}...`}
            rows={1}
            className="flex-1 px-3 py-2 rounded-xl border-0 text-slate-800 placeholder-slate-400 resize-none focus:outline-none text-xs md:text-sm max-h-24"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="flex-shrink-0 w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

