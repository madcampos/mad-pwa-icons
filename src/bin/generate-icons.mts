#!/usr/bin/env node

/// <reference types="@types/node" />

import { showHelp } from '@mad-c/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { type ManifestStub, extractIconList, generateFavicon, generateIcons, generateIosIcon } from '../index.ts';

// #region Config
const config = {
	source: {
		type: 'string',
		short: 's',
		required: true,
		help: {
			message: 'The source SVG file to use for generating the icons',
			value: 'svg-path'
		}
	},
	manifest: {
		type: 'string',
		short: 'm',
		required: true,
		help: {
			message: 'The PWA manifest file',
			value: 'manifest-path'
		}
	},
	output: {
		type: 'string',
		short: 'o',
		required: true,
		help: {
			message: 'The folder to output the generated files',
			value: 'output-path'
		}
	},
	ios: {
		type: 'string',
		short: 'i',
		help: {
			message: 'If present, the path to the iOS icon',
			value: 'ios-icon-path'
		}
	},
	favicon: {
		type: 'string',
		short: 'f',
		help: {
			message: 'If present, the path for the favicon.ico file',
			value: 'favicon-path'
		}
	},
	help: {
		type: 'boolean',
		short: 'h',
		default: false,
		help: {
			message: 'Display this help message.'
		}
	}
} as const;
// #endregion

// #region Arg Validation
const { values: options } = parseArgs({ options: config });

if (options.help || (!options.manifest || !options.output || !options.source)) {
	showHelp('generate-icons', 'Generate PWA icons.', config);
}
// #endregion

const manifestPath = path.resolve(options.manifest ?? '');
const outputRoot = path.resolve(options.output ?? '');
const manifest: ManifestStub = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const icons = extractIconList(manifest, outputRoot);

await fs.mkdir(outputRoot, { recursive: true });
await generateIcons(options.source ?? '', icons, outputRoot);

if (options.ios) {
	const iconPath = path.resolve(outputRoot, options.ios);
	const filename = path.relative(outputRoot, iconPath);

	if (filename.startsWith('..') || path.isAbsolute(filename)) {
		throw new Error(`iOS icon path must be relative to the output root: ${options.ios}`);
	}

	await generateIosIcon(options.source ?? '', iconPath);
}

if (options.favicon) {
	const iconPath = path.resolve(outputRoot, options.favicon);

	await generateFavicon(options.source ?? '', iconPath);
}

process.exit(0);
