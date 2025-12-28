
import React, { useState } from 'react';
import { Layout, Button } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import ChatArea from './ChatArea';
import SettingsModal from './SettingsModal';

const { Content } = Layout;

const ChatLayout: React.FC = () => {
    const [settingsVisible, setSettingsVisible] = useState(false);

    return (
        <Layout style={{ height: '100vh', background: '#fff' }}>
            <Button
                icon={<SettingOutlined />}
                style={{ position: 'absolute', top: 20, right: 20, zIndex: 1000 }}
                onClick={() => setSettingsVisible(true)}
            />
            <SettingsModal
                visible={settingsVisible}
                onClose={() => setSettingsVisible(false)}
            />
            <Content style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                maxWidth: '1200px',
                margin: '0 auto',
                width: '100%',
                padding: '20px'
            }}>
                <ChatArea />
            </Content>
        </Layout>
    );
};

export default ChatLayout;
