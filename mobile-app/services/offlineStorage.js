import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  TODOS: '@todos',
  PENDING_ACTIONS: '@pending_actions',
  LAST_SYNC: '@last_sync',
};

export const offlineStorage = {
  // Save todos locally
  async saveTodos(todos) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(todos));
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
      return true;
    } catch (error) {
      console.error('Error saving todos:', error);
      return false;
    }
  },

  // Load todos from local storage
  async loadTodos() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.TODOS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading todos:', error);
      return [];
    }
  },

  // Save pending action (for sync when online)
  async savePendingAction(action) {
    try {
      const pending = await this.getPendingActions();
      pending.push({
        ...action,
        timestamp: new Date().toISOString(),
        id: Date.now().toString(),
      });
      await AsyncStorage.setItem(STORAGE_KEYS.PENDING_ACTIONS, JSON.stringify(pending));
      return true;
    } catch (error) {
      console.error('Error saving pending action:', error);
      return false;
    }
  },

  // Get pending actions
  async getPendingActions() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PENDING_ACTIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading pending actions:', error);
      return [];
    }
  },

  // Clear pending actions
  async clearPendingActions() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.PENDING_ACTIONS);
      return true;
    } catch (error) {
      console.error('Error clearing pending actions:', error);
      return false;
    }
  },

  // Get last sync time
  async getLastSync() {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);
    } catch (error) {
      console.error('Error getting last sync:', error);
      return null;
    }
  },
};
