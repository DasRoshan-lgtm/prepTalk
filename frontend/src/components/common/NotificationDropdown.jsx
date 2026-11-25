import React, { useState, useEffect, useRef } from 'react';
import {
  Bell, CheckCheck, Clock, BookOpen,
  FileText, MessageSquare, X, Check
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
        return <MessageSquare className="w-3.5 h-3.5 text-stone-700" />;
      case 'STUDY_MATERIAL':
        return <FileText className="w-3.5 h-3.5 text-orange-600" />;
      case 'MOCK_TEST':
        return <Clock className="w-3.5 h-3.5 text-stone-900" />;
      case 'DAILY_REMINDER':
        return <Clock className="w-3.5 h-3.5 text-stone-600" />;
      case 'ASSIGNMENT':
        return <BookOpen className="w-3.5 h-3.5 text-orange-600" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-stone-700" />;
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
        className={`relative p-2 rounded-lg transition-colors ${
          open
            ? 'bg-stone-100 text-stone-950'
            : 'text-stone-600 hover:text-stone-950 hover:bg-stone-100'
        }`}
        aria-label="View notifications"
        title="Notifications"
      >
        <Bell className="w-4.5 h-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 bg-orange-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-elevated border border-stone-200 z-50 overflow-hidden text-left">
          {/* Header */}
          <div className="p-3.5 bg-stone-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-xs uppercase tracking-wider text-stone-200">Notifications</h3>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-600 text-white">
                  {unreadCount}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  disabled={loading}
                  className="text-[11px] font-medium text-stone-400 hover:text-orange-400 flex items-center gap-1 transition-colors"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3 h-3" /> Mark read
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="text-stone-400 hover:text-white p-1 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center px-3 py-1.5 border-b border-stone-200 bg-stone-50 text-xs font-medium gap-2">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-2.5 py-1 rounded text-xs transition-colors ${
                filter === 'ALL'
                  ? 'bg-stone-900 text-white font-semibold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('UNREAD')}
              className={`px-2.5 py-1 rounded text-xs transition-colors ${
                filter === 'UNREAD'
                  ? 'bg-stone-900 text-white font-semibold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* List Content */}
          <div className="max-h-80 overflow-y-auto divide-y divide-stone-100">
            {filtered.length === 0 ? (
              <div className="py-10 px-6 text-center">
                <p className="font-semibold text-stone-800 text-xs">No notifications</p>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  Academic alerts and schedule updates will appear here.
                </p>
              </div>
            ) : (
              filtered.map(notif => (
                <div
                  key={notif._id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-3 transition-colors cursor-pointer flex gap-3 items-start ${
                    notif.isRead
                      ? 'bg-white hover:bg-stone-50 text-stone-700'
                      : 'bg-orange-50/40 hover:bg-orange-50/70 text-stone-950 font-medium'
                  }`}
                >
                  {/* Icon */}
                  <div className={`w-7 h-7 rounded border flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    notif.isRead ? 'bg-stone-100 border-stone-200' : 'bg-white border-orange-200'
                  }`}>
                    {getTypeIcon(notif.type)}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className={`text-xs truncate ${notif.isRead ? 'font-medium text-stone-800' : 'font-bold text-stone-950'}`}>
                        {notif.title}
                      </p>
                      <span className="text-[10px] text-stone-600 flex-shrink-0">
                        {formatTime(notif.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs text-stone-700 mt-0.5 line-clamp-2 leading-relaxed font-normal">
                      {notif.message}
                    </p>

                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[10px] font-bold text-stone-600 uppercase tracking-wider">
                        {notif.senderName || 'Academic System'}
                      </span>

                      {!notif.isRead && (
                        <button
                          onClick={(e) => markAsRead(notif._id, e)}
                          className="text-[10px] font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-0.5"
                        >
                          <Check className="w-3 h-3" /> Done
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
