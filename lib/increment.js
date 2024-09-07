// lib/increment.js
import { database, ref, runTransaction } from '@/lib/firebase';

// Utility function to increment a conversation count by unique users
export const increment = async (refPath, senderId) => {
  const dbRef = ref(database, refPath);

  try {
    await runTransaction(dbRef, (currentValue) => {
      if (!currentValue) {
        // Initialize with an object if it doesn't exist
        return { [senderId]: true };
      }
      // Add or update the sender ID in the conversation count object
      return { ...currentValue, [senderId]: true };
    });
  } catch (error) {
    console.error("Transaction failed: ", error);
  }
};
