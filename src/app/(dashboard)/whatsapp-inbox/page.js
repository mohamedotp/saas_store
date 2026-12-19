'use client';

import { useState, useEffect } from 'react';
import {
  MessageSquare,
  Send,
  User,
  Phone,
  CheckCheck,
  Search,
  Loader2,
  AlertCircle
} from 'lucide-react';

export default function WhatsAppInboxPage() {
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchConversations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/whatsapp/conversations');
      const json = await res.json();
      if (json.success) {
        setConversations(json.data);
        if (json.data.length > 0) setActiveConv(json.data[0]);
      } else {
        setError(json.error?.message || 'تعذر تحميل محادثات الواتساب');
      }
    } catch (err) {
      console.error('Fetch whatsapp conversations error:', err);
      setError('حدث خطأ أثناء تحميل محادثات الواتساب');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConv) return;

    try {
      const res = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: activeConv.customerPhone,
          message: messageText,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setMessageText('');
        fetchConversations();
      }
    } catch (err) {
      console.error('Send message error:', err);
    }
  };

  return (
    <div className="h-[calc(100vh-6.5rem)] flex bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Sidebar: Conversation Threads */}
      <div className="w-80 border-l border-gray-800 flex flex-col bg-gray-950/60 shrink-0">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-white text-sm">
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>محادثات الواتساب Live</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-800/40">
          {loading ? (
            <div className="py-12 flex justify-center text-gray-400 text-xs items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              <span>جاري التحميل...</span>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setActiveConv(conv)}
                className={`w-full p-3.5 text-right transition-all flex items-center gap-3 ${
                  activeConv?.id === conv.id ? 'bg-gray-800/80 border-r-2 border-emerald-500' : 'hover:bg-gray-900/50'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-white text-xs truncate">
                    {conv.customerName || conv.customerPhone}
                  </h4>
                  <p className="text-[10px] text-gray-400 truncate mt-0.5">
                    {conv.messages?.[0]?.body || 'لا توجد رسائل'}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Feed */}
      <div className="flex-1 flex flex-col min-w-0 bg-gray-900/40">
        {activeConv ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-gray-800 bg-gray-950/80 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white text-sm">
                  {activeConv.customerName || activeConv.customerPhone}
                </h3>
                <p className="text-[10px] text-emerald-400 font-mono">+{activeConv.customerPhone}</p>
              </div>
            </div>

            {/* Chat Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {activeConv.messages?.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.sender === 'AGENT' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'AGENT'
                        ? 'bg-emerald-600 text-white rounded-tl-none font-medium'
                        : 'bg-gray-950 text-gray-200 border border-gray-800 rounded-tr-none'
                    }`}
                  >
                    <p>{msg.body}</p>
                    <span className="text-[9px] text-gray-400 block text-left mt-1">
                      {new Date(msg.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 bg-gray-950 border-t border-gray-800 flex items-center gap-2">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="اكتب رسالة الواتساب هنا..."
                className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={!messageText.trim()}
                className="bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl shadow-lg shadow-emerald-600/20 disabled:opacity-50 transition-all"
              >
                <Send className="w-4 h-4 rotate-180" />
              </button>
            </form>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500 text-xs">
            اختر محادثة لعرض التفاصيل
          </div>
        )}
      </div>
    </div>
  );
}
