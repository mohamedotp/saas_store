'use client';

import { useState } from 'react';
import { Sparkles, Send, Bot, User, Loader2 } from 'lucide-react';

export default function AIAssistantPage() {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'أهلاً بك! أنا مساعد الذكاء الاصطناعي الذكي لمتجرك. اسألني عن الأرباح، حالة المخزون، أو ملخص المبيعات والنواقص!',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const quickPrompts = [
    'ما هي أرباحي الصافية حتى الآن؟',
    'ما هي البضاعة الناقصة والمخزون المنخفض؟',
    'اعطني ملخص حركة البيع والمبيعات اليومية',
  ];

  const handleSend = async (textToSend) => {
    const promptText = textToSend || input;
    if (!promptText.trim() || loading) return;

    const userMsg = { sender: 'user', text: promptText };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText }),
      });

      const json = await res.json();
      if (json.success) {
        setMessages((prev) => [...prev, { sender: 'ai', text: json.data.reply }]);
      } else {
        setMessages((prev) => [...prev, { sender: 'ai', text: 'عذراً، حدث خطأ أثناء معالجة الطلب.' }]);
      }
    } catch (err) {
      console.error('AI chat error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-7.5rem)] flex flex-col bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-4 bg-gray-950/80 border-b border-gray-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-white">مساعد الذكاء الاصطناعي لتحليل المتجر</h1>
          <p className="text-[11px] text-gray-400">إجابات ذكية ولحظية حول المبيعات والأرباح والمخزون</p>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((m, index) => (
          <div
            key={index}
            className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 ${
                m.sender === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
              }`}
            >
              {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                m.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-tl-none font-medium'
                  : 'bg-gray-950 text-gray-200 border border-gray-800 rounded-tr-none'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <div className="w-8 h-8 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/30 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-gray-950 p-3 rounded-2xl border border-gray-800 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
              <span>جاري تحليل بيانات المتجر واستخراج التقرير...</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Prompts Chips */}
      <div className="px-4 py-2 bg-gray-950/40 border-t border-gray-800/60 flex items-center gap-2 overflow-x-auto">
        {quickPrompts.map((qp, i) => (
          <button
            key={i}
            onClick={() => handleSend(qp)}
            className="text-[11px] bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-800 px-3 py-1 rounded-full whitespace-nowrap transition-all"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-gray-950 border-t border-gray-800 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اكتب سؤالك هنا (مثال: ما هي أرباحي؟)..."
          className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-xl shadow-lg shadow-indigo-600/20 disabled:opacity-50 transition-all"
        >
          <Send className="w-4 h-4 rotate-180" />
        </button>
      </form>
    </div>
  );
}
