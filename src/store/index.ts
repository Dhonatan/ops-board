import { configureStore } from '@reduxjs/toolkit';
import ordersReducer from './ordersSlice';
import presenceReducer from '../presence/presenceSlice';
import lockReducer from '../locks/lockSlice';
import historyReducer from '../history/historySlice';

export const store = configureStore({
  reducer: { orders: ordersReducer, presence: presenceReducer, locks: lockReducer, history: historyReducer },
  middleware: (g) => g({ serializableCheck: false, immutableCheck: false }),
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
