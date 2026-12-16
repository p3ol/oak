<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://cdn.junipero.design/images/oak-logo-light.svg" />
  <img src="https://cdn.junipero.design/images/oak-logo.svg" height="50" />
</picture>

<br />
<br />

[![GitHub](https://img.shields.io/github/license/p3ol/oak.svg)](https://github.com/p3ol/oak)
[![npm](https://img.shields.io/npm/v/@oakjs/theme.svg)](https://www.npmjs.com/package/@oakjs/theme)
[![CI](https://github.com/p3ol/oak/actions/workflows/ci.yml/badge.svg)](https://github.com/p3ol/oak/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/p3ol/oak/branch/master/graph/badge.svg)](https://codecov.io/gh/p3ol/oak)

### @oakjs/theme
Theme base for Oak

</div>

# Installation

```sh
yarn add @oakjs/theme
```

# Usage

`@oakjs/theme` contains the precompiled stylesheets of oak, for apps that
don't use [Tailwind CSS](https://tailwindcss.com). Each one includes
[junipero](https://junipero.design)'s styles and the rich text addons.

```javascript
// @oakjs/ash
import '@oakjs/theme/dist/ash.min.css';

// @oakjs/react
import '@oakjs/theme/dist/oak.min.css';

// Pages rendered with @oakjs/react-renderer
import '@oakjs/theme/dist/renderer.min.css';
```

Apps that already use tailwind (v4) should import the packages' sources from
their own stylesheet instead, so that oak shares the app's utilities:

```css
@import "tailwindcss";
@import "@junipero/react/theme.css";
@import "@oakjs/react-renderer/theme.css";
@import "@oakjs/ash/theme.css";
```

The stylesheets don't reset your page: they ship a reset scoped to junipero's
components. Load junipero's fonts (Geist, Geist Mono & Space Grotesk) in your
app, e.g. from Google Fonts:

```html
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Space+Grotesk:wght@400;500&display=swap" rel="stylesheet">
```

# Contributing

[![](https://contrib.rocks/image?repo=p3ol/oak)](https://github.com/p3ol/oak/graphs/contributors)

Please check the [CONTRIBUTING.md](https://github.com/p3ol/oak/blob/master/CONTRIBUTING.md) doc for contribution guidelines.


# License

This software is licensed under [MIT](https://github.com/p3ol/oak/blob/master/LICENSE).
