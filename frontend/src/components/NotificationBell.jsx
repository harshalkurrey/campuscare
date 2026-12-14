import { TranslationText as Tx } from '../context/LanguageContext';
import { useLanguage } from '../context/LanguageContext';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, BellOff, CheckCheck, Loader2 } from 'lucide-react';
import apiClient from '../api/client';

export default function NotificationBell({ onSelectComplaintCode }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const containerRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await apiClient.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Fail quietly for background polling
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    const handleRefresh = () => fetchNotifications();
    window.addEventListener('campus-care:refresh-notifications', handleRefresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener(
        'campus-care:refresh-notifications',
        handleRefresh
      );
    };
  }, [fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      fetchNotifications();
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || markingAll) return;
    try {
      setMarkingAll(true);
      await apiClient.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } finally {
      setMarkingAll(false);
    }
  };

  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
      try {
        const { data } = await apiClient.patch(`/notifications/${item.id}/read`);
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount(data.unreadCount ?? 0);
      } catch {
        // ignore
      }
    }
    if (item.complaintCode && onSelectComplaintCode) {
      onSelectComplaintCode(item.complaintCode);
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={t('Open notifications')}
        aria-expanded={open}
        className={`relative flex h-9 w-9 items-center justify-center rounded-lg border-[1.5px] transition-colors ${
          open
            ? 'border-[#2563EB]/75 bg-slate-100 text-slate-900'
            : 'border-slate-300/90 bg-white/95 text-slate-600 hover:border-[#2563EB]/75 hover:bg-slate-50 hover:text-slate-900'
        }`}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 ? (
          <span className="font-mono tabular-nums absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1D4ED8] px-1 text-xs font-bold text-white ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="animate-modal-in fixed right-3 left-3 top-16 z-50 overflow-hidden rounded-xl border-[1.5px] border-slate-300/95 bg-white/95 shadow-lg backdrop-blur-md sm:absolute sm:top-11 sm:right-0 sm:left-auto sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-300/85 bg-slate-50/70 px-4 py-3">
            <div>
              <h3 className="font-heading text-base font-bold tracking-tight text-slate-900"><Tx>
                Notification Center
              </Tx></h3>
              <p className="text-xs text-slate-500">
                {unreadCount > 0
                  ? t('{count} unread updates', { count: unreadCount })
                  : t('All notifications read')}
              </p>
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markingAll}
                className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-100 disabled:opacity-50"
              >
                {markingAll ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <CheckCheck className="h-3 w-3" />
                )}
                <Tx>Mark all read</Tx>
              </button>
            ) : null}
          </div>

          <div className="max-h-96 divide-y divide-slate-200/90 overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-slate-700" /><Tx>
                Loading notifications...
              </Tx></div>
            ) : notifications.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <BellOff className="mx-auto h-7 w-7 text-slate-300" />
                <p className="mt-2 text-sm font-semibold text-slate-700"><Tx>
                  No notifications yet
                </Tx></p>
                <p className="mt-0.5 text-xs text-slate-500"><Tx>
                  Updates on assignments, replies, and SLA alerts appear here.
                </Tx></p>
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNotificationClick(item)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                    item.isRead ? 'bg-white' : 'bg-blue-50/35'
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      item.isRead ? 'bg-slate-200' : 'bg-[#1D4ED8]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {item.title}
                      </p>
                      {item.complaintCode ? (
                        <span className="tabular-nums shrink-0 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                          {item.complaintCode}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-600">
                      {item.message}
                    </p>
                    <p className="font-mono tabular-nums mt-1 text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
