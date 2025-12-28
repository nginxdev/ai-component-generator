
import React, { useState } from 'react';
import { UserOutlined, RobotOutlined } from '@ant-design/icons';
import { Avatar, List, Skeleton, message } from 'antd';
import InputForm from './InputForm';
import ResponseDisplay from './ResponseDisplay';
import { generateComponent, type GenerateRequest, DEFAULT_PROMPT_TEMPLATE } from '../services/gemini';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    isError?: boolean;
}

const ChatArea: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);

    const handleGenerate = async (values: any) => {
        const apiKey = localStorage.getItem('gemini_api_key');
        const model = localStorage.getItem('gemini_model') || 'gemini-1.5-flash';
        const customPrompt = localStorage.getItem('gemini_custom_prompt') || DEFAULT_PROMPT_TEMPLATE;

        if (!apiKey) {
            message.warning('Please set your Gemini API Key in Settings (Gear Icon) first.');
            return;
        }

        const req: GenerateRequest = {
            websiteUrl: values.websiteUrl,
            repoUrl: values.repoUrl,
            cssMapUrl: values.cssMapUrl,
            requestDescription: values.requestDescription,
            apiKey: apiKey,
            model: model,
            customPrompt: customPrompt
        };

        const userMsg: Message = { role: 'user', content: values.requestDescription };
        setMessages(prev => [...prev, userMsg]);
        setLoading(true);

        try {
            const result = await generateComponent(req);
            const aiMsg: Message = { role: 'assistant', content: result };
            setMessages(prev => [...prev, aiMsg]);
        } catch (err) {
            const errorMsg: Message = { role: 'assistant', content: 'Error generating component. Check API Key and limits.', isError: true };
            setMessages(prev => [...prev, errorMsg]);
            message.error('Failed to generate component');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <div style={{ flex: 1, paddingBottom: '20px' }}>
                <List
                    itemLayout="horizontal"
                    dataSource={messages}
                    renderItem={(item) => (
                        <List.Item style={{
                            padding: '24px',
                            background: item.role === 'assistant' ? '#f7f7f8' : '#fff',
                            borderBottom: '1px solid #e5e5e5'
                        }}>
                            <List.Item.Meta
                                avatar={<Avatar icon={item.role === 'user' ? <UserOutlined /> : <RobotOutlined />} style={{ backgroundColor: item.role === 'user' ? '#1890ff' : '#10a37f' }} />}
                                title={<span style={{ color: '#000', fontWeight: 600 }}>{item.role === 'user' ? 'You' : 'Gemini Angular Copilot'}</span>}
                                description={
                                    item.role === 'assistant' ?
                                        (item.isError ? <span style={{ color: 'red' }}>{item.content}</span> : <ResponseDisplay content={item.content} />)
                                        : <span style={{ color: '#333', fontSize: '16px' }}>{item.content}</span>
                                }
                            />
                        </List.Item>
                    )}
                />
                {loading && (
                    <div style={{ padding: '24px', background: '#f7f7f8' }}>
                        <Skeleton active avatar paragraph={{ rows: 2 }} />
                    </div>
                )}
            </div>

            <div style={{ padding: '20px', background: '#fff', borderTop: '1px solid #e5e5e5' }}>
                <InputForm onSubmit={handleGenerate} isLoading={loading} />
            </div>
        </div>
    );
};

export default ChatArea;
