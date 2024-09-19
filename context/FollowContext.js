// context/FollowContext
import { useSession } from "next-auth/react";
import { createContext, useContext, useState, useEffect } from "react";

const FollowContext = createContext();

export const FollowProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);
  const { data: session, status } = useSession();
  
    const fetchUsers = async () => {
      if (!session?.user?.id) return;

      setLoading(true);
      try {
        const response = await fetch("/api/users");
        const data = await response.json();
        setUsers(data);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };
  
    useEffect(() => {
    if (status === "authenticated") {
      fetchUsers();
    }
  }, [session, status]);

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
      setLoadingBtn(false);
    }
  };

  return (
    <FollowContext.Provider value={{ users, loading, loadingBtn, handleFollow, fetchUsers }}>
      {children}
    </FollowContext.Provider>
  );
};

export const useFollow = () => useContext(FollowContext)