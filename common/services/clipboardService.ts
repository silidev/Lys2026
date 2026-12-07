const FILE_PATH = 'common/services/clipboardService.ts';

import type {
    Category,
    ShoppingListItem,
} from '../../types.ts';
import {
    getVisibleCategories,
} from './categoryService.ts';
import {
    getClipboardDisplayName,
} from './itemService.ts';

export interface ClipboardExportOptions {
    hideCompleted: boolean;
    onlyUrgent: boolean;
}

interface FilteredClipboardSection {
    name: string;
    items: ShoppingListItem[];
}

const isSeparatorItem = (item: ShoppingListItem): boolean =>
    Boolean(
        item.nameExport &&
        item.nameExport.trim().match(/^-+$/)
    );

const isUrgentItem = (item: ShoppingListItem): boolean =>
    Boolean(item.isUrgent || item.isUrgentOnce);

const getFilteredClipboardSections = (
    shopCategories: Category[],
    itemMap: Map<string, ShoppingListItem>,
    options: ClipboardExportOptions
): FilteredClipboardSection[] => {
    const visibleCategories = getVisibleCategories(
        shopCategories,
        itemMap,
        options.hideCompleted
    );

    return visibleCategories
        .map(category => {
            const items = category.itemIds
                .map(itemId => itemMap.get(itemId))
                .filter(
                    (item): item is ShoppingListItem =>
                        Boolean(item)
                )
                .filter(item => !isSeparatorItem(item))
                .filter(
                    item =>
                        !options.hideCompleted ||
                        item.amount !== '0'
                )
                .filter(
                    item =>
                        !options.onlyUrgent ||
                        isUrgentItem(item)
                );

            return {
                name: category.name,
                items,
            };
        })
        .filter(section => section.items.length > 0);
};

export const formatShopViewAsMarkdown = (
    shopCategories: Category[],
    itemMap: Map<string, ShoppingListItem>,
    options: ClipboardExportOptions
): string => {
    const sections = getFilteredClipboardSections(
        shopCategories,
        itemMap,
        options
    );

    if (sections.length === 0) {
        return '';
    }

    const markdownString = sections
        .map(section => {
            const categoryTitle = `## ${section.name}`;
            const itemList = section.items
                .map(item => {
                    const checkbox =
                        item.amount === '0'
                            ? '[x]'
                            : '[ ]';
                    const displayName =
                        getClipboardDisplayName(item);
                    return `- ${checkbox} ${displayName}`;
                })
                .join('\n');

            return `${categoryTitle}\n${itemList}`;
        })
        .join('\n\n');

    return markdownString.trim() ? markdownString : '';
};

export const formatShopViewItemsOnly = (
    shopCategories: Category[],
    itemMap: Map<string, ShoppingListItem>,
    options: ClipboardExportOptions
): string => {
    const sections = getFilteredClipboardSections(
        shopCategories,
        itemMap,
        options
    );

    const lines = sections.flatMap(section =>
        section.items.map(item =>
            getClipboardDisplayName(item)
        )
    );

    return lines.join('\n');
};
