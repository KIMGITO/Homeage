import { NotificationService } from '../../features/communication/services/NotificationService';
import { FirebaseService } from '../../features/communication/services/FirebaseService';
import { ToastService } from '../../features/communication/services/ToastService';
import { AuditService } from './AuditService';
import { Delivery } from '../../features/deliveries/types/delivery';

export const handleDeliveryRequestNotifications = async (
  delivery: Delivery,
  shopName: string,
  destination: string
) => {
  const dispatcherId = 'usr-dispatcher-1';
  const title = '📦 New Delivery Request';
  const body = `${shopName} sent a new delivery request to ${destination} (${delivery.id}).`;

  // 1. FCM Push Notification to Dispatchers
  try {
    await FirebaseService.sendPushToUser(dispatcherId, title, body, {
      deliveryId: delivery.id,
      shopName,
      destination,
      type: 'NEW_DELIVERY',
    });
  } catch (e) {
    console.error('FCM push error:', e);
  }

  // 2. Store in Notification Center
  try {
    NotificationService.createNotification({
      receiverId: dispatcherId,
      senderId: delivery.shopId,
      senderName: shopName,
      title,
      body,
      type: 'NEW_DELIVERY',
      priority: 'HIGH',
      deepLink: `#delivery-${delivery.id}`,
      metadata: { deliveryId: delivery.id, shopId: delivery.shopId, destination },
    });
  } catch (e) {
    console.error('Notification Center error:', e);
  }

  // 3. Supabase Realtime event
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('supabase:realtime:delivery', {
          detail: {
            event: 'NEW_DELIVERY_REQUEST',
            delivery,
            timestamp: new Date().toISOString(),
          },
        })
      );
    }
  } catch (e) {
    console.error('Supabase Realtime event error:', e);
  }

  // 4. In-app toast notification to Dispatcher
  try {
    ToastService.info(title, body, 'View', () => {
      window.location.hash = `#delivery-${delivery.id}`;
    });

    window.dispatchEvent(
      new CustomEvent('app:toast', {
        detail: {
          text: `📦 New delivery request from ${shopName} to ${destination}!`,
        },
      })
    );
  } catch (e) {
    console.error('In-app toast error:', e);
  }

  // 5. Create Audit Log
  try {
    await AuditService.logActivity(
      delivery.shopId,
      'CREATE_DELIVERY_REQUEST',
      'DELIVERY',
      delivery.id,
      {
        shopName,
        destination,
        deliveryCharge: delivery.deliveryCharge,
        codAmount: delivery.codAmount,
        paymentType: delivery.paymentType,
      }
    );
  } catch (e) {
    console.error('Audit log error:', e);
  }

  // 6. Shop Success Toast
  ToastService.success(
    'Request Sent!',
    'Your delivery request has been sent successfully. The Dispatcher will assign a rider shortly.'
  );
};
