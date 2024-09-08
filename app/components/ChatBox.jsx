// app/components/ChatBox.jsx
import { useEffect, useState } from "react";
import { IoSend } from "react-icons/io5";
import { useAvatar } from "@/lib/useAvatar";
import { fetchMessages, sendMessage } from "@/lib/chat";
import { useSession } from "next-auth/react";

export default function ChatBox({ user }) {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id; // Assuming you have the current user's ID from the session

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const { userAvatar, avatarBgColor } = useAvatar(user.username);

  useEffect(() => {
    // Fetch messages from Firebase for the conversation between the current user and the selected user
    const unsubscribe = fetchMessages(currentUserId, user._id, setMessages);
    return () => unsubscribe(); // Clean up the listener on unmount
  }, [currentUserId, user._id]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      await sendMessage(currentUserId, user._id, newMessage);
      setNewMessage("");
    }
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
      <div className="flex-grow overflow-y-auto p-4">
        {messages.map((msg, index) => {
          const { userAvatar, avatarBgColor } = useAvatar(msg.senderName);
          // console.log(msg);
          return (
            <div
              key={index}
              // className={`mb-2 p-2 rounded-lg ${
              //   msg.senderId === currentUserId
              //     ? "bg-blue-600 ml-auto"
              //     : "bg-gray-600"
              // }`}
            >
              <div className="flex ">
                <div
                  className={`w-8 h-8 flex items-center justify-center rounded-full text-black font-semibold text-sm ${avatarBgColor}`}
                >
                  {userAvatar}
                </div>
                <div
                  className={`mb-2 p-2 rounded-lg ${
                    msg.senderId === currentUserId
                      ? "bg-blue-600 ml-auto"
                      : "bg-gray-600"
                  }`}
                >
                  <span className="block font-semibold ">
                    {msg.senderId === currentUserId ? "You" : msg.senderName}
                  </span>
                  {msg.text}
                </div>
              </div>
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
          <IoSend className="text-xl" />
        </button>
      </form>
    </div>
  );
}
