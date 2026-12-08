import type { Meta, StoryObj } from '@storybook/react';
import { FileDropzone } from './FileDropzone';

const meta = {
  title: 'Molecules/FileDropzone',
  component: FileDropzone,
  args: { variant: 'document' },
  argTypes: {
    variant: { control: 'select', options: ['image', 'document'] },
    images: { control: 'object' },
    file: { control: 'object' },
    progress: { control: { type: 'range', min: -1, max: 100 } },
    failed: { control: 'boolean' },
    drag: { control: 'boolean' },
    error: { control: 'text' },
    onFiles: { action: 'files' },
    onRemoveImage: { action: 'removeImage' },
    onReplace: { action: 'replace' },
    onRemoveFile: { action: 'removeFile' },
  },
  decorators: [(S) => <div style={{ width: 512 }}><S /></div>],
} satisfies Meta<typeof FileDropzone>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Document drop zone, empty. */
export const DocumentEmpty: Story = {};
/** A file is dragged over: "Drop to upload". */
export const DocumentDragOver: Story = { args: { drag: true } };
/** Wrong file: red zone and the message. */
export const DocumentError: Story = { args: { error: 'Only PDF, JPG or PNG files' } };
/** File chosen (not uploading): Replace and remove. */
export const DocumentChosen: Story = { args: { file: { name: 'passport-scan.pdf', size: 2411724 } } };
/** Uploading: progress bar, no buttons. */
export const DocumentUploading: Story = { args: { file: { name: 'passport-scan.pdf', size: 2411724 }, progress: 45 } };
/** Done: 100 %, the card as chosen. */
export const DocumentDone: Story = { args: { file: { name: 'transcript.jpg', size: 524288 }, progress: 100 } };
/** Upload failed. */
export const DocumentFailed: Story = { args: { file: { name: 'passport-scan.pdf', size: 2411724 }, failed: true } };
/** Program images: dashed box and hint. */
export const ImagesEmpty: Story = { args: { variant: 'image' } };
/** Program images chosen: thumbnails with remove (one zip). */
export const ImagesChosen: Story = {
  args: {
    variant: 'image',
    images: [
      { name: 'campus.png', url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' fill='rgb(222,214,238)'/></svg>" },
      { name: 'assets.zip', zip: true },
    ],
  },
};
