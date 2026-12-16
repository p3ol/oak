import {
  type LucideIcon,
  type LucideProps,
  Bold,
  ChevronDown,
  Heading,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link,
  List,
  ListOrdered,
  ALargeSmall,
  Minus,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  Type,
  Underline,
  Undo2,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  undo: Undo2,
  redo: Redo2,
  bold: Bold,
  italic: Italic,
  underline: Underline,
  strikethrough: Strikethrough,
  link: Link,
  fontSize: ALargeSmall,
  bulletedList: List,
  numberedList: ListOrdered,
  removeFormat: RemoveFormatting,
  outdent: IndentDecrease,
  indent: IndentIncrease,
  alignLeft: TextAlignStart,
  alignCenter: TextAlignCenter,
  alignRight: TextAlignEnd,
  alignJustify: TextAlignJustify,
  horizontalLine: Minus,
  blockQuote: Quote,
  insertTable: Table,
  heading: Heading,
  chevron: ChevronDown,
};

export declare interface IconProps extends Omit<LucideProps, 'color'> {
  name: string;
  /** Color of the bar under the font color icon */
  color?: string;
}

const Icon = ({ name, color, ...rest }: IconProps) => {
  if (name === 'fontColor') {
    return (
      <span className="relative flex">
        <Type aria-hidden { ...rest } />
        <span
          className="absolute inset-x-0.5 -bottom-1 h-0.75 rounded-full"
          style={{ background: color || 'currentColor' }}
        />
      </span>
    );
  }

  const Component = ICONS[name];

  return Component ? <Component aria-hidden { ...rest } /> : null;
};

Icon.displayName = 'Icon';

export default Icon;
