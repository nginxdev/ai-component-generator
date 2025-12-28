
import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, message, Select, Button, Spin, Tabs } from 'antd';
import { ReloadOutlined, RollbackOutlined } from '@ant-design/icons';
import { fetchAvailableModels, type ModelInfo, DEFAULT_PROMPT_TEMPLATE } from '../services/gemini';

interface SettingsModalProps {
    visible: boolean;
    onClose: () => void;
}

const { TextArea } = Input;

const SettingsModal: React.FC<SettingsModalProps> = ({ visible, onClose }) => {
    const [form] = Form.useForm();
    const [models, setModels] = useState<ModelInfo[]>([]);
    const [loadingModels, setLoadingModels] = useState(false);

    const defaultModels = [
        { name: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash', description: 'Fast and versatile' },
        { name: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro', description: 'Complex reasoning' },
        { name: 'gemini-2.0-flash-exp', displayName: 'Gemini 2.0 Flash Exp', description: 'Next gen experimental' },
    ];

    const loadModels = async (apiKey: string) => {
        if (!apiKey) return;
        setLoadingModels(true);
        try {
            const fetched = await fetchAvailableModels(apiKey);
            if (fetched.length > 0) {
                setModels(fetched);
            }
        } catch (e) {
            console.error(e);
            message.error('Failed to fetch models');
        } finally {
            setLoadingModels(false);
        }
    };

    useEffect(() => {
        if (visible) {
            const storedKey = localStorage.getItem('gemini_api_key');
            const storedModel = localStorage.getItem('gemini_model') || 'gemini-1.5-flash';
            const storedPrompt = localStorage.getItem('gemini_custom_prompt') || DEFAULT_PROMPT_TEMPLATE;

            form.setFieldsValue({
                apiKey: storedKey,
                model: storedModel,
                prompt: storedPrompt
            });

            if (storedKey) {
                loadModels(storedKey);
            }
        }
    }, [visible, form]);

    const handleRefreshModels = () => {
        const apiKey = form.getFieldValue('apiKey');
        if (apiKey) {
            loadModels(apiKey);
        } else {
            message.warning('Please enter an API Key first');
        }
    };

    const handleResetPrompt = () => {
        form.setFieldsValue({ prompt: DEFAULT_PROMPT_TEMPLATE });
        message.info('Prompt reset to default template');
    };

    const handleOk = () => {
        form
            .validateFields()
            .then((values) => {
                localStorage.setItem('gemini_api_key', values.apiKey);
                localStorage.setItem('gemini_model', values.model);
                localStorage.setItem('gemini_custom_prompt', values.prompt);
                message.success('Settings saved successfully');
                onClose();
            })
            .catch((info) => {
                console.log('Validate Failed:', info);
            });
    };

    const displayModels = models.length > 0 ? models : defaultModels;

    const items = [
        {
            key: '1',
            label: 'General',
            children: (
                <>
                    <Form.Item
                        name="apiKey"
                        label="Gemini API Key"
                        rules={[{ required: true, message: 'Please input your Gemini API Key' }]}
                    >
                        <Input.Password placeholder="Enter your Gemini API Key" />
                    </Form.Item>

                    <Form.Item
                        label={
                            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                <span>Gemini Model</span>
                                <Button
                                    type="link"
                                    size="small"
                                    icon={<ReloadOutlined />}
                                    onClick={handleRefreshModels}
                                    disabled={loadingModels}
                                >
                                    Refresh List
                                </Button>
                            </div>
                        }
                        required
                    >
                        <Form.Item
                            name="model"
                            noStyle
                            rules={[{ required: true, message: 'Please select a model' }]}
                        >
                            <Select
                                placeholder="Select a model"
                                loading={loadingModels}
                                notFoundContent={loadingModels ? <Spin size="small" /> : null}
                            >
                                {displayModels.map(model => (
                                    <Select.Option key={model.name} value={model.name}>
                                        {model.displayName || model.name} <span style={{ opacity: 0.5, fontSize: '0.8em' }}>({model.name})</span>
                                    </Select.Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Form.Item>
                </>
            ),
        },
        {
            key: '2',
            label: 'Advanced: Prompt Editor',
            children: (
                <>
                    <div style={{ marginBottom: 10, color: '#666', fontSize: '12px' }}>
                        Use tokens: <code>{`{{WEBSITE_URL}}`}</code>, <code>{`{{REPO_URL}}`}</code>, <code>{`{{COMPONENT_REQUEST}}`}</code>
                    </div>
                    <Form.Item
                        name="prompt"
                        noStyle
                    >
                        <TextArea
                            rows={15}
                            style={{ fontFamily: 'monospace', fontSize: '12px' }}
                        />
                    </Form.Item>
                    <Button
                        type="dashed"
                        size="small"
                        icon={<RollbackOutlined />}
                        onClick={handleResetPrompt}
                        style={{ marginTop: 10 }}
                    >
                        Reset to Default
                    </Button>
                </>
            ),
        },
    ];

    return (
        <Modal
            title="Settings"
            open={visible}
            onOk={handleOk}
            onCancel={onClose}
            okText="Save"
            width={700}
        >
            <Form form={form} layout="vertical">
                <Tabs defaultActiveKey="1" items={items} />
            </Form>
        </Modal>
    );
};

export default SettingsModal;
