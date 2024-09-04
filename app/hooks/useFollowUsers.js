// hooks/useFollowUsers.js
import { useState, useEffect } from "react";

export const useFollowUsers = (sessionUserId) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/users");
        if (!response.ok) {
          throw new Error("Failed to fetch users");
        }

        const data = await response.json();
        setUsers(data);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // const handleFollow = async (userId, e) => {
  //   if (e) {
  //     e.stopPropagation();
  //     e.preventDefault();
  //   }

  //   setLoadingBtn(true);

  //   try {
  //     const response = await fetch(`/api/users/${userId}/follow`, {
  //       method: "PATCH",
  //     });

  //     if (!response.ok) {
  //       throw new Error("Failed to follow/unfollow user");
  //     }

  //     const data = await response.json();
  //     if (data.success) {
  //       setUsers((prevUsers) =>
  //         prevUsers.map((user) =>
  //           user._id === userId
  //             ? { ...user, isFollowing: data.isFollowing }
  //             : user
  //         )
  //       );
  //     }
  //   } catch (error) {
  //     console.error("Error following/unfollowing user:", error);
  //   } finally {
  //     setLoadingBtn(false);
  //   }
  // };

  const handleFollow = async (userId, e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }

    setLoadingBtn(true);

    try {
      const response = await fetch(`/api/users/${userId}/follow`, {
        method: "PATCH",
      });

      if (!response.ok) {
        throw new Error("Failed to follow/unfollow user");
      }

      const data = await response.json();
      if (data.success) {
        setUsers((prevUsers) => {
          // Update the followed status
          return prevUsers.map((user) => {
            if (user._id === userId) {
              return { ...user, isFollowing: data.isFollowing };
            }
            return user;
          });
        });
      }
    } catch (error) {
      console.error("Error following/unfollowing user:", error);
    } finally {
      setLoadingBtn(false);
    }
  };

  return { users, loading, loadingBtn, handleFollow };
};
