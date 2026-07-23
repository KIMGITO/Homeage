import React from 'react';
import { UnreadBadge } from './UnreadBadge';

interface NotificationBadgeProps {
  count: number;
}

export const NotificationBadge: React.FC<NotificationBadgeProps> = ({ count }) => {
  return <UnreadBadge count={count} className="absolute -top-1 -right-1" />;
};
