// oxlint-disable no-await-in-loop
/// <reference types="@types/node" />

import { Jimp } from 'jimp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer';
import { setIconType } from './browser.ts';
import { getSvgText } from './browser.ts';

export type IconType = 'any' | 'maskable' | 'monochrome' | 'maskable monochrome' | 'ios';

export interface Icon {
	filename: string;
	width: number;
	height: number;
	format: string;
	type: IconType;
}

export interface ManifestStub {
	icons: {
		src: string,
		sizes: string,
		type: Icon['format'],
		purpose: string
	}[];
}

/**
 * Extracts the icon list from a PWA manifest.
 */
export function extractIconList(manifest: ManifestStub, outputRoot: string) {
	return manifest.icons
		.map((icon) => {
			const size = icon.sizes === 'any' ? null : /^(\d+)x(\d+)$/u.exec(icon.sizes);

			if (icon.sizes !== 'any' && !size) { throw new Error(`Unsupported icon size: ${icon.sizes}`); }

			const relativePath = icon.src.replace(/^[/\\]+/u, '');
			const iconPath = path.resolve(outputRoot, relativePath);
			const relativeIconPath = path.relative(outputRoot, iconPath);

			if (relativeIconPath.startsWith('..') || path.isAbsolute(relativeIconPath)) {
				throw new Error(`Icon source must be relative to the output root: ${icon.src}`);
			}

			const iconMetadata: Icon = {
				filename: relativeIconPath,
				// oxlint-disable-next-line no-magic-numbers
				width: size ? Number(size[1]) : 1024,
				// oxlint-disable-next-line no-magic-numbers
				height: size ? Number(size[2]) : 1024,
				format: icon.type,
				type: 'any'
			};

			if (icon.purpose.includes('maskable')) {
				iconMetadata.type = 'maskable';
			}

			if (icon.purpose.includes('monochrome')) {
				iconMetadata.type = 'monochrome';
			}

			if (icon.purpose.includes('maskable') && icon.purpose.includes('monochrome')) {
				iconMetadata.type = 'maskable monochrome';
			}

			return iconMetadata;
		});
}

/**
 * Generates the icon files from a list of icon defintions.
 */
export async function generateIcons(svgSource: string, icons: Icon[], outputRoot: string) {
	const svgUrl = pathToFileURL(path.resolve(svgSource));
	const browser = await puppeteer.launch();

	try {
		const page = await browser.newPage();
		await page.goto(svgUrl.href);

		for (const { filename, width, height, format, type } of icons) {
			await page.evaluate(setIconType, type);

			const outputPath = path.join(outputRoot, filename);
			await fs.mkdir(path.dirname(outputPath), { recursive: true });

			if (format === 'image/svg+xml') {
				const svg = await page.evaluate(getSvgText, type);

				await fs.writeFile(outputPath, svg.replace(/\s+/gu, ' ').trim());

				continue;
			}

			await page.setViewport({ width, height });
			await page.screenshot({
				path: outputPath,
				type: 'png',
				omitBackground: true
			});
		}
	} finally {
		await browser.close();
	}
}

/**
 * Generate an iOS icon.
 */
export async function generateIosIcon(svgSource: string, iosIconPath: string) {
	const svgUrl = pathToFileURL(path.resolve(svgSource));
	const browser = await puppeteer.launch();

	try {
		const page = await browser.newPage();
		await page.goto(svgUrl.href);

		// oxlint-disable-next-line typescript/consistent-type-assertions typescript/no-unnecessary-type-assertion
		await page.evaluate(setIconType, 'ios' as IconType);

		await fs.mkdir(path.dirname(iosIconPath), { recursive: true });

		await page.setViewport({ width: 180, height: 180 });
		await page.screenshot({
			path: iosIconPath,
			type: 'png',
			omitBackground: true
		});
	} finally {
		await browser.close();
	}
}

/**
 * Generate a favicon ICO file.
 */
export async function generateFavicon(svgSource: string, faviconPath: string) {
	const svgUrl = pathToFileURL(path.resolve(svgSource));
	const browser = await puppeteer.launch();

	try {
		const page = await browser.newPage();
		await page.goto(svgUrl.href);

		// oxlint-disable-next-line typescript/consistent-type-assertions typescript/no-unnecessary-type-assertion
		await page.evaluate(setIconType, 'any' as IconType);

		await fs.mkdir(path.dirname(faviconPath), { recursive: true });

		await page.setViewport({ width: 32, height: 32 });
		const pngBuffer = await page.screenshot({
			type: 'png',
			omitBackground: true
		});
		const ico = await Jimp.fromBuffer(pngBuffer);
		const buffer = await ico.getBuffer('image/vnd.microsoft.icon', {
			// oxlint-disable-next-line no-magic-numbers
			sizes: [32]
		});

		await fs.writeFile(faviconPath, buffer);
	} finally {
		await browser.close();
	}
}
