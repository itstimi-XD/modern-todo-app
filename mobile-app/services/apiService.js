import NetInfo from '@react-native-community/netinfo';
import env from '../config/env';
import { offlineStorage } from './offlineStorage';

class ApiService {
  constructor() {
    this.baseUrl = env.API_BASE_URL;
    this.isOnline = true;
    this.setupNetworkListener();
  }

  setupNetworkListener() {
    NetInfo.addEventListener(state => {
      this.isOnline = state.isConnected && state.isInternetReachable;
      if (this.isOnline) {
        this.syncPendingActions();
      }
    });
  }

  async syncPendingActions() {
    if (!env.ENABLE_OFFLINE_MODE) return;

    const pendingActions = await offlineStorage.getPendingActions();
    if (pendingActions.length === 0) return;

    for (const action of pendingActions) {
      try {
        await this.executeAction(action);
      } catch (error) {
        console.error('Error syncing action:', error);
      }
    }

    await offlineStorage.clearPendingActions();
  }

  async executeAction(action) {
    const { type, payload } = action;
    
    switch (type) {
      case 'CREATE':
        return this.createTodo(payload.content, true);
      case 'UPDATE':
        return this.updateTodo(payload.id, payload.data, true);
      case 'DELETE':
        return this.deleteTodo(payload.id, true);
      default:
        throw new Error(`Unknown action type: ${type}`);
    }
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      if (!this.isOnline && env.ENABLE_OFFLINE_MODE) {
        throw new Error('OFFLINE');
      }
      throw error;
    }
  }

  async getAllTodos() {
    if (!this.isOnline && env.ENABLE_OFFLINE_MODE) {
      return await offlineStorage.loadTodos();
    }

    try {
      const todos = await this.request('');
      await offlineStorage.saveTodos(todos);
      return todos;
    } catch (error) {
      if (error.message === 'OFFLINE') {
        return await offlineStorage.loadTodos();
      }
      throw error;
    }
  }

  async createTodo(content, skipOffline = false) {
    if (!this.isOnline && env.ENABLE_OFFLINE_MODE && !skipOffline) {
      const tempId = `temp_${Date.now()}`;
      const newTodo = {
        id: tempId,
        content,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPending: true,
      };
      
      const todos = await offlineStorage.loadTodos();
      todos.unshift(newTodo);
      await offlineStorage.saveTodos(todos);
      
      await offlineStorage.savePendingAction({
        type: 'CREATE',
        payload: { content },
      });

      return newTodo;
    }

    const todo = await this.request('', {
      method: 'POST',
      body: JSON.stringify({ content }),
    });

    const todos = await offlineStorage.loadTodos();
    todos.unshift(todo);
    await offlineStorage.saveTodos(todos);

    return todo;
  }

  async updateTodo(id, data, skipOffline = false) {
    if (!this.isOnline && env.ENABLE_OFFLINE_MODE && !skipOffline) {
      const todos = await offlineStorage.loadTodos();
      const index = todos.findIndex(t => t.id === id || t.id.toString() === id.toString());
      
      if (index !== -1) {
        todos[index] = { ...todos[index], ...data, updatedAt: new Date().toISOString(), isPending: true };
        await offlineStorage.saveTodos(todos);
        
        await offlineStorage.savePendingAction({
          type: 'UPDATE',
          payload: { id, data },
        });

        return todos[index];
      }
      throw new Error('Todo not found');
    }

    const todo = await this.request(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });

    const todos = await offlineStorage.loadTodos();
    const index = todos.findIndex(t => t.id === id || t.id.toString() === id.toString());
    if (index !== -1) {
      todos[index] = todo;
      await offlineStorage.saveTodos(todos);
    }

    return todo;
  }

  async deleteTodo(id, skipOffline = false) {
    if (!this.isOnline && env.ENABLE_OFFLINE_MODE && !skipOffline) {
      const todos = await offlineStorage.loadTodos();
      const filtered = todos.filter(t => t.id !== id && t.id.toString() !== id.toString());
      await offlineStorage.saveTodos(filtered);
      
      await offlineStorage.savePendingAction({
        type: 'DELETE',
        payload: { id },
      });

      return true;
    }

    await this.request(`/${id}`, {
      method: 'DELETE',
    });

    const todos = await offlineStorage.loadTodos();
    const filtered = todos.filter(t => t.id !== id && t.id.toString() !== id.toString());
    await offlineStorage.saveTodos(filtered);

    return true;
  }
}

export default new ApiService();
