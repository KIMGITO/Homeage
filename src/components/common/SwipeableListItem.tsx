import React from 'react';
import { AppSwipeable, AppSwipeableProps } from './AppSwipeable';

export interface SwipeableListItemProps extends AppSwipeableProps {
  isDeleted?: boolean;
  isArchived?: boolean;
  onRestore?: () => void;
}

export const SwipeableListItem: React.FC<SwipeableListItemProps> = (props) => {
  return <AppSwipeable {...props} />;
};

export { AppSwipeable };
