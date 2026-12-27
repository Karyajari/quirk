'use client';

import { Field as BaseField } from '@base-ui/react/field';
import * as stylex from '@stylexjs/stylex';
import { EditorContent, useEditor, useEditorState, type ChainedCommands, type Editor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Fragment, useEffect, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { ButtonGroupContext } from './button-group-context.js';
import { Button } from './button.js';
import { FieldWrapper, type FieldTextProps } from './field.js';
import { BoldIcon, BulletListIcon, CodeBlockIcon, CodeIcon, Heading2Icon, Heading3Icon, ItalicIcon, LinkIcon, NumberedListIcon, QuoteIcon, RedoIcon, StrikethroughIcon, UnderlineIcon, UndoIcon } from './icons.js';
import { Input } from './input.js';
import { Popover, PopoverContent, PopoverTrigger } from './popover.js';
import { controlStyles, textStyles } from './shared-styles.js';
import { styleProps, type StyleProps } from './style-props.js';
import { colors, radius, shadow, space } from './tokens.stylex.js';
import { Toolbar, ToolbarButton, ToolbarSeparator } from './toolbar.js';
import { Tooltip, TooltipProvider } from './tooltip.js';
import { useFormReset } from './use-form-reset.js';

const styles = stylex.create({
  root: { position: 'relative', display: 'flex', flexDirection: 'column', width: '100%', borderRadius: radius['--quirk-radius-lg'] },
  toolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    flexShrink: 0,
    alignItems: 'center',
    gap: 2,
    width: 'auto',
    padding: space['--quirk-space-1'],
    borderRadius: 0,
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: colors['--quirk-line'],
    backgroundColor: 'transparent',
    boxShadow: 'none',
  },
  separator: { height: 16, marginInline: space['--quirk-space-1'] },
  pressed: {
    backgroundColor: colors['--quirk-fill'],
    boxShadow: { default: shadow['--quirk-shadow-press'], ':focus-visible': `0 0 0 2px ${colors['--quirk-brand']}` },
  },
  body: { position: 'relative', display: 'grid', flexGrow: 1, minHeight: 0, overflowY: 'auto' },
  mount: { display: 'grid', minWidth: 0 },
  content: { minWidth: 0, minHeight: 120, boxSizing: 'border-box', paddingBlock: space['--quirk-space-2'], paddingInline: space['--quirk-space-3'], outline: 'none' },
  placeholder: { position: 'absolute', insetBlockStart: 0, insetInline: 0, color: colors['--quirk-text-placeholder'], pointerEvents: 'none' },
  linkForm: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-3'], width: 260, margin: 0 },
  linkActions: { display: 'flex', justifyContent: 'flex-end', gap: space['--quirk-space-2'] },
});

// Without a trailing node, the saved HTML does not end with an empty paragraph after a list or heading.
const extensions = [StarterKit.configure({ trailingNode: false, link: { openOnClick: false, defaultProtocol: 'https' } })];

const defaultLabels = {
  toolbar: 'Formatting',
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strike: 'Strikethrough',
  code: 'Inline code',
  heading: 'Heading',
  subheading: 'Subheading',
  bulletList: 'Bullet list',
  orderedList: 'Numbered list',
  blockquote: 'Quote',
  codeBlock: 'Code block',
  link: 'Link',
  linkAddress: 'Link address',
  linkInvalid: 'Enter a valid address',
  linkApply: 'Apply',
  linkRemove: 'Remove',
  undo: 'Undo',
  redo: 'Redo',
};

export type RichTextEditorLabels = typeof defaultLabels;

interface Action {
  label: keyof RichTextEditorLabels;
  icon: ReactNode;
  run: (chain: ChainedCommands) => ChainedCommands;
  isActive?: (editor: Editor) => boolean;
}

const actions: Action[][] = [
  [
    { label: 'bold', icon: <BoldIcon />, run: (chain) => chain.toggleBold(), isActive: (editor) => editor.isActive('bold') },
    { label: 'italic', icon: <ItalicIcon />, run: (chain) => chain.toggleItalic(), isActive: (editor) => editor.isActive('italic') },
    { label: 'underline', icon: <UnderlineIcon />, run: (chain) => chain.toggleUnderline(), isActive: (editor) => editor.isActive('underline') },
    { label: 'strike', icon: <StrikethroughIcon />, run: (chain) => chain.toggleStrike(), isActive: (editor) => editor.isActive('strike') },
    { label: 'code', icon: <CodeIcon />, run: (chain) => chain.toggleCode(), isActive: (editor) => editor.isActive('code') },
  ],
  [
    { label: 'heading', icon: <Heading2Icon />, run: (chain) => chain.toggleHeading({ level: 2 }), isActive: (editor) => editor.isActive('heading', { level: 2 }) },
    { label: 'subheading', icon: <Heading3Icon />, run: (chain) => chain.toggleHeading({ level: 3 }), isActive: (editor) => editor.isActive('heading', { level: 3 }) },
  ],
  [
    { label: 'bulletList', icon: <BulletListIcon />, run: (chain) => chain.toggleBulletList(), isActive: (editor) => editor.isActive('bulletList') },
    { label: 'orderedList', icon: <NumberedListIcon />, run: (chain) => chain.toggleOrderedList(), isActive: (editor) => editor.isActive('orderedList') },
    { label: 'blockquote', icon: <QuoteIcon />, run: (chain) => chain.toggleBlockquote(), isActive: (editor) => editor.isActive('blockquote') },
    { label: 'codeBlock', icon: <CodeBlockIcon />, run: (chain) => chain.toggleCodeBlock(), isActive: (editor) => editor.isActive('codeBlock') },
  ],
  [
    { label: 'undo', icon: <UndoIcon />, run: (chain) => chain.undo() },
    { label: 'redo', icon: <RedoIcon />, run: (chain) => chain.redo() },
  ],
];

/** Completes `example.com`, which would otherwise point to a page of the current site. */
const completeAddress = (address: string) => (/^([a-z][a-z\d+.-]*:|[/#?])/i.test(address) ? address : `https://${address}`);

function applyLink(editor: Editor, href: string) {
  if (!editor.can().setLink({ href })) return false;
  const chain = editor.chain().focus();
  if (editor.state.selection.empty && !editor.isActive('link')) return chain.insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run();
  return chain.extendMarkRange('link').setLink({ href }).run();
}

function LinkForm({ editor, labels, onDone }: { editor: Editor; labels: RichTextEditorLabels; onDone: () => void }) {
  const current = editor.getAttributes('link').href as string | undefined;
  const [address, setAddress] = useState(current ?? '');
  const [isInvalid, setIsInvalid] = useState(false);
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        // React events leave the popup through the component tree, so this would also submit a form around the editor.
        event.stopPropagation();
        if (address.trim() !== '' && applyLink(editor, completeAddress(address.trim()))) onDone();
        else setIsInvalid(true);
      }}
      {...stylex.props(styles.linkForm)}
    >
      <Input
        label={labels.linkAddress}
        type="url"
        placeholder="https://"
        value={address}
        error={isInvalid && labels.linkInvalid}
        onValueChange={(next) => {
          setAddress(next);
          setIsInvalid(false);
        }}
      />
      <div {...stylex.props(styles.linkActions)}>
        {current !== undefined && (
          <Button
            size="sm"
            onClick={() => {
              editor.chain().focus().extendMarkRange('link').unsetLink().run();
              onDone();
            }}
          >
            {labels.linkRemove}
          </Button>
        )}
        <Button type="submit" size="sm" variant="primary">
          {labels.linkApply}
        </Button>
      </div>
    </form>
  );
}

// A click must not take the focus, and with it the visible selection, out of the text.
const keepFocus = (event: MouseEvent) => event.preventDefault();

function EditorToolbar({ editor, disabled, labels }: { editor: Editor | null; disabled: boolean; labels: RichTextEditorLabels }) {
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current && {
        isLink: current.isActive('link'),
        canLink: current.can().setLink({ href: 'https://example.com' }),
        actions: Object.fromEntries(actions.flat().map(({ label, run, isActive }) => [label, { isActive: isActive?.(current), isPossible: run(current.can().chain()).run() }])),
      },
  });
  return (
    <TooltipProvider>
      <Popover open={isLinkOpen} onOpenChange={setIsLinkOpen}>
        <Toolbar aria-label={labels.toolbar} sx={styles.toolbar}>
          <ButtonGroupContext value={false}>
            {actions.map((group, index) => (
              <Fragment key={group[0]!.label}>
                {index > 0 && <ToolbarSeparator sx={styles.separator} />}
                {group.map(({ label, icon, run }) => {
                  const { isActive, isPossible = true } = state?.actions[label] ?? {};
                  return (
                    <Tooltip key={label} content={labels[label]}>
                      <ToolbarButton
                        size="sm"
                        shape="square"
                        aria-label={labels[label]}
                        aria-pressed={isActive}
                        disabled={disabled || !isPossible}
                        icon={icon}
                        onMouseDown={keepFocus}
                        onClick={(event) => {
                          if (!editor) return;
                          // `detail` is 0 for the keyboard, whose user stays in the toolbar.
                          run(event.detail > 0 ? editor.chain().focus() : editor.chain()).run();
                        }}
                        sx={isActive && styles.pressed}
                      />
                    </Tooltip>
                  );
                })}
                {index === 2 && (
                  <Tooltip content={labels.link}>
                    <PopoverTrigger
                      render={
                        <ToolbarButton
                          size="sm"
                          shape="square"
                          aria-label={labels.link}
                          aria-pressed={state?.isLink ?? false}
                          disabled={disabled || state?.canLink === false}
                          icon={<LinkIcon />}
                          onMouseDown={keepFocus}
                          sx={state?.isLink && styles.pressed}
                        />
                      }
                    />
                  </Tooltip>
                )}
              </Fragment>
            ))}
          </ButtonGroupContext>
        </Toolbar>
        {/* Outside the toolbar, which would take the arrow keys from the address input. */}
        <PopoverContent aria-label={labels.link} finalFocus={() => editor?.view.dom ?? true}>
          {editor && <LinkForm editor={editor} labels={labels} onDone={() => setIsLinkOpen(false)} />}
        </PopoverContent>
      </Popover>
    </TooltipProvider>
  );
}

export interface RichTextEditorProps extends FieldTextProps, StyleProps {
  /** HTML. An empty document is an empty string. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The HTML is submitted under this name. */
  name?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  /** Shows the text without the toolbar. */
  readOnly?: boolean;
  labels?: Partial<RichTextEditorLabels>;
  'aria-label'?: string;
}

type SurfaceProps = Omit<RichTextEditorProps, keyof FieldTextProps | 'onValueChange'> & {
  html: string;
  onHtmlChange: (html: string) => void;
  /** What the field adds to its control. The part for assistive technology moves to the editable element. */
  control: ComponentProps<'input'>;
  field: RefObject<HTMLInputElement | null>;
  isInvalid: boolean;
};

function Surface({ html, onHtmlChange, control, field, isInvalid, value, defaultValue = '', placeholder, disabled = false, readOnly = false, labels, 'aria-label': ariaLabel, sx, className, style }: SurfaceProps) {
  const { 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, 'aria-invalid': ariaInvalid, ...input } = control;
  const lastHtml = useRef(html);
  const isEditable = !disabled && !readOnly;

  const attributes = {
    role: 'textbox',
    'aria-multiline': 'true',
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabel === undefined ? labelledBy : undefined,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid ? 'true' : undefined,
    'aria-placeholder': placeholder,
    'aria-required': control.required ? 'true' : undefined,
    'aria-disabled': disabled ? 'true' : undefined,
    'aria-readonly': readOnly ? 'true' : undefined,
    class: `quirk-rich-text ${stylex.props(styles.content).className}`,
  };
  const editor = useEditor({
    extensions,
    content: html,
    editable: isEditable,
    // The server cannot run the editor.
    immediatelyRender: false,
    editorProps: { attributes: Object.fromEntries(Object.entries(attributes).filter((entry): entry is [string, string] => entry[1] !== undefined)) },
    onUpdate: ({ editor: current }) => {
      lastHtml.current = current.isEmpty ? '' : current.getHTML();
      onHtmlChange(lastHtml.current);
    },
  });

  useEffect(() => {
    editor?.setEditable(isEditable, false);
  }, [editor, isEditable]);
  useEffect(() => {
    // Skips the editor's own changes, which would move the cursor.
    if (!editor || value === undefined || value === lastHtml.current) return;
    lastHtml.current = value;
    editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);
  useFormReset(field, () => value === undefined && editor?.commands.setContent(defaultValue));

  // An empty list or heading has its own look, which a placeholder would cover.
  const isBlank = useEditorState({ editor, selector: ({ editor: current }) => current?.isEmpty && current.state.doc.childCount === 1 && current.state.doc.firstChild?.type.name === 'paragraph' }) ?? html === '';

  return (
    <div data-disabled={disabled ? '' : undefined} data-invalid={isInvalid ? '' : undefined} {...styleProps([controlStyles.surface, styles.root, sx], className, style)}>
      {!readOnly && <EditorToolbar editor={editor} disabled={disabled} labels={{ ...defaultLabels, ...labels }} />}
      <div {...stylex.props(styles.body)}>
        {editor ? <EditorContent editor={editor} {...stylex.props(styles.mount)} /> : <div {...stylex.props(styles.content)} />}
        {placeholder !== undefined && isBlank && (
          <div aria-hidden="true" className={`quirk-rich-text ${stylex.props(styles.content, styles.placeholder).className}`}>
            {placeholder}
          </div>
        )}
      </div>
      {/* Carries the value for forms and validation. The label and a failed validation focus it, and it passes that on. */}
      <input
        {...input}
        tabIndex={-1}
        aria-hidden="true"
        onFocus={() => editor?.commands.focus()}
        {...stylex.props(textStyles.srOnly)}
      />
    </div>
  );
}

/** Formatted text as HTML. Needs the optional `@tiptap/react`, `@tiptap/pm` and `@tiptap/starter-kit` packages. */
export function RichTextEditor(allProps: RichTextEditorProps) {
  const { onValueChange, name, required, label, description, error, ...props } = allProps;
  const [internal, setInternal] = useState(props.defaultValue ?? '');
  const field = useRef<HTMLInputElement>(null);
  const html = props.value ?? internal;
  return (
    <FieldWrapper canFail={'error' in allProps} label={label} description={description} error={error}>
      <BaseField.Control
        ref={field}
        name={name}
        required={required}
        disabled={props.disabled}
        value={html}
        render={(control) => (
          <Surface
            {...props}
            control={control}
            field={field}
            isInvalid={Boolean(error) || control['aria-invalid'] === true}
            html={html}
            onHtmlChange={(next) => {
              setInternal(next);
              onValueChange?.(next);
            }}
          />
        )}
      />
    </FieldWrapper>
  );
}
