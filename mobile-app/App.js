import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { PaperProvider, Card, Checkbox, FAB, Chip } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = 'http://localhost:8080/api/todos'; // 개발용, 실제로는 환경변수 사용

export default function App() {
  const [todos, setTodos] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all, pending, completed

  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_BASE);
      if (!response.ok) throw new Error('Failed to load todos');
      const data = await response.json();
      setTodos(data);
    } catch (error) {
      console.error('Error loading todos:', error);
      Alert.alert('오류', '할 일을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    const content = inputText.trim();
    if (!content) {
      Alert.alert('알림', '할 일을 입력해주세요.');
      return;
    }

    if (content.length > 500) {
      Alert.alert('알림', '할 일은 500자 이하로 입력해주세요.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(API_BASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) throw new Error('Failed to create todo');
      const newTodo = await response.json();
      setTodos([newTodo, ...todos]);
      setInputText('');
    } catch (error) {
      console.error('Error adding todo:', error);
      Alert.alert('오류', '할 일을 추가하는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const toggleTodo = async (id) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    try {
      const response = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          completed: !todo.completed,
        }),
      });

      if (!response.ok) throw new Error('Failed to update todo');
      const updatedTodo = await response.json();
      setTodos(todos.map((t) => (t.id === id ? updatedTodo : t)));
    } catch (error) {
      console.error('Error updating todo:', error);
      Alert.alert('오류', '할 일을 업데이트하는데 실패했습니다.');
    }
  };

  const deleteTodo = async (id) => {
    Alert.alert('삭제 확인', '정말 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_BASE}/${id}`, {
              method: 'DELETE',
            });

            if (!response.ok) throw new Error('Failed to delete todo');
            setTodos(todos.filter((t) => t.id !== id));
          } catch (error) {
            console.error('Error deleting todo:', error);
            Alert.alert('오류', '할 일을 삭제하는데 실패했습니다.');
          }
        },
      },
    ]);
  };

  const getFilteredTodos = () => {
    switch (filter) {
      case 'completed':
        return todos.filter((t) => t.completed);
      case 'pending':
        return todos.filter((t) => !t.completed);
      default:
        return todos;
    }
  };

  const getStats = () => {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const pending = total - completed;
    return { total, completed, pending };
  };

  const stats = getStats();
  const filteredTodos = getFilteredTodos();

  const renderTodoItem = ({ item }) => (
    <Card
      style={[
        styles.todoCard,
        item.completed && styles.todoCardCompleted,
      ]}
      onPress={() => toggleTodo(item.id)}
    >
      <Card.Content style={styles.todoContent}>
        <Checkbox
          status={item.completed ? 'checked' : 'unchecked'}
          onPress={() => toggleTodo(item.id)}
          color="#6366f1"
        />
        <Text
          style={[
            styles.todoText,
            item.completed && styles.todoTextCompleted,
          ]}
        >
          {item.content}
        </Text>
        <TouchableOpacity
          onPress={() => deleteTodo(item.id)}
          style={styles.deleteButton}
        >
          <Text style={styles.deleteIcon}>🗑️</Text>
        </TouchableOpacity>
      </Card.Content>
    </Card>
  );

  return (
    <PaperProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
        <View style={styles.header}>
          <Text style={styles.title}>✨ My Todos</Text>
          <Text style={styles.subtitle}>오늘 할 일을 기록하세요</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>전체</Text>
            <Text style={styles.statValue}>{stats.total}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>완료</Text>
            <Text style={styles.statValue}>{stats.completed}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>진행중</Text>
            <Text style={styles.statValue}>{stats.pending}</Text>
          </View>
        </View>

        <View style={styles.filterContainer}>
          <Chip
            selected={filter === 'all'}
            onPress={() => setFilter('all')}
            style={styles.filterChip}
            selectedColor="#fff"
          >
            전체
          </Chip>
          <Chip
            selected={filter === 'pending'}
            onPress={() => setFilter('pending')}
            style={styles.filterChip}
            selectedColor="#fff"
          >
            진행중
          </Chip>
          <Chip
            selected={filter === 'completed'}
            onPress={() => setFilter('completed')}
            style={styles.filterChip}
            selectedColor="#fff"
          >
            완료
          </Chip>
        </View>

        {loading && todos.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6366f1" />
            <Text style={styles.loadingText}>로딩 중...</Text>
          </View>
        ) : filteredTodos.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyText}>아직 할 일이 없습니다</Text>
            <Text style={styles.emptySubtext}>
              아래에서 새로운 할 일을 추가해보세요!
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredTodos}
            renderItem={renderTodoItem}
            keyExtractor={(item) => item.id.toString()}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            refreshing={loading}
            onRefresh={loadTodos}
          />
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="할 일을 입력하세요..."
            placeholderTextColor="#94a3b8"
            value={inputText}
            onChangeText={setInputText}
            maxLength={500}
            multiline
          />
          <Text style={styles.charCount}>
            {inputText.length}/500
          </Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={addTodo}
            disabled={loading || !inputText.trim()}
          >
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    padding: 20,
    paddingTop: 10,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    minWidth: 80,
    borderWidth: 1,
    borderColor: '#475569',
  },
  statLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#818cf8',
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 10,
  },
  filterChip: {
    backgroundColor: '#1e293b',
    borderColor: '#475569',
    borderWidth: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  todoCard: {
    marginBottom: 12,
    backgroundColor: '#1e293b',
    borderWidth: 2,
    borderColor: '#475569',
    borderRadius: 16,
  },
  todoCardCompleted: {
    opacity: 0.6,
  },
  todoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  todoText: {
    flex: 1,
    fontSize: 16,
    color: '#f1f5f9',
    marginLeft: 12,
  },
  todoTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#94a3b8',
  },
  deleteButton: {
    padding: 8,
  },
  deleteIcon: {
    fontSize: 20,
  },
  inputContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1e293b',
    borderTopWidth: 2,
    borderTopColor: '#475569',
    padding: 16,
    paddingBottom: 34,
  },
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    color: '#f1f5f9',
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#475569',
    marginBottom: 8,
    minHeight: 50,
    maxHeight: 100,
  },
  charCount: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'right',
    marginBottom: 8,
  },
  addButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#94a3b8',
    marginTop: 12,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 20,
    color: '#f1f5f9',
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
  },
});
