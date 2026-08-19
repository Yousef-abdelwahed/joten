/**
 * FCM / backend notification types that affect order list or order details data.
 * Add new order-related types here to keep refresh behavior in sync.
 */
export const ORDER_NOTIFICATION_TYPES = [
  "admin_accept_order",
  "admin_refuse_order",
  "admin_cancelled_order",
  "admin_prepared_order",
  "admin_delivery_order",
  "admin_delivered_order",
  "finish_order",
  "store_order",
  "pay_order",
  "cancel_order",
  "refuse_order",
  "rate_order",
  "report_order",
] as const;

export type OrderNotificationType = (typeof ORDER_NOTIFICATION_TYPES)[number];

const ORDER_NOTIFICATION_TYPE_SET = new Set<string>(ORDER_NOTIFICATION_TYPES);

export const isOrderNotificationType = (
  type: unknown,
): type is OrderNotificationType =>
  typeof type === "string" && ORDER_NOTIFICATION_TYPE_SET.has(type);
