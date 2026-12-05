import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { StudentNotification } from "@/types";

type NotificationReadState = {
  isRead: (id: string) => boolean;
  markRead: (id: string) => void;
  markAllRead: (notifications: StudentNotification[]) => void;
  unreadCount: (notifications: StudentNotification[]) => number;
};

const NotificationReadContext = createContext<NotificationReadState | null>(
  null,
);

/**
 * Read state for derived alerts lives only for the current app session; the
 * backend has no durable notification rows to persist it against.
 */
export function NotificationReadProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [readIds, setReadIds] = useState<string[]>([]);

  const value = useMemo<NotificationReadState>(
    () => ({
      isRead: (id) => readIds.includes(id),
      markRead: (id) =>
        setReadIds((current) =>
          current.includes(id) ? current : [...current, id],
        ),
      markAllRead: (notifications) =>
        setReadIds((current) => [
          ...new Set([...current, ...notifications.map((item) => item.id)]),
        ]),
      unreadCount: (notifications) =>
        notifications.filter((item) => !readIds.includes(item.id)).length,
    }),
    [readIds],
  );

  return (
    <NotificationReadContext.Provider value={value}>
      {children}
    </NotificationReadContext.Provider>
  );
}

export function useNotificationRead(): NotificationReadState {
  const state = useContext(NotificationReadContext);
  if (!state) {
    throw new Error("useNotificationRead requires NotificationReadProvider");
  }
  return state;
}
