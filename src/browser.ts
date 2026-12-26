/// <reference lib="dom" />

import type { IconType } from './index.ts';

/**
 * Set the icon type on the SVG element.
 * This is used to help configuring what icon to display.
 */
export function setIconType(iconType: IconType) {
	document.documentElement.setAttribute('data-icon-type', iconType);
}

/**
 * Resolve the SVG text for a given icon type.
 */
export function getSvgText(iconType: IconType) {
	// oxlint-disable-next-line typescript/consistent-type-assertions typescript/no-unsafe-type-assertion
	const documentSvg = document.documentElement.cloneNode(true) as SVGElement;
	const iconAttribute = `data-${iconType}`;

	// Remove elements that should not show on this icon
	for (const element of documentSvg.querySelectorAll('[data-any], [data-maskable], [data-monochrome], [data-ios]')) {
		if (!element.hasAttribute(iconAttribute)) {
			element.remove();
		}
	}

	// Remove elements that are not references anymore
	for (const id of ['icon-shape', 'icon-bg', 'icon']) {
		const isReferenced = [...documentSvg.querySelectorAll('use')].some((element) => {
			const href = element.getAttribute('href') ?? element.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
			return href === `#${id}`;
		});

		if (!isReferenced) {
			documentSvg.querySelector(`#${id}`)?.remove();
		}
	}

	// Remove icon guide
	documentSvg.querySelector('#guide')?.remove();

	// Remove style tag (the first one should be the hide/show styles)
	documentSvg.querySelector('style')?.remove();

	// Remove comments
	const commentWalker = document.createTreeWalker(documentSvg, NodeFilter.SHOW_COMMENT);
	const comments: Node[] = [];
	while (commentWalker.nextNode()) {
		comments.push(commentWalker.currentNode);
	}

	for (const comment of comments) {
		comment.parentNode?.removeChild(comment);
	}

	return documentSvg.outerHTML;
}
