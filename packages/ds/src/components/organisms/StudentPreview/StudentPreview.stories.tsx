import type { Meta, StoryObj } from '@storybook/react';
import { DocumentPreview, QuestionPreview, StagePreview } from './StudentPreview';

const meta: Meta = { title: 'Organisms/StudentPreview' };
export default meta;
export const Question: StoryObj = { render: () => <QuestionPreview question={{ id: 'q', title: 'Where do you live?', type: 'Address', required: true }} onClose={() => undefined} /> };
export const Stage: StoryObj = { render: () => <StagePreview name="Visa Stage" rules={[{ name: 'Passport', type: 'Document type', document: { fixed: true } }, { name: 'Flight', type: 'Flight info' }]} current={0} onClose={() => undefined} /> };
export const Document: StoryObj = { render: () => <DocumentPreview document={{ name: 'Signed agreement', type: 'Document', required: true }} onClose={() => undefined} /> };
