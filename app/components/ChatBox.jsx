// app/components/ChatBox.jsx
import { useEffect, useState } from "react";
import { IoSend } from "react-icons/io5";
import { useAvatar } from "@/lib/useAvatar";
import { fetchMessages, sendMessage, deleteMessage } from "@/lib/chat";
import { useSession } from "next-auth/react";
import { multiFormatDateString } from "@/lib/date";
import { RiLoader2Line } from "react-icons/ri";
import { HiOutlineDotsVertical } from "react-icons/hi";

export default function ChatBox({ user }) {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);

  const { userAvatar, avatarBgColor } = useAvatar(user.username);

  useEffect(() => {
    // Fetch messages from Firebase for the conversation between the current user and the selected user
    const unsubscribe = fetchMessages(currentUserId, user._id, setMessages);
    return () => unsubscribe(); // Clean up the listener on unmount
  }, [currentUserId, user._id]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (newMessage.trim()) {
      const senderName = session?.user?.name || "Unknown User";
      await sendMessage(currentUserId, user._id, newMessage, senderName);
      setNewMessage("");
      setLoading(false);
    }
  };

  const handleDeleteMsg = async (msgId) => {
    try {
      await deleteMessage(currentUserId, user._id, msgId);
      setMessages((prevMessages) =>
        prevMessages.filter((message) => message.id !== msgId)
      );
    } catch (error) {
      console.error("Error deleting message: ", error);
    }
  };

  const handleEditMsg = (msg) => {
    console.log("edit", msg);
  };

  const toggleDropdown = (index) => {
    setDropdownOpen(dropdownOpen === index ? null : index);
  };

  return (
    <div className="flex flex-col justify-between h-full">
      {/* Chat Header */}
      <div className="flex items-center gap-2 p-2 bg-[#101012]">
        <div
          className={`w-8 h-8 flex items-center justify-center rounded-full text-black font-semibold text-lg ${avatarBgColor}`}
        >
          {userAvatar}
        </div>
        <h1>{user.username}</h1>
      </div>
      {/* Chat Messages */}
      <div className="flex-grow overflow-y-auto p-4 space-y-2">
        {messages.map((msg, index) => {
          const msgDate = new Date(msg.timestamp).toLocaleString();
          const formattedMsgDate = multiFormatDateString(msgDate);

          return (
            <div
              key={msg.id}
              className={`flex items-center ${
                msg.senderId === currentUserId ? "justify-end" : "justify-start"
              }`}
            >
              {msg.senderId === currentUserId && (
                <div className="relative">
                  <button
                    onClick={() => toggleDropdown(index)}
                    className="flex-shrink-0 mr-2 opacity-40 hover:opacity-70"
                  >
                    <HiOutlineDotsVertical className="text-xl text-gray-400" />
                  </button>
                  {dropdownOpen === index && (
                    <div className="absolute right-0 bg-white border rounded shadow-lg w-32">
                      <button
                        onClick={() => {
                          handleEditMsg(msg.id);
                          setDropdownOpen(null);
                        }}
                        className="block px-4 py-2 text-black hover:bg-gray-200 w-full text-left"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          handleDeleteMsg(msg.id);
                          setDropdownOpen(null);
                        }}
                        className="block px-4 py-2 text-black hover:bg-gray-200 w-full text-left"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Message Bubble */}
              <div
                className={`msg-bubble px-2 py-1 rounded max-w-[70%] ${
                  msg.senderId === currentUserId
                    ? "bg-[#877EFF] text-right"
                    : "bg-[#1a1a1b] text-left"
                }`}
              >
                <p className="break-words text-sm">{msg.text}</p>
                <p
                  className={`text-xs ${
                    msg.senderId === currentUserId
                      ? "text-slate-200"
                      : "text-slate-400"
                  }`}
                >
                  {formattedMsgDate}
                </p>
              </div>

              {msg.senderId !== currentUserId && (
                <div className="flex-shrink-0 ml-2" />
              )}
            </div>
          );
        })}
      </div>
      {/* Message Input */}
      <form
        onSubmit={handleSendMessage}
        className="flex items-center p-2 bg-[#101012]"
      >
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="flex-grow bg-transparent outline-none text-white mr-2"
          placeholder="Type a message..."
        />
        <button type="submit" className="text-[#877EFF]">
          {loading ? (
            <RiLoader2Line className="animate-spin text-2xl" />
          ) : (
            <IoSend className="text-2xl" />
          )}
        </button>
      </form>
    </div>
  );
}
