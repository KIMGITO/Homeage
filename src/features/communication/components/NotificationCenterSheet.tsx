import React, { useState } from 'react';
import { useNotificationStore } from '../stores/notificationStore';
import { useAuthStore } from '../../../stores/authStore';
import { NotificationCard } from './NotificationCard';
import { EmptyNotifications } from './EmptyNotifications';
import { CheckCheck, Archive, Filter } from 'lucide-react';
import { AppSearchInput } from '../../../components/inputs';

export const NotificationCenterSheet: React.FC = () => {
  const { currentUser } = useAuthStore();
  const userId = currentUser?.id || 'usr-guest';

  const {
    notifications,
    activeFilter,
    searchQuery,
    setActiveFilter,
    setSearchQuery,
    markAsRead,
    markAllAsRead,
    archiveNotification,
    deleteNotification,
  } = useNotificationStore();

  const filteredNotifications = notifications.filter((n) => {
    // Filter status
    if (activeFilter === 'UNREAD' && (n.readAt || n.archivedAt)) return false;
    if (activeFilter === 'ARCHIVED' && !n.archivedAt) return false;
    if (activeFilter === 'ALL' && n.archivedAt) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-3 py-2 text-left">
      {/* Search Bar */}
      <AppSearchInput
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search notifications..."
        onClear={() => setSearchQuery('')}
        variant="filled"
      />

      {/* Filter Tabs & Bulk Actions */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-main)] pb-2">
        <div className="flex items-center gap-1">
          {(['ALL', 'UNREAD', 'ARCHIVED'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
                activeFilter === filter
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)]'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <button
          onClick={() => markAllAsRead(userId)}
          className="flex items-center gap-1 text-[10px] font-bold text-[var(--brand-primary)] hover:underline"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          Mark All Read
        </button>
      </div>

      {/* List View */}
      <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
        {filteredNotifications.length === 0 ? (
          <EmptyNotifications message="No notifications found in this view." />
        ) : (
          filteredNotifications.map((notif) => (
            <NotificationCard
              key={notif.id}
              notification={notif}
              onMarkRead={(id) => markAsRead(id, userId)}
              onArchive={(id) => archiveNotification(id, userId)}
              onDelete={(id) => deleteNotification(id, userId)}
            />
          ))
        )}
      </div>
    </div>
  );
};
