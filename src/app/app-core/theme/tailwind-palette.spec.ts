import * as fs from 'node:fs';
import * as path from 'node:path';

/* eslint-disable @typescript-eslint/no-var-requires */
const resolveConfig = require('tailwindcss/resolveConfig');
const defaultColors = require('tailwindcss/colors');
const tailwindConfig = require('../../../../tailwind.config.js');
/* eslint-enable @typescript-eslint/no-var-requires */

type ColorScale = Record<string, string>;

const projectRoot = path.resolve(__dirname, '../../../..');
const appRoot = path.join(projectRoot, 'src/app');
const colors: Record<string, ColorScale | string> = resolveConfig(tailwindConfig).theme.colors;

const COLOR_UTILITY =
  /(?:^|[\s"'`:])(?:bg|text|border|from|via|to|ring|shadow|outline|divide|fill|stroke|accent|caret|decoration|placeholder)-([a-z]+)-(\d{2,3})(?:\/\d+)?(?=$|[\s"'`])/g;

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(fullPath);
    const isSource = /\.(html|ts)$/.test(entry.name) && !entry.name.endsWith('.spec.ts');
    return isSource ? [fullPath] : [];
  });
}

describe('Tailwind palette (design A tokens)', () => {
  it('should define the primary brand scale as design A blue', () => {
    expect(colors['primary']).toEqual(defaultColors.blue);
  });

  it('should define the secondary brand scale as design A purple', () => {
    expect(colors['secondary']).toEqual(defaultColors.purple);
  });

  it('should keep the neutral and status palettes that design A already uses', () => {
    for (const family of ['zinc', 'gray', 'green', 'amber', 'orange', 'teal', 'red', 'cyan', 'pink', 'yellow']) {
      expect(colors[family]).toEqual(defaultColors[family]);
    }
  });

  it('should only use color utilities whose family and shade are defined in the theme', () => {
    const undefinedClasses = sourceFiles(appRoot).flatMap((file) => {
      const content = fs.readFileSync(file, 'utf8');
      return Array.from(content.matchAll(COLOR_UTILITY))
        .filter(([, family, shade]) => {
          const scale = colors[family];
          return typeof scale !== 'object' || !(shade in scale);
        })
        .map(([match]) => `${path.relative(projectRoot, file)}: ${match.trim()}`);
    });

    expect(undefinedClasses).toEqual([]);
  });
});
