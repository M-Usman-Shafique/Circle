// app/components/ChatBox.jsx
import { useEffect, useRef, useState } from "react";
import { IoSend } from "react-icons/io5";
import { useAvatar } from "@/lib/useAvatar";
import { fetchMessages, sendMessage, deleteMessage } from "@/lib/chat";
import { useSession } from "next-auth/react";
import { multiFormatDateString } from "@/lib/date";
import { RiLoader2Line } from "react-icons/ri";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { GoTrash } from "react-icons/go";
import { useClickOutside } from "@/lib/useClickOutside";
import { SlArrowLeft } from "react-icons/sl";
import { PiSmileySadThin } from "react-icons/pi";
import Loading from "./Loading";
import Link from "next/link";

export default function ChatBox({ user, handleBack }) {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const dropdownRef = useRef(null);

  const { userAvatar, avatarBgColor } = useAvatar(user.username);

  useEffect(() => {
    // Start loading state
    setIsLoading(true);

    // Fetch messages from Firebase for the conversation between the current user and the selected user
    const unsubscribe = fetchMessages(
      currentUserId,
      user._id,
      (fetchedMessages) => {
        setMessages(fetchedMessages);
        setIsLoading(false); // Stop loading once messages are fetched
      }
    );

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

  const toggleDropdown = (index) => {
    setDropdownOpen(dropdownOpen === index ? null : index);
  };

  useClickOutside(dropdownRef, () => setDropdownOpen(null));

  return (
    <div className="flex flex-col justify-between h-full">
      {/* Chat Header */}
      <div className="flex items-center gap-2 p-2 bg-blackover">
        <SlArrowLeft
          onClick={handleBack}
          className="md:hidden text-sm text-slate-500 mx-2"
        />
        <Link href={`/profile/${user._id}`} key={user._id}>
          <div
            className={`w-8 h-8 flex items-center justify-center rounded-full text-black font-semibold text-lg ${avatarBgColor}`}
          >
            {userAvatar}
          </div>
        </Link>
        <h1 className="font-semibold">{user.username}</h1>
      </div>
      {/* Chat Messages */}
      <div className="flex-grow overflow-y-auto p-4 space-y-2">
        {isLoading ? (
          <div className="flex justify-center items-center h-full">
            <Loading />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col justify-center items-center h-full text-gray-500 opacity-60">
            <PiSmileySadThin className="text-5xl" />
            No messages
          </div>
        ) : (
          messages.map((msg, index) => {
            const msgDate = new Date(msg.timestamp).toLocaleString();
            const formattedMsgDate = multiFormatDateString(msgDate);

            return (
              <div
                key={msg.id}
                className={`flex items-center ${
                  msg.senderId === currentUserId
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {msg.senderId === currentUserId && (
                  <div className="relative">
                    <button
                      onClick={() => toggleDropdown(index)}
                      className="opacity-0 hover:opacity-70"
                    >
                      <HiOutlineDotsVertical className="text-xl text-gray-400" />
                    </button>
                    {dropdownOpen === index && (
                      <div
                        ref={dropdownRef}
                        className="absolute right-7 -top-3 border border-gray-700 rounded shadow-lg w-32"
                      >
                        <button
                          onClick={() => {
                            handleDeleteMsg(msg.id);
                            setDropdownOpen(null);
                          }}
                          className="flex items-center pr-5 py-2 pl-2 w-full hover:bg-slate-900 rounded-b-md text-red-600"
                        >
                          <GoTrash className="inline-block text-lg mr-2" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Message Bubble */}
                <div
                  className={`msg-bubble px-2 py-2 rounded max-w-[70%] ${
                    msg.senderId === currentUserId
                      ? "bg-darkpurple righty"
                      : "bg-blackover text-left lefty"
                  }`}
                >
                  <p className="break-words text-sm">{msg.text}</p>
                  <p
                    className={`pl-16 text-[10px] text-right ${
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
          })
        )}
      </div>
      {/* Message Input */}
      <form
        onSubmit={handleSendMessage}
        className="flex items-center p-3 border-t border-gray-800"
      >
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="flex-grow bg-transparent outline-none text-white mr-2 placeholder-gray-500"
          placeholder="Type a message..."
        />
        <button type="submit" className="text-darkpurple">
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
