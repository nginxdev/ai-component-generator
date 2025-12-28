
import React from 'react';
import { Form, Input, Button, Card } from 'antd';
import { SendOutlined } from '@ant-design/icons';

interface InputValues {
    websiteUrl: string;
    cssMapUrl?: string;
    repoUrl: string;
    requestDescription: string;
}

interface InputFormProps {
    onSubmit: (values: InputValues) => void;
    isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
    const [form] = Form.useForm();

    const onFinish = (values: InputValues) => {
        onSubmit(values);
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
            <Card
                bordered={true}
                style={{
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                }}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    requiredMark={false}
                >
                    <Form.Item
                        name="websiteUrl"
                        label="Target Website URL"
                        rules={[{ required: true, message: 'Please input the website URL' }]}
                    >
                        <Input placeholder="https://example.com" />
                    </Form.Item>

                    <Form.Item
                        name="repoUrl"
                        label="Public Repo URL"
                        rules={[{ required: true, message: 'Please input the repo URL' }]}
                    >
                        <Input placeholder="https://github.com/user/repo" />
                    </Form.Item>

                    <Form.Item
                        name="cssMapUrl"
                        label="CSS Map URL (Optional)"
                    >
                        <Input placeholder="URL or Text content" />
                    </Form.Item>

                    <Form.Item
                        name="requestDescription"
                        label="Component Request"
                        rules={[{ required: true, message: 'Please describe the component' }]}
                    >
                        <Input.TextArea
                            rows={4}
                            placeholder="e.g., Text-only share card"
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={isLoading}
                            icon={<SendOutlined />}
                            block
                            style={{
                                height: '40px',
                                fontSize: '16px'
                            }}
                        >
                            Generate Component
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default InputForm;
