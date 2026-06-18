import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FiBell, FiCheckCircle, FiX, FiClipboard } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { notifAPI } from '../services/api';
import { format } from 'date-fns';
import './NotificationBell.css';

const POLL_MS = 10_000; // poll every 10 seconds

const NotificationBell = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen]                   = useState(false);
  const panelRef  = useRef(null);
  const timerRef  = useRef(null);

  const unread = notifications.filter(n => !n.read).length;

  const fetchNotifications = useCallback(async () => {
    if (!user?._id) return;
    try {
      const res = await notifAPI.getAll();
      setNotifications(res.data || []);
    } catch { /* silently ignore */ }
  }, [user?._id]);

  // Initial fetch + polling
  useEffect(() => {
    fetchNotifications();
    timerRef.current = setInterval(fetchNotifications, POLL_MS);
    return () => clearInterval(timerRef.current);
  }, [fetchNotifications]);

  // Close panel on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkAllRead = async () => {
    await notifAPI.readAll();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleReadOne = async (id) => {
    await notifAPI.readOne(id);
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="notif-bell-wrap" ref={panelRef}>
      <button className="notif-bell-btn" onClick={() => setOpen(o => !o)}>
        <FiBell size={20} />
        {unread > 0 && (
          <span className="notif-badge">{unread > 9 ? '9+' : unread}</span>
        )}
      </button>

      {open && (
        <div className="notif-panel">
          <div className="notif-panel-header">
            <h3>Notifications {unread > 0 && <span className="notif-count-badge">{unread}</span>}</h3>
            <div className="notif-panel-actions">
              {unread > 0 && (
                <button className="mark-all-btn" onClick={handleMarkAllRead}>
                  <FiCheckCircle size={13} /> Mark all read
                </button>
              )}
              <button className="notif-close-btn" onClick={() => setOpen(false)}>
                <FiX size={18} />
              </button>
            </div>
          </div>

          <div className="notif-list">
            {notifications.length === 0 ? (
              <div className="notif-empty">
                <FiBell size={32} />
                <p>No notifications yet</p>
                <span>You'll be notified when tasks are assigned to you</span>
              </div>
            ) : (
              notifications.map(n => (
                <div
                  key={n._id}
                  className={`notif-item ${!n.read ? 'unread' : ''}`}
                  onClick={() => handleReadOne(n._id)}
                >
                  <div className={`notif-icon-wrap ${!n.read ? 'unread-icon' : ''}`}>
                    <FiClipboard size={15} />
                  </div>
                  <div className="notif-content">
                    <p className="notif-message">{n.message}</p>
                    <span className="notif-time">
                      {format(new Date(n.createdAt), 'MMM d, HH:mm')}
                    </span>
                  </div>
                  {!n.read && <div className="notif-dot" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;