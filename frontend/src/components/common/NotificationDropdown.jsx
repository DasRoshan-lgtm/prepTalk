import React, { useState, useEffect, useRef } from 'react';
import {
  Bell, CheckCheck, Clock, Sparkles, BookOpen,
  FileText, MessageSquare, AlertCircle, X, ChevronRight, Check
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient.js';

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'UNREAD'
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const res = await axiosClient.get('/notifications?limit=25');
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      // Silently handle polling errors
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 25 seconds for new notifications
    const interval = setInterval(fetchNotifications, 25000);
    return () => clearInterval(interval);
  }, []);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const markAsRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await axiosClient.patch(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
      setUnreadCount(c => Math.max(0, c - 1));
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const markAllAsRead = async () => {
    setLoading(true);
    try {
      await axiosClient.patch('/notifications/mark-all-read');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all as read', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationClick = (notif) => {
    if (!notif.isRead) {
      markAsRead(notif._id);
    }
    setOpen(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  const filtered = filter === 'UNREAD'
    ? notifications.filter(n => !n.isRead)
    : notifications;

  const getTypeIcon = (type) => {
    switch (type) {
      case 'TEACHER_MESSAGE':
        return <MessageSquare className="w-4 h-4 text-sky-500" />;
      case 'STUDY_MATERIAL':
        return <FileText className="w-4 h-4 text-indigo-500" />;
      case 'MOCK_TEST':
        return <Sparkles className="w-4 h-4 text-amber-500" />;
      case 'DAILY_REMINDER':
        return <Clock className="w-4 h-4 text-emerald-500" />;
      case 'ASSIGNMENT':
        return <BookOpen className="w-4 h-4 text-purple-500" />;
      default:
        return <Bell className="w-4 h-4 text-indigo-500" />;
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return 'Just now';
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => {
          setOpen(prev => !prev);
          if (!open) fetchNotifications();
        }}
        className={`relative p-2 rounded-xl transition-all duration-200 ${
          open
            ? 'bg-indigo-50 text-indigo-600 ring-2 ring-indigo-200'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        }`}
        aria-label="View notifications"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-md animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Modal */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200/90 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4.5 h-4.5 text-indigo-400" />
              <h3 className="font-bold text-sm">Notifications</h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500/40 text-indigo-200 border border-indigo-400/30">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  disabled={loading}
                  className="text-[11px] font-semibold text-indigo-300 hover:text-white flex items-center gap-1 transition-colors"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center px-4 py-2 border-b border-slate-100 bg-slate-50/70 text-xs font-semibold gap-2">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                filter === 'ALL'
                  ? 'bg-white text-indigo-700 shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('UNREAD')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                filter === 'UNREAD'
                  ? 'bg-white text-indigo-700 shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* List Content */}
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <div className="py-12 px-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto mb-3">
                  <Check className="w-6 h-6" />
                </div>
                <p className="font-bold text-slate-800 text-sm">You're all caught up!</p>
                <p className="text-xs text-slate-400 mt-1">
                  {filter === 'UNREAD' ? 'No unread notifications right now.' : 'Academic alerts, messages, and reminders will appear here.'}
                </p>
              </div>
            ) : (
              filtered.map(notif => (
                <div
                  key={notif._id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-3.5 transition-colors cursor-pointer flex gap-3 items-start relative group ${
                    notif.isRead
                      ? 'bg-white hover:bg-slate-50/80 text-slate-600'
                      : 'bg-indigo-50/40 hover:bg-indigo-50/70 text-slate-900'
                  }`}
                >
                  {/* Left indicator strip for unread */}
                  {!notif.isRead && (
                    <span className="absolute left-0 top-3 bottom-3 w-1 bg-indigo-600 rounded-r-full" />
                  )}

                  {/* Icon */}
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm border ${
                    notif.isRead ? 'bg-slate-100 border-slate-200' : 'bg-white border-indigo-200'
                  }`}>
                    {getTypeIcon(notif.type)}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className={`text-xs truncate ${notif.isRead ? 'font-semibold text-slate-700' : 'font-bold text-slate-900'}`}>
                        {notif.title}
                      </p>
                      <span className="text-[10px] text-slate-400 flex-shrink-0 flex items-center gap-0.5 font-medium">
                        <Clock className="w-2.5 h-2.5" />
                        {formatTime(notif.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {notif.message}
                    </p>

                    <div className="flex items-center justify-between mt-2 pt-1">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                        {notif.senderName || 'PREPTALK'}
                      </span>

                      {!notif.isRead && (
                        <button
                          onClick={(e) => markAsRead(notif._id, e)}
                          className="opacity-0 group-hover:opacity-100 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 transition-opacity flex items-center gap-0.5"
                        >
                          <Check className="w-3 h-3" /> Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
              <span className="text-[11px] text-slate-400 font-medium">
                Showing latest academic notifications
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
