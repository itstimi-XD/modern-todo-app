import Constants from 'expo-constants';

const ENV = {
  development: {
    API_BASE_URL: 'http://localhost:8080/api/todos',
    ENABLE_OFFLINE_MODE: true,
    ENABLE_PUSH_NOTIFICATIONS: true,
  },
  staging: {
    API_BASE_URL: 'https://staging-api.example.com/api/todos',
    ENABLE_OFFLINE_MODE: true,
    ENABLE_PUSH_NOTIFICATIONS: true,
  },
  production: {
    API_BASE_URL: 'https://api.example.com/api/todos',
    ENABLE_OFFLINE_MODE: true,
    ENABLE_PUSH_NOTIFICATIONS: true,
  },
};

function getEnvVars(env = Constants.expoConfig?.extra?.env || 'development') {
  return ENV[env] || ENV.development;
}

export default getEnvVars();
