
import React from 'react';
import { Card } from 'antd';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface ResponseDisplayProps {
    content: string;
}

const ResponseDisplay: React.FC<ResponseDisplayProps> = ({ content }) => {
    return (
        <div style={{ color: '#333', lineHeight: '1.6' }}>
            <ReactMarkdown
                components={{
                    code(props) {
                        const { children, className, node, ref, ...rest } = props as any;
                        const match = /language-(\w+)/.exec(className || '');
                        return match ? (
                            <SyntaxHighlighter
                                {...rest}
                                children={String(children).replace(/\n$/, '')}
                                style={vscDarkPlus}
                                language={match[1]}
                                PreTag="div"
                            />
                        ) : (
                            <code className={className} {...rest} style={{ background: '#f0f0f0', padding: '2px 4px', borderRadius: '4px' }}>
                                {children}
                            </code>
                        );
                    }
                }}
            >
                {content}
            </ReactMarkdown>
            <PreviewExtractor content={content} />
        </div>
    );
};

const PreviewExtractor: React.FC<{ content: string }> = ({ content }) => {
    const htmlMatches = [...content.matchAll(/```html([\s\S]*?)```/g)];
    const lastHtml = htmlMatches.length > 0 ? htmlMatches[htmlMatches.length - 1][1] : null;

    if (!lastHtml) return null;

    return (
        <Card
            title={<span style={{ color: '#000' }}>Live Preview</span>}
            style={{ marginTop: '20px', background: '#fff', border: '1px solid #e5e5e5' }}
            bodyStyle={{ padding: 0 }}
        >
            <iframe
                title="preview"
                srcDoc={lastHtml}
                style={{ width: '100%', height: '300px', border: 'none' }}
                sandbox="allow-scripts"
            />
        </Card>
    );
}

export default ResponseDisplay;
