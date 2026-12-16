/* eslint-disable no-console */
import fs from 'node:fs/promises';
import path from 'node:path';

import postcss from 'postcss';
import autoprefixer from 'autoprefixer';
import tailwindcss from '@tailwindcss/postcss';

/**
 * Compiles tailwind (v4) stylesheets into minified css files, with source
 * maps.
 *
 * Usage:
 *   node --import=tsx ../../scripts/build-css.ts <input> <output>
 */

const main = async () => {
  const [input, output] = process.argv.slice(2).map(p => path.resolve(p));

  if (!input || !output) {
    console.error('Usage: build-css.ts <input> <output>');
    process.exit(1);
  }

  console.log('Compiling', path.basename(input), '->', path.basename(output));

  const { css, map } = await postcss([
    tailwindcss({ optimize: { minify: true } }),
    autoprefixer(),
  ]).process(await fs.readFile(input, 'utf-8'), {
    from: input,
    to: output,
    map: { inline: false },
  });

  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(
    output,
    css + `\n/*# sourceMappingURL=${path.basename(output)}.map */`
  );

  if (map) {
    await fs.writeFile(output + '.map', map.toString());
  }
};

main();
