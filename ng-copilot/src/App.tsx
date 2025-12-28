
import React from 'react';
import { ConfigProvider, theme } from 'antd';
import ChatLayout from './components/ChatLayout';
import './index.css';

const App: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#10a37f',
        },
      }}
    >
      <ChatLayout />
    </ConfigProvider>
  );
};

export default App;
