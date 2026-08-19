import {
  isOrderNotificationType,
  type OrderNotificationType,
} from "~/utils/orderNotificationTypes";

export type OrderNotificationRefreshPayload = {
  type: OrderNotificationType;
  itemId: string | null;
};

type OrderNotificationHandler = (
  payload: OrderNotificationRefreshPayload,
) => void;

const REFRESH_DEBOUNCE_MS = 700;

const handlers = new Set<OrderNotificationHandler>();
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPayload: OrderNotificationRefreshPayload | null = null;

const normalizeItemId = (value: unknown): string | null => {
  if (value === undefined || value === null || value === "") return null;
  if (Array.isArray(value)) {
    return value.length ? String(value[0]) : null;
  }
  return String(value);
};

const extractNotificationType = (
  data: Record<string, unknown> | null | undefined,
): string | null => {
  if (!data) return null;
  const type = data.type ?? data.notification_type ?? data.notificationType;
  return typeof type === "string" ? type : null;
};

const extractItemId = (
  data: Record<string, unknown> | null | undefined,
): string | null => {
  if (!data) return null;
  return normalizeItemId(
    data.item_id ?? data.order_id ?? data.itemId ?? data.orderId,
  );
};

const flushPendingNotification = () => {
  debounceTimer = null;
  const payload = pendingPayload;
  pendingPayload = null;
  if (!payload || handlers.size === 0) return;
  handlers.forEach((handler) => {
    try {
      handler(payload);
    } catch (error) {
      console.error("Order notification refresh handler failed:", error);
    }
  });
};

/**
 * Call from the FCM foreground message handler.
 * Ignores non-order notification types and debounces bursts of updates.
 */
export const dispatchOrderNotificationRefresh = (
  data: Record<string, unknown> | null | undefined,
) => {
  if (!import.meta.client) return;

  const type = extractNotificationType(data);
  if (!isOrderNotificationType(type)) return;

  pendingPayload = {
    type,
    itemId: extractItemId(data),
  };

  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(flushPendingNotification, REFRESH_DEBOUNCE_MS);
};

const subscribeOrderNotification = (handler: OrderNotificationHandler) => {
  if (!import.meta.client) return () => {};

  handlers.add(handler);
  return () => {
    handlers.delete(handler);
  };
};

/**
 * Refresh the active My Orders list when any order-related notification arrives.
 */
export const useOrderListAutoRefresh = (refresh: () => unknown) => {
  let unsubscribe: (() => void) | null = null;

  onMounted(() => {
    unsubscribe = subscribeOrderNotification(() => {
      void refresh();
    });
  });

  onBeforeUnmount(() => {
    unsubscribe?.();
    unsubscribe = null;
  });
};

/**
 * Refresh order details only when the notification targets the opened order.
 */
export const useOrderDetailsAutoRefresh = (
  refresh: () => unknown,
  orderId: MaybeRefOrGetter<string | number | string[] | undefined | null>,
) => {
  let unsubscribe: (() => void) | null = null;

  onMounted(() => {
    unsubscribe = subscribeOrderNotification((payload) => {
      const currentId = normalizeItemId(toValue(orderId));
      if (!currentId || !payload.itemId) return;
      if (payload.itemId !== currentId) return;
      void refresh();
    });
  });

  onBeforeUnmount(() => {
    unsubscribe?.();
    unsubscribe = null;
  });
};
