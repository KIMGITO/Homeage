import React from 'react';
import { DeliveryHistoryItem } from '../../features/deliveries/types/delivery';
import { TimelineItem } from './TimelineItem';

interface ActivityCardProps {
  item: DeliveryHistoryItem;
  isLatest?: boolean;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ item, isLatest }) => {
  return (
    <TimelineItem
      status={item.status}
      timestamp={item.timestamp}
      actor={item.actor}
      notes={item.notes}
      isLatest={isLatest}
    />
  );
};
