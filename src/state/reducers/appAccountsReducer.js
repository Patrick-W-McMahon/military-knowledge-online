// AccountsTracker Redux Reducer
const initialState = {
  accounts: [],
  currentAccount: null,
  transactions: [],
  isLoading: false,
  error: null
};

// Action Types
export const ACCOUNTS_ACTION_TYPES = {
  SET_ACCOUNTS: 'ACCOUNTS_SET_ACCOUNTS',
  GET_ACCOUNTS: 'ACCOUNTS_GET_ACCOUNTS',
  CREATE_ACCOUNT: 'ACCOUNTS_CREATE_ACCOUNT',
  DELETE_ACCOUNT: 'ACCOUNTS_DELETE_ACCOUNT',
  LOAD_ACCOUNTS_DATA: 'ACCOUNTS_LOAD_DATA',
  CLEAR_ACCOUNTS_DATA: 'ACCOUNTS_CLEAR_DATA',
  SET_LOADING: 'ACCOUNTS_SET_LOADING',
  SET_ERROR: 'ACCOUNTS_SET_ERROR'
};

// Reducer
const appAccountsReducer = (state = initialState, action) => {
  switch (action.type) {
    case ACCOUNTS_ACTION_TYPES.SET_ACCOUNTS:
      return {
        ...state,
        accounts: action.payload,
        isLoading: false,
        error: null
      };

    case ACCOUNTS_ACTION_TYPES.GET_ACCOUNTS:
      return {
        ...state,
        isLoading: true,
        error: null
      };

    case ACCOUNTS_ACTION_TYPES.CREATE_ACCOUNT:
      return {
        ...state,
        accounts: [...state.accounts, action.payload],
        isLoading: false,
        error: null
      };

    case ACCOUNTS_ACTION_TYPES.DELETE_ACCOUNT:
      return {
        ...state,
        accounts: state.accounts.filter(account => account.id !== action.payload),
        isLoading: false,
        error: null
      };

    case ACCOUNTS_ACTION_TYPES.LOAD_ACCOUNTS_DATA:
      return {
        ...state,
        ...action.payload,
        isLoading: false,
        error: null
      };

    case ACCOUNTS_ACTION_TYPES.CLEAR_ACCOUNTS_DATA:
      return {
        ...initialState
      };

    case ACCOUNTS_ACTION_TYPES.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };

    case ACCOUNTS_ACTION_TYPES.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false
      };

    default:
      return state;
  }
};

// Action Creators for compatibility with AccountsTracker
export const ActionSetTimers = (dispatch) => (accounts) => {
  dispatch({
    type: ACCOUNTS_ACTION_TYPES.SET_ACCOUNTS,
    payload: accounts
  });
};

export const ActionGetTimers = (dispatch) => () => {
  dispatch({
    type: ACCOUNTS_ACTION_TYPES.GET_ACCOUNTS
  });
  
  // Simulate loading accounts from localStorage or API
  setTimeout(() => {
    try {
      const savedAccounts = localStorage.getItem('accountsTrackerData');
      const accounts = savedAccounts ? JSON.parse(savedAccounts) : [];
      dispatch({
        type: ACCOUNTS_ACTION_TYPES.SET_ACCOUNTS,
        payload: accounts
      });
    } catch (error) {
      dispatch({
        type: ACCOUNTS_ACTION_TYPES.SET_ERROR,
        payload: 'Failed to load accounts'
      });
    }
  }, 100);
};

export const ActionCreateTimer = (dispatch) => (account) => {
  dispatch({
    type: ACCOUNTS_ACTION_TYPES.CREATE_ACCOUNT,
    payload: account
  });
  
  // Save to localStorage
  try {
    const savedAccounts = localStorage.getItem('accountsTrackerData');
    const accounts = savedAccounts ? JSON.parse(savedAccounts) : [];
    accounts.push(account);
    localStorage.setItem('accountsTrackerData', JSON.stringify(accounts));
  } catch (error) {
    console.error('Failed to save account:', error);
  }
};

export const ActionDeleteTimer = (dispatch) => (accountId) => {
  dispatch({
    type: ACCOUNTS_ACTION_TYPES.DELETE_ACCOUNT,
    payload: accountId
  });
  
  // Update localStorage
  try {
    const savedAccounts = localStorage.getItem('accountsTrackerData');
    const accounts = savedAccounts ? JSON.parse(savedAccounts) : [];
    const updatedAccounts = accounts.filter(account => account.id !== accountId);
    localStorage.setItem('accountsTrackerData', JSON.stringify(updatedAccounts));
  } catch (error) {
    console.error('Failed to delete account:', error);
  }
};

export const ActionLoadFastingData = (dispatch) => (data) => {
  dispatch({
    type: ACCOUNTS_ACTION_TYPES.LOAD_ACCOUNTS_DATA,
    payload: data
  });
  
  // Save to localStorage
  try {
    localStorage.setItem('accountsTrackerData', JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save accounts data:', error);
  }
};

export const ActionClearFastingData = (dispatch) => () => {
  dispatch({
    type: ACCOUNTS_ACTION_TYPES.CLEAR_ACCOUNTS_DATA
  });
  
  // Clear localStorage
  try {
    localStorage.removeItem('accountsTrackerData');
  } catch (error) {
    console.error('Failed to clear accounts data:', error);
  }
};

export default appAccountsReducer;