
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

// Create notification context
const NotificationContext = createContext();

// Notification provider
export function NotificationProvider({ children }) {
  // Load notifications from localStorage
  const [notifications, setNotifications] = useState(() => {
    try {
      const savedNotifications = localStorage.getItem("notifications");

      return savedNotifications
        ? JSON.parse(savedNotifications).slice(0, 5)
        : [];
    } catch {
      return [];
    }
  });

  // Save notifications whenever they change
  useEffect(() => {
    localStorage.setItem(
      "notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // Add a new notification
  function addNotification(notification) {
    const newNotification = {
      id: `NOT${Date.now()}`,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      date: new Date().toLocaleString("en-IN"),
      isRead: false,
    };

    setNotifications((previous) =>
  [newNotification, ...previous].slice(0, 5)
    );
  }

  // Mark one notification as read
  function markAsRead(notificationId) {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === notificationId
          ? { ...notification, isRead: true }
          : notification
      )
    );
  }

  // Mark all notifications as read
  function markAllAsRead() {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        isRead: true,
      }))
    );
  }

  // Delete one notification
  function deleteNotification(notificationId) {
    setNotifications((previous) =>
      previous.filter(
        (notification) => notification.id !== notificationId
      )
    );
  }

  // Calculate unread notification count
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

// Custom hook
export function useNotifications() {
  return useContext(NotificationContext);
}
