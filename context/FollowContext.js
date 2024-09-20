// context/FollowContext
import { createContext, useContext, useState, useEffect } from "react";
import { useSession } from "next-auth/react";

const FollowContext = createContext();

export const FollowProvider = ({ children }) => {
  const { data: session, status } = useSession();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState({});

  const fetchUsers = async () => {
    if (status !== "authenticated") return;
    setLoading(true);
    try {
      const response = await fetch("/api/users");
      if (!response.ok) {
        console.error("Failed to fetch users:", response.statusText);
        return;
      }
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (
      status === "authenticated" &&
      (!Array.isArray(users) || users.length === 0)
    ) {
      fetchUsers();
    }
  }, [status, users]);

  const handleFollow = async (userId, e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }

    setLoadingBtn((prevLoading) => ({ ...prevLoading, [userId]: true }));

    try {
      const response = await fetch(`/api/users/${userId}/follow`, {
        method: "PATCH",
      });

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
      setLoadingBtn((prevLoading) => ({ ...prevLoading, [userId]: false }));
    }
  };

  return (
    <FollowContext.Provider
      value={{ users, loading, loadingBtn, handleFollow, fetchUsers }}
    >
      {children}
    </FollowContext.Provider>
  );
};

export const useFollow = () => useContext(FollowContext);
