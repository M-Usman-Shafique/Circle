// lib/chat.js
import { database, ref, onValue, set, push, off } from './firebase';
import { increment } from '@/lib/increment';

// Helper function to generate conversation ID
const generateConversationId = (userId1, userId2) => {
  return userId1 < userId2 ? `${userId1}_${userId2}` : `${userId2}_${userId1}`;
};

// Function to fetch messages from Firebase Realtime Database
export const fetchMessages = (userId1, userId2, setMessages) => {
  const conversationId = generateConversationId(userId1, userId2);
  const chatRef = ref(database, `chats/${conversationId}`);

  // Listener for real-time updates
  const unsubscribe = onValue(chatRef, (snapshot) => {
    if (snapshot.exists()) {
      const messages = snapshot.val();
      const formattedMessages = Object.keys(messages).map((key) => messages[key]);
      setMessages(formattedMessages);
    } else {
      setMessages([]); // No messages found
    }
  });

  // Return the unsubscribe function to clean up the listener
  return () => off(chatRef, unsubscribe);
};

// Function to send a message to Firebase Realtime Database
export const sendMessage = async (senderId, recipientId, message) => {
  const conversationId = generateConversationId(senderId, recipientId);
  const chatRef = ref(database, `chats/${conversationId}`);
  const newMessageRef = push(chatRef);
  const messageData = {
    text: message,
    senderId: senderId,
    recipientId: recipientId,
    timestamp: Date.now(),
  };

  // Save the new message to the database
  await set(newMessageRef, messageData);

    // Update msg-count for recipient
    const recipientChatCountRefPath = `messages/${recipientId}/chatCount`;
    await increment(recipientChatCountRefPath, senderId);
};
