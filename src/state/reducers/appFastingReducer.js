// FastingTracker Redux Reducer
const initialState = {
  timers: [],
  currentFast: null,
  fasts: [],
  isLoading: false,
  error: null
};

// Action Types
export const FASTING_ACTION_TYPES = {
  SET_TIMERS: 'FASTING_SET_TIMERS',
  GET_TIMERS: 'FASTING_GET_TIMERS',
  CREATE_TIMER: 'FASTING_CREATE_TIMER',
  DELETE_TIMER: 'FASTING_DELETE_TIMER',
  LOAD_FASTING_DATA: 'FASTING_LOAD_DATA',
  CLEAR_FASTING_DATA: 'FASTING_CLEAR_DATA',
  SET_LOADING: 'FASTING_SET_LOADING',
  SET_ERROR: 'FASTING_SET_ERROR'
};

// Reducer
const appFastingReducer = (state = initialState, action) => {
  switch (action.type) {
    case FASTING_ACTION_TYPES.SET_TIMERS:
      return {
        ...state,
        timers: action.payload,
        isLoading: false,
        error: null
      };

    case FASTING_ACTION_TYPES.GET_TIMERS:
      return {
        ...state,
        isLoading: true,
        error: null
      };

    case FASTING_ACTION_TYPES.CREATE_TIMER:
      return {
        ...state,
        timers: [...state.timers, action.payload],
        isLoading: false,
        error: null
      };

    case FASTING_ACTION_TYPES.DELETE_TIMER:
      return {
        ...state,
        timers: state.timers.filter(timer => timer.id !== action.payload),
        isLoading: false,
        error: null
      };

    case FASTING_ACTION_TYPES.LOAD_FASTING_DATA:
      return {
        ...state,
        ...action.payload,
        isLoading: false,
        error: null
      };

    case FASTING_ACTION_TYPES.CLEAR_FASTING_DATA:
      return {
        ...initialState
      };

    case FASTING_ACTION_TYPES.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };

    case FASTING_ACTION_TYPES.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false
      };

    default:
      return state;
  }
};

// Action Creators
export const ActionSetTimers = (dispatch) => (timers) => {
  dispatch({
    type: FASTING_ACTION_TYPES.SET_TIMERS,
    payload: timers
  });
};

export const ActionGetTimers = (dispatch) => () => {
  dispatch({
    type: FASTING_ACTION_TYPES.GET_TIMERS
  });
  
  // Simulate loading timers from localStorage or API
  setTimeout(() => {
    try {
      const savedTimers = localStorage.getItem('fastingTrackerTimers');
      const timers = savedTimers ? JSON.parse(savedTimers) : [];
      dispatch({
        type: FASTING_ACTION_TYPES.SET_TIMERS,
        payload: timers
      });
    } catch (error) {
      dispatch({
        type: FASTING_ACTION_TYPES.SET_ERROR,
        payload: 'Failed to load timers'
      });
    }
  }, 100);
};

export const ActionCreateTimer = (dispatch) => (timer) => {
  dispatch({
    type: FASTING_ACTION_TYPES.CREATE_TIMER,
    payload: timer
  });
  
  // Save to localStorage
  try {
    const savedTimers = localStorage.getItem('fastingTrackerTimers');
    const timers = savedTimers ? JSON.parse(savedTimers) : [];
    timers.push(timer);
    localStorage.setItem('fastingTrackerTimers', JSON.stringify(timers));
  } catch (error) {
    console.error('Failed to save timer:', error);
  }
};

export const ActionDeleteTimer = (dispatch) => (timerId) => {
  dispatch({
    type: FASTING_ACTION_TYPES.DELETE_TIMER,
    payload: timerId
  });
  
  // Update localStorage
  try {
    const savedTimers = localStorage.getItem('fastingTrackerTimers');
    const timers = savedTimers ? JSON.parse(savedTimers) : [];
    const updatedTimers = timers.filter(timer => timer.id !== timerId);
    localStorage.setItem('fastingTrackerTimers', JSON.stringify(updatedTimers));
  } catch (error) {
    console.error('Failed to delete timer:', error);
  }
};

export const ActionLoadFastingData = (dispatch) => (data) => {
  dispatch({
    type: FASTING_ACTION_TYPES.LOAD_FASTING_DATA,
    payload: data
  });
  
  // Save to localStorage
  try {
    localStorage.setItem('fastingTrackerData', JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save fasting data:', error);
  }
};

export const ActionClearFastingData = (dispatch) => () => {
  dispatch({
    type: FASTING_ACTION_TYPES.CLEAR_FASTING_DATA
  });
  
  // Clear localStorage
  try {
    localStorage.removeItem('fastingTrackerTimers');
    localStorage.removeItem('fastingTrackerData');
  } catch (error) {
    console.error('Failed to clear fasting data:', error);
  }
};

export default appFastingReducer;