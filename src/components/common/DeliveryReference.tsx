import React from 'react';
import { Package, RotateCcw } from 'lucide-react';
import { ReferenceBadge } from './ReferenceBadge';

interface DeliveryReferenceProps {
  deliveryRef?: string;
  rawId?: string;
  createdAt?: string;
  isReturnParcel?: boolean;
  returnParcelRef?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const DeliveryReference: React.FC<DeliveryReferenceProps> = ({
  deliveryRef,
  rawId,
  createdAt,
  isReturnParcel,
  returnParcelRef,
  size = 'md',
}) => {
  return (
    <div className="inline-flex items-center gap-2 flex-wrap">
      <ReferenceBadge
        referenceNo={deliveryRef}
        rawId={rawId}
        prefix="DLV"
        createdAt={createdAt}
        size={size}
      />
      {isReturnParcel && (
        <ReferenceBadge
          referenceNo={returnParcelRef}
          rawId={rawId ? `${rawId}-RET` : undefined}
          prefix="PCL"
          createdAt={createdAt}
          size="sm"
          className="bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800"
        />
      )}
    </div>
  );
};
