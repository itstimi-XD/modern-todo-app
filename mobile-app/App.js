import React, { useState, useEffect, useRef } from 'react';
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
  Animated,
  Platform,
} from 'react-native';
import { PaperProvider, Card, Checkbox, Chip, Snackbar } from 'react-native-paper';
import * as Notifications from 'expo-notifications';
import NetInfo from '@react-native-community/netinfo';
import apiService from './services/apiService';
import { notificationService } from './services/notificationService';
import env from './config/env';

const TodoItem = ({ item, index, onToggle, onDelete }) => {
  const itemAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(itemAnim, {
      toValue: 1,
      duration: 300,
      delay: index * 50,
      useNativeDriver: true,
    }).start();
  }, []);

  const scale = itemAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1],
  });

  const opacity = itemAnim;

  return (
    <Animated.View
      style={{
        opacity,
        transform: [{ scale }],
      }}
    >
      <Card
        style={[
          styles.todoCard,
          item.completed && styles.todoCardCompleted,
          item.isPending && styles.todoCardPending,
        ]}
        onPress={onToggle}
      >
        <Card.Content style={styles.todoContent}>
          <Checkbox
            status={item.completed ? 'checked' : 'unchecked'}
            onPress={onToggle}
            color="#6366f1"
          />
          <View style={styles.todoTextContainer}>
            <Text
              style={[
                styles.todoText,
                item.completed && styles.todoTextCompleted,
              ]}
            >
              {item.content}
            </Text>
            {item.isPending && (
              <Text style={styles.pendingLabel}>동기화 대기 중...</Text>
            )}
          </View>
          <TouchableOpacity
            onPress={onDelete}
            style={styles.deleteButton}
          >
            <Text style={styles.deleteIcon}>🗑️</Text>
          </TouchableOpacity>
        </Card.Content>
      </Card>
    </Animated.View>
  );
};

export default function App() {
  const [todos, setTodos] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [isOnline, setIsOnline] = useState(true);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    initializeApp();
    setupNotifications();
    setupNetworkListener();
  }, []);

  const initializeApp = async () => {
    await loadTodos();
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const setupNotifications = async () => {
    if (env.ENABLE_PUSH_NOTIFICATIONS) {
      await notificationService.requestPermissions();
      const token = await notificationService.registerForPushNotifications();
      if (token) {
        console.log('Push token:', token);
      }

      // Handle notification received while app is foregrounded
      Notifications.addNotificationReceivedListener(notification => {
        console.log('Notification received:', notification);
      });

      // Handle notification tapped
      Notifications.addNotificationResponseReceivedListener(response => {
        console.log('Notification tapped:', response);
      });
    }
  };

  const setupNetworkListener = () => {
    NetInfo.addEventListener(state => {
      const online = state.isConnected && state.isInternetReachable;
      setIsOnline(online);
      if (online) {
        showSnackbar('인터넷에 연결되었습니다');
        loadTodos();
      } else {
        showSnackbar('오프라인 모드입니다');
      }
    });
  };

  const showSnackbar = (message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const loadTodos = async () => {
    setLoading(true);
    try {
      const data = await apiService.getAllTodos();
      setTodos(data);
    } catch (error) {
      console.error('Error loading todos:', error);
      if (isOnline) {
        Alert.alert('오류', '할 일을 불러오는데 실패했습니다.');
      }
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
      const newTodo = await apiService.createTodo(content);
      setTodos([newTodo, ...todos]);
      setInputText('');

      // Show notification
      if (env.ENABLE_PUSH_NOTIFICATIONS) {
        await notificationService.scheduleNotification(
          '할 일 추가됨',
          content
        );
      }

      showSnackbar('할 일이 추가되었습니다!');
    } catch (error) {
      console.error('Error adding todo:', error);
      if (error.message !== 'OFFLINE') {
        Alert.alert('오류', '할 일을 추가하는데 실패했습니다.');
      } else {
        showSnackbar('오프라인 모드: 연결되면 자동으로 동기화됩니다');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleTodo = async (id) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    try {
      const updatedTodo = await apiService.updateTodo(id, {
        completed: !todo.completed,
      });
      setTodos(todos.map((t) => (t.id === id ? updatedTodo : t)));

      if (env.ENABLE_PUSH_NOTIFICATIONS && !todo.completed) {
        await notificationService.scheduleNotification(
          '할 일 완료! 🎉',
          todo.content
        );
      }
    } catch (error) {
      console.error('Error updating todo:', error);
      if (error.message !== 'OFFLINE') {
        Alert.alert('오류', '할 일을 업데이트하는데 실패했습니다.');
      }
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
            await apiService.deleteTodo(id);
            setTodos(todos.filter((t) => t.id !== id));
            showSnackbar('할 일이 삭제되었습니다');
          } catch (error) {
            console.error('Error deleting todo:', error);
            if (error.message !== 'OFFLINE') {
              Alert.alert('오류', '할 일을 삭제하는데 실패했습니다.');
            }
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

  const renderTodoItem = ({ item, index }) => (
    <TodoItem
      item={item}
      index={index}
      onToggle={() => toggleTodo(item.id)}
      onDelete={() => deleteTodo(item.id)}
    />
  );

  return (
    <PaperProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
        
        {!isOnline && (
          <View style={styles.offlineBanner}>
            <Text style={styles.offlineText}>📡 오프라인 모드</Text>
          </View>
        )}

        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.title}>✨ My Todos</Text>
          <Text style={styles.subtitle}>오늘 할 일을 기록하세요</Text>
        </Animated.View>

        <View style={styles.statsContainer}>
          <Animated.View style={[styles.statItem, { opacity: fadeAnim }]}>
            <Text style={styles.statLabel}>전체</Text>
            <Animated.Text style={styles.statValue}>
              {stats.total}
            </Animated.Text>
          </Animated.View>
          <Animated.View style={[styles.statItem, { opacity: fadeAnim }]}>
            <Text style={styles.statLabel}>완료</Text>
            <Animated.Text style={styles.statValue}>
              {stats.completed}
            </Animated.Text>
          </Animated.View>
          <Animated.View style={[styles.statItem, { opacity: fadeAnim }]}>
            <Text style={styles.statLabel}>진행중</Text>
            <Animated.Text style={styles.statValue}>
              {stats.pending}
            </Animated.Text>
          </Animated.View>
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
          <Animated.View
            style={[
              styles.emptyContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyText}>아직 할 일이 없습니다</Text>
            <Text style={styles.emptySubtext}>
              아래에서 새로운 할 일을 추가해보세요!
            </Text>
          </Animated.View>
        ) : (
          <FlatList
            data={filteredTodos}
            renderItem={renderTodoItem}
            keyExtractor={(item) => item.id.toString()}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            refreshing={loading}
            onRefresh={loadTodos}
            removeClippedSubviews={false}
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
            style={[
              styles.addButton,
              (!inputText.trim() || loading) && styles.addButtonDisabled,
            ]}
            onPress={addTodo}
            disabled={loading || !inputText.trim()}
          >
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <Snackbar
          visible={snackbarVisible}
          onDismiss={() => setSnackbarVisible(false)}
          duration={3000}
          style={styles.snackbar}
        >
          {snackbarMessage}
        </Snackbar>
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  offlineBanner: {
    backgroundColor: '#f59e0b',
    padding: 8,
    alignItems: 'center',
  },
  offlineText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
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
  todoCardPending: {
    borderColor: '#f59e0b',
    borderStyle: 'dashed',
  },
  todoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  todoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  todoText: {
    fontSize: 16,
    color: '#f1f5f9',
  },
  todoTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#94a3b8',
  },
  pendingLabel: {
    fontSize: 10,
    color: '#f59e0b',
    marginTop: 4,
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
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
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
  addButtonDisabled: {
    opacity: 0.5,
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
  snackbar: {
    backgroundColor: '#1e293b',
  },
});
