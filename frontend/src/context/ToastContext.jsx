import { createContext, useContext } from 'react';
import { App } from 'antd';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const { message } = App.useApp();
  const addToast = (msg, type = 'success') => {
    if (type === 'error') message.error(msg);
    else if (type === 'info') message.info(msg);
    else message.success(msg);
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  return ctx || { addToast: () => {} };
}
