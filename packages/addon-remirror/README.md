<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://cdn.junipero.design/images/oak-logo-light.svg" />
  <img src="https://cdn.junipero.design/images/oak-logo.svg" height="50" />
</picture>

<br />
<br />

[![GitHub](https://img.shields.io/github/license/p3ol/oak.svg)](https://github.com/p3ol/oak)
[![npm](https://img.shields.io/npm/v/@oakjs/addon-remirror.svg)](https://www.npmjs.com/package/@oakjs/addon-remirror)
[![CI](https://github.com/p3ol/oak/actions/workflows/ci.yml/badge.svg)](https://github.com/p3ol/oak/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/p3ol/oak/branch/master/graph/badge.svg)](https://codecov.io/gh/p3ol/oak)

### @oakjs/addon-remirror
An addon to use [Remirror](https://remirror.io/) as an oak field

</div>

# Installation

```sh
yarn add @oakjs/addon-remirror remirror @remirror/react @remirror/pm
```

## Styles

The precompiled stylesheets of `@oakjs/theme` (`dist/ash.min.css` for
`@oakjs/ash`, `dist/oak.min.css` for `@oakjs/react`) include the field's styles.

Apps using tailwind (v4) can instead add the field's source to their own
stylesheet, after junipero's theme & the builder's:

```css
@import "tailwindcss";
@import "@junipero/react/theme.css";
@import "@oakjs/react-renderer/theme.css";
@import "@oakjs/ash/theme.css";
@import "@oakjs/addon-remirror/theme.css";
```

# Usage

```jsx
import { Builder, baseAddon } from '@oakjs/react';
import { remirrorFieldAddon } from '@oakjs/addon-remirror';

import '@oakjs/theme/dist/oak.min.css';

const myAddon = () => ({
  overrides: [{
    type: 'component',
    targets: ['title', 'text', 'button'],
    fields: [{
      key: 'content',
      type: 'remirror',
    }],
  }],
});

export default () => {
  const [content, setContent] = useState([]);

  return (
    <Builder
      addons={[baseAddon(), remirrorFieldAddon(), myAddon()]}
      value={content}
      onChange={setContent}
    />
  );
};
```

## Usage with @oakjs/ash

The field works with both builders (`@oakjs/react` & `@oakjs/ash`): it only
relies on the options given to fields by the builder (`fieldOptions.t` for
translations, `fieldOptions.floatingsRef` to render its dropdowns). Inside
ash, it follows the builder's colors (light & dark).

```jsx
import { Builder, baseAddon } from '@oakjs/ash';
import { remirrorFieldAddon } from '@oakjs/addon-remirror';

import '@oakjs/theme/dist/ash.min.css';

// Addons must be stable: define them once
const addons = [baseAddon(), remirrorFieldAddon(), myAddon()];

export default () => (
  <div style={{ height: '100vh' }}>
    <Builder addons={addons} value={content} onChange={setContent} />
  </div>
);
```

Texts can be translated with the `addons.remirror.fields.editor.*` keys
(`bold`, `italic`, `underline`, `link`, `blank`, `color`, `decreaseSize`,
`increaseSize`, `alignLeft`, `alignCenter`, `alignRight`, `justify`).

# Documentation

The `remirrorFieldAddon()` addon adds a new field with the `remirror` type.

You can then either directly create component settings with the `remirror` field type:

```jsx
import { BuilderField, baseAddon } from '@oakjs/react';
import { remirrorFieldAddon } from '@oakjs/addon-remirror';

const myAddon = () => ({
  settings: [{
    id: 'my-setting',
    type: 'remirror',
    key: 'property.subProperty',
  }],
});

export default () => (
  <BuilderField
    addons={[baseAddon(), remirrorFieldAddon(), myAddon()]}
    value={content}
    onChange={setContent}
  />
);
```

Or override existing component settings:

```jsx
import { Builder, baseAddon } from '@oakjs/react';
import { remirrorFieldAddon } from '@oakjs/addon-remirror';

const myAddon = () => ({
  overrides: [{
    type: 'component',
    targets: ['title', 'text', 'button'],
    fields: [{
      key: 'content',
      type: 'remirror',
    }],
  }],
});

export default () => (
  <Builder
    addons={[baseAddon(), remirrorFieldAddon(), myAddon()]}
    value={content}
    onChange={setContent}
  />
);
```

# Contributing

[![](https://contrib.rocks/image?repo=p3ol/oak)](https://github.com/p3ol/oak/graphs/contributors)

Please check the [CONTRIBUTING.md](https://github.com/p3ol/oak/blob/master/CONTRIBUTING.md) doc for contribution guidelines.


# License

This software is licensed under [MIT](https://github.com/p3ol/oak/blob/master/LICENSE).
