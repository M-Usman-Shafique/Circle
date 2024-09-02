// hooks/useFollowUsers.js
import { useState, useEffect } from "react";

export const useFollowUsers = (sessionUserId) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("/api/users");
        if (!response.ok) {
          throw new Error("Failed to fetch users");
        }

        const data = await response.json();
        setUsers(data);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };
    fetchUsers();
  }, []);

  const handleFollow = async (userId, e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/users/${userId}/follow`, {
        method: "PATCH",
      });

      if (!response.ok) {
        throw new Error("Failed to follow/unfollow user");
      }

      const data = await response.json();
      if (data.success) {
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user._id === userId
              ? { ...user, isFollowing: data.isFollowing }
              : user
          )
        );
      }
    } catch (error) {
      console.error("Error following/unfollowing user:", error);
    } finally {
      setLoading(false);
    }
  };

  return { users, loading, handleFollow };
};
