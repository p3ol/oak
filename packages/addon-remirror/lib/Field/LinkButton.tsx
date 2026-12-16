import type { LinkAttributes } from 'remirror/extensions';
import { useCallback, useRef, useState } from 'react';
import {
  type TextFieldValue,
  Field,
  Popover,
  Switch,
  TextField,
} from '@junipero/react';
import { useAttrs, useChainedCommands, useCommands } from '@remirror/react';

import type { Extensions } from '../types';
import { useRemirrorField } from './context';
import MenuButton, { type MenuButtonProps } from './MenuButton';

const LinkButton = (props: MenuButtonProps) => {
  const { t, container } = useRemirrorField();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const { updateLink } = useCommands();
  const chain = useChainedCommands();
  const { link } = useAttrs<Extensions>();
  const [opened, setOpened] = useState(false);
  const [href, setHref] = useState(() => link?.()?.href as string || '');
  const [target, setTarget] = useState<
    LinkAttributes['target']
  >(link()?.target as LinkAttributes['target']);

  const onUrlChange = useCallback((value: TextFieldValue) => {
    const url = String(value ?? '');
    setHref(url);

    if (!url) {
      chain.removeLink().run();
    } else {
      chain.updateLink({ href: url, target }).run();
    }
  }, [chain, target]);

  const onTargetChange = useCallback((checked: boolean) => {
    const t = checked ? '_blank' : null;
    setTarget(t);

    if (!href) {
      chain.removeLink().run();
    } else {
      chain.updateLink({ href, target: t }).run();
    }
  }, [chain, href]);

  return (
    <Popover.Root open={opened} onOpenChange={setOpened}>
      <Popover.Anchor asChild>
        <span
          ref={anchorRef}
          className="menu-button-wrapper link-field inline-flex items-center"
        >
          <MenuButton
            enabled={() => !!updateLink}
            isActive={() => !!link()}
            onClick={() => setOpened(o => !o)}
            className="link-button"
            tooltipText={t('addons.remirror.fields.editor.link', 'Link')}
            { ...props }
          />
        </span>
      </Popover.Anchor>
      <Popover.Content
        container={container}
        className="link-input w-70 p-3"
        onInteractOutside={e => {
          if (anchorRef.current?.contains(e.target as Node)) {
            e.preventDefault();
          }
        }}
      >
        <div className="link-form flex flex-col gap-4">
          <Field.Root>
            <Field.Label>
              { t('addons.remirror.fields.editor.link', 'Link') }
            </Field.Label>
            <TextField.Root
              value={href}
              onValueChange={onUrlChange}
              className="link-url"
            />
          </Field.Root>
          <Switch
            checked={target === '_blank'}
            onCheckedChange={onTargetChange}
          >
            { t('addons.remirror.fields.editor.blank', 'Open in a new tab') }
          </Switch>
        </div>
      </Popover.Content>
    </Popover.Root>
  );
};

LinkButton.displayName = 'LinkButton';

export default LinkButton;
