// app/notifications/page.jsx
"use client";
import { useEffect, useState } from "react";
import { getSession } from "next-auth/react";
import Loading from "../components/Loading";
import { IoMdNotificationsOutline } from "react-icons/io";
import { IoCloseOutline } from "react-icons/io5";
import { FcLike } from "react-icons/fc";
import { FaUser } from "react-icons/fa6";
import { MdComment } from "react-icons/md";
import { database, ref, set, remove } from "@/lib/firebase";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      const session = await getSession();
      if (!session) return;

      const res = await fetch("/api/notifications");
      const data = await res.json();

      // console.log("Fetched notifications data:", data);

      setNotifications(data);
      setLoading(false);
    };

    fetchNotifications();
  }, []);

  const handleDelete = async (id) => {
    const session = await getSession();
    if (!session) return;

    try {
      await fetch(`/api/notifications/${id}`, { method: "DELETE" });
      setNotifications(
        notifications.filter((notification) => notification._id !== id)
      );
      // Remove notification from Firebase as well
      const notificationRef = ref(
        database,
        `notifications/${session.user.id}/${id}`
      );
      await remove(notificationRef);
    } catch (error) {
      console.error("Failed to delete notification:", error);
    } finally {
    }
  };

  const markAllAsRead = async () => {
    const session = await getSession();
    if (!session) return;
    if (notifications.length === 0) return;

    await fetch("/api/notifications/read-delete", { method: "PATCH" });
    setNotifications(
      notifications.map((notification) => ({ ...notification, isRead: true }))
    );

    // Reset the unread count to zero in Firebase
    const notificationCountRef = ref(
      database,
      `notifications/${session.user.id}/unreadCount`
    );
    await set(notificationCountRef, 0);
  };

  const deleteAllNotifications = async () => {
    const session = await getSession();
    if (!session) return;
    if (notifications.length === 0) return;

    await fetch("/api/notifications/read-delete", { method: "DELETE" });
    // Then, delete notifications from Firebase
    const notificationsRef = ref(database, `notifications/${session.user.id}`);
    try {
      // Remove all notifications from Firebase
      await remove(notificationsRef);
      setNotifications([]);
    } catch (error) {
      console.error("Failed to delete notifications from Firebase:", error);
    } finally {
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-[100vh] w-full">
        <Loading />
      </div>
    );

  return (
    <div className="text-white min-h-screen p-6 my-14 md:my-0">
      <h1 className="flex items-center text-2xl gap-1 font-bold mb-4">
        <IoMdNotificationsOutline className="text-[#877EFF] text-4xl" />{" "}
        Notifications
      </h1>
      <div className="mb-4 flex space-x-4">
        <button
          onClick={markAllAsRead}
          className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded"
        >
          Mark as Read
        </button>
        <button
          onClick={deleteAllNotifications}
          className="bg-red-700 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded"
        >
          Delete All
        </button>
      </div>
      {notifications.length === 0 ? (
        <p className="text-gray-400">No notifications yet</p>
      ) : (
        <ul className="space-y-2">
          {notifications.map((notification) => (
            <li
              key={notification._id}
              className="flex justify-between items-center bg-gray-800 p-4 rounded shadow-md"
            >
              {notification.type === "like" && (
                <span className="flex justify-center items-center gap-2">
                  <FcLike className="text-xl" />
                  <p>{notification.fromUser.username} liked your post</p>
                </span>
              )}
              {notification.type === "comment" && (
                <span className="flex justify-center items-center gap-2">
                  <MdComment className="text-xl text-[#877EFF]" />
                  <p>{notification.fromUser.username} commented on your post</p>
                </span>
              )}
              {notification.type === "follow" && (
                <span className="flex justify-center items-center gap-2">
                  <FaUser className="text-lg text-[#877EFF]" />
                  <p>{notification.fromUser.username} started following you</p>
                </span>
              )}
              <span
                onClick={() => handleDelete(notification._id)}
                className="hover:bg-red-600 opacity-30 hover:opacity-80 rounded-full p-1 cursor-pointer text-lg"
              >
                <IoCloseOutline />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
