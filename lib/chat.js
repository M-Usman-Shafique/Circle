// lib/chat.js
import { database, ref, onValue, set, push, off, remove } from './firebase';
import { incrementChatCount, incrementMessageCount } from '@/lib/increment';

// Helper function to generate conversation ID
const generateConversationId = (userId1, userId2) => {
  return userId1 < userId2 ? `${userId1}_${userId2}` : `${userId2}_${userId1}`;
};

// Fetch user's username by ID from MongoDB API
const fetchUsername = async (userId) => {
  try {
    const response = await fetch(`/api/users/${userId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch user');
    }
    const data = await response.json();
    return data?.user?.username || "Unknown User";
  } catch (error) {
    console.error('Error fetching username:', error);
    return "Unknown User";
  }
};

// Function to fetch messages from Firebase Realtime Database
export const fetchMessages = (userId1, userId2, setMessages) => {
  const conversationId = generateConversationId(userId1, userId2);
  const chatRef = ref(database, `chats/${conversationId}`);

  // Listener for real-time updates
  const unsubscribe = onValue(chatRef, async (snapshot) => {
    if (snapshot.exists()) {
      const messages = snapshot.val();
      const formattedMessages = await Promise.all(
        Object.keys(messages).map(async (key) => {
          const msg = messages[key];
          const senderName = await fetchUsername(msg.senderId);
          return {id: key, ...msg, senderName };
        })
      );
      setMessages(formattedMessages);
    } else {
      setMessages([]);
    }
  });

  return () => off(chatRef, unsubscribe);
};

// Function to send a message to Firebase Realtime Database
export const sendMessage = async (senderId, recipientId, message, senderName) => {
  const conversationId = generateConversationId(senderId, recipientId);
  const chatRef = ref(database, `chats/${conversationId}`);
  const newMessageRef = push(chatRef);
  const messageData = {
    text: message,
    senderId: senderId,
    recipientId: recipientId,
    senderName: senderName || 'Unknown User',
    timestamp: Date.now(),
  };

  console.log('Sending message with data:', messageData);

  // Save the new message to the database
  await set(newMessageRef, messageData);

    // Update the message count for the recipient
    const recipientMsgCountRefPath = `messages/${recipientId}/msgCount`;
    await incrementMessageCount(recipientMsgCountRefPath, senderId);

    // Update chat-count for recipient
    const recipientChatCountRefPath = `messages/${recipientId}/chatCount`;
    await incrementChatCount(recipientChatCountRefPath, senderId);
};

// Function to delete a message from Firebase Realtime Database
export const deleteMessage = async (userId1, userId2, messageId) => {
  const conversationId = generateConversationId(userId1, userId2);
  const messageRef = ref(database, `chats/${conversationId}/${messageId}`);

  try {
    await remove(messageRef);
  } catch (error) {
    console.error('Error deleting message:', error);
    throw new Error('Failed to delete message');
  }
};