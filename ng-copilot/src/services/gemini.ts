
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface GenerateRequest {
    websiteUrl: string;
    repoUrl: string;
    cssMapUrl?: string; // or content
    requestDescription: string;
    apiKey: string;
    model: string;
    customPrompt?: string;
}

export interface ModelInfo {
    name: string;
    displayName: string;
    description: string;
}

export const DEFAULT_PROMPT_TEMPLATE = `
Act as a Senior Frontend Engineer. Your task is to generate a new Angular component and a standalone HTML/CSS preview snippet based on a provided website and repository.

### INPUTS:
- **Target Website:** [{{WEBSITE_URL}}]
- **Source Repository:** [{{REPO_URL}}]
- **Component Request:** ["{{COMPONENT_REQUEST}}"]
{{CSS_MAP_SECTION}}

### CORE REQUIREMENTS:
1. **Style Audit:** Analyze the provided website and repository to identify existing CSS variables, Tailwind/Utility classes, and global design patterns.
2. **Strict Adherence:** DO NOT invent new styles. Use existing classes (e.g., .post-card, .btn-primary) and CSS variables (e.g., --color-primary) found in the repo's global styles.
3. **NEGATIVE CONSTRAINT:** Do NOT use Bootstrap, Tailwind via CDN, Material UI, or any external CSS framework unless strictly present in the repo context. Rely ONLY on the repository's identified styles and variables.
4. **Angular Component:** - Provide a \`.ts\` file using standard Angular 17+ decorators.
   - Provide a \`.html\` file using existing design system classes.
   - Provide a \`.scss\` file only for logic specific to this component, referencing existing theme variables.

### PREVIEW GENERATION STRATEGY (CRITICAL):
For the **Standalone Preview Snippet**, you must NOT generate a generic HTML snippet. Instead, follow this strict process:
1. **Reuse Structure:** Take the **Angular HTML Template** you just generated.
2. **Strip Functionality:** Remove ALL Angular directives (e.g., \`*ngIf\`, \`*ngFor\`, \`[property]\`, \`(event)\`).
3. **Inject Mock Data:** Replace all dynamic bindings (e.g., \`{{ title }}\`) with static, realistic MOCK DATA. This mock data must be relevant to the context of the **Target Website**.
4. **Infer Styles:** Generate an inline \`<style>\` block. You must define the CSS classes used in the structure. **Crucially, the visual properties (colors, fonts, padding, borders, shadows) of these classes must be INFERRED from the visuals of the Target Website.**
   - If the Angular code uses a class like \`.card\`, your inline CSS must define \`.card\` to look exactly like a card on the Target Website.
   - Use the website link to guess the design tokens to make the preview look "native" to that site.

### OUTPUT FORMAT:
- **Part 1: Audit Summary** (Briefly list identified classes/variables being reused).
- **Part 2: Angular Component Code** (TS/HTML/SCSS). Wrap each in code blocks (e.g., \`\`\`typescript\`\`\`, \`\`\`html\`\`\`, \`\`\`scss\`\`\`).
- **Part 3: Inline HTML Preview**. 
   - **IMPORTANT:** Provide this LAST. 
   - Wrap in a \`\`\`html\`\`\` block.
   - Contains the **Mocked, Cleaned Template** + **Inferred Inline CSS**.

Ready? Please start by auditing the styles for the following request: [{{COMPONENT_REQUEST}}]
`;

export const fetchAvailableModels = async (apiKey: string): Promise<ModelInfo[]> => {
    if (!apiKey) return [];

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        if (!response.ok) {
            throw new Error(`Failed to fetch models: ${response.statusText}`);
        }
        const data = await response.json();

        return (data.models || [])
            .filter((m: any) => m.supportedGenerationMethods?.includes('generateContent') && m.name.includes('gemini'))
            .map((m: any) => ({
                name: m.name.replace('models/', ''),
                displayName: m.displayName,
                description: m.description
            }));
    } catch (error) {
        console.error("Error fetching models:", error);
        return [];
    }
};

export const generateComponent = async (req: GenerateRequest): Promise<string> => {
    const genAI = new GoogleGenerativeAI(req.apiKey);
    const modelName = req.model.startsWith('models/') ? req.model : req.model;
    const model = genAI.getGenerativeModel({ model: modelName });

    let prompt = req.customPrompt && req.customPrompt.trim().length > 0 ? req.customPrompt : DEFAULT_PROMPT_TEMPLATE;

    // Perform replacements
    prompt = prompt.replace('{{WEBSITE_URL}}', req.websiteUrl)
        .replace('{{REPO_URL}}', req.repoUrl)
        .replace(/{{COMPONENT_REQUEST}}/g, req.requestDescription)
        .replace('{{CSS_MAP_SECTION}}', req.cssMapUrl ? `- **CSS Map/Context:** ${req.cssMapUrl}` : '');

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    }
};
