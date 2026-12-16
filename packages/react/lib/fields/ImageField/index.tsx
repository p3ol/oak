import {
  type ComponentPropsWithRef,
  type MouseEvent,
  type ChangeEvent,
  useEffect,
  useReducer,
  useCallback,
} from 'react';
import type {
  ComponentSettingsField,
  ComponentSettingsFieldObject,
  ElementObject,
  FieldContent,
} from '@oakjs/core';
import {
  type TextFieldValue,
  classNames,
  mockState,
  InputGroup,
  TextField,
  Tooltip,
  set,
  Spinner,
} from '@junipero/react';
import { Upload } from 'lucide-react';

import { useBuilder } from '../../hooks';
import Text from '../../Text';

export declare interface ImageFieldValue {
  name: string;
  url: string | ArrayBuffer;
}

export declare interface ImageFieldState {
  value: ImageFieldValue;
  loading: boolean;
}

export interface ImageFieldProps extends Omit<
  ComponentPropsWithRef<'div'>, 'onChange'
> {
  value?: ImageFieldValue;
  element?: ElementObject;
  setting?: ComponentSettingsFieldObject | ComponentSettingsField;
  disabled?: boolean;
  accept?: string[];
  onOpenDialog?: () => void;
  onChange?: (field: FieldContent<ImageFieldValue>) => void;
}

const ImageField = ({
  className,
  value,
  element,
  setting,
  disabled,
  accept = ['image/jpeg', 'image/jpg', 'image/gif', 'image/png',
    'image/svg+xml'],
  onOpenDialog,
  onChange,
}: ImageFieldProps) => {
  const { onImageUpload, floatingsRef } = useBuilder();
  const [state, dispatch] = useReducer(mockState<ImageFieldState>, {
    value: {
      ...value,
      url: value?.url || '',
    },
    loading: false,
  });

  useEffect(() => {
    if (value) {
      dispatch({ value });
    }
  }, [value]);

  const onOpenFileDialog = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (state.loading) {
      return;
    }

    if (onOpenDialog) {
      return onOpenDialog();
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept.join(',');

    input.addEventListener('change', onFile.bind(null), false);
    input.click();
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    if (state.loading) {
      return;
    }

    dispatch({ loading: true });

    if (onImageUpload) {
      const result = await onImageUpload(e, { element, setting });

      if (result) {
        onUrlReady(result);
      } else {
        dispatch({ loading: false });
      }
    } else {
      const file = (e.target as HTMLInputElement).files[0];

      if (file) {
        const fr = new FileReader();
        fr.readAsDataURL(file);

        fr.onload = () => {
          onUrlReady({ name: file.name, url: fr.result });
        };
      } else {
        dispatch({ loading: false });
      }
    }
  };

  const onUrlReady = ({
    url,
    name,
    ...rest
  }: { url?: string | ArrayBuffer, name?: string } = {}) => {
    const val: ImageFieldValue = { url, name, ...rest };
    dispatch({ value: val });
    onChange?.({ value: val });
    dispatch({ loading: false });
  };

  const onManualChange = useCallback((url: TextFieldValue) => {
    set(state.value, 'url', url);
    onChange?.({ value: state.value });
  }, [onChange, state.value]);

  return (
    <div
      className={classNames(
        'image-field flex flex-none items-center gap-4',
        {
          'loading': state.loading,
        },
        className
      )}
    >
      <InputGroup.Root>
        <TextField.Root
          value={state.value?.url?.toString() || ''}
          placeholder="https://example.com/image.png"
          onValueChange={onManualChange}
          disabled={disabled || state.loading}
        />
        <Tooltip.Simple
          text={(
            <Text name="core.tooltips.uploadImage">
              Upload image
            </Text>
          )}
          container={floatingsRef.current}
          disabled={disabled || state.loading}
        >
          <InputGroup.Addon asChild>
            <button
              type="button"
              disabled={disabled || state.loading}
              onClick={onOpenFileDialog}
              className={classNames(
                'flex-none! cursor-pointer hover:text-foreground',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
            >
              { state.loading ? (
                <Spinner className="text-primary" />
              ) : (
                <Upload className="size-4" />
              ) }
            </button>
          </InputGroup.Addon>
        </Tooltip.Simple>
      </InputGroup.Root>
    </div>
  );
};

ImageField.displayName = 'ImageField';

export default ImageField;
