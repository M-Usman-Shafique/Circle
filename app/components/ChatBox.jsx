import { useEffect, useState } from "react";
import { IoSend } from "react-icons/io5";
import { useFollow } from "@/context/FollowContext";
import { useAvatar } from "@/lib/useAvatar";
// import { fetchMessages, sendMessage } from "@/lib/chat"; // Firebase functions

export default function ChatBox({ user }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const { userAvatar, avatarBgColor } = useAvatar(user.username);

  //   useEffect(() => {
  //     // Fetch messages from Firebase for the selected user
  //     const unsubscribe = fetchMessages(user._id, setMessages);
  //     return () => unsubscribe(); // Clean up the listener on unmount
  //   }, [user._id]);

  //   const handleSendMessage = async () => {
  //     if (newMessage.trim()) {
  //       await sendMessage(user._id, newMessage); // Send message to Firebase
  //       setNewMessage(""); // Clear input
  //     }
  //   };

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
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`mb-2 p-2 rounded-lg ${
              msg.senderId === user._id ? "bg-blue-600 ml-auto" : "bg-gray-600"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* Message Input */}
      <div className="flex items-center p-2 bg-[#101012]">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="flex-grow bg-transparent outline-none text-white mr-2"
          placeholder="Type a message..."
        />
        <button onClick className="text-[#877EFF]">
          <IoSend className="text-xl" />
        </button>
      </div>
    </div>
  );
}
