import type { InputHTMLAttributes } from 'react';
import { TextInput } from '@/components/atoms/TextInput';
import type { TextInputSize } from '@/components/atoms/TextInput';

export interface DateTimeInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** `date` or `time` (native browser pickers, as in the prototype). Also `datetime-local`, used by the "Interview date and time" dialog. */
  type?: 'date' | 'time' | 'datetime-local';
  /** Height. The appointment drawer uses 44. */
  size?: TextInputSize;
  /** Error look (`!border-red-600`). */
  error?: boolean;
}

/** Native date / time field styled as `.inp` (appointment drawer: `<input type="date" class="inp !h-11 !text-sm">`). */
export function DateTimeInput({ type = 'date', size = '44', ...rest }: DateTimeInputProps) {
  return <TextInput type={type} size={size} {...rest} />;
}
