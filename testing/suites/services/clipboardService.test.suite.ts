const FILE_PATH =
    'testing/suites/services/clipboardService.test.suite.ts';
import { runLogicTest } from '../../helpers.ts';
import {
    formatShopViewAsMarkdown,
    formatShopViewItemsOnly,
} from '../../../common/services/clipboardService.ts';
import type { Category, ShoppingListItem } from '../../../types.ts';
import {
    assertEquals,
} from '../../../common/testing/services/tests/helpers.ts';
import {
    REMOVE_FROM_VIEW_CATEGORY_NAME,
} from '../../../00configs/app.ts';

const createFixture = () => {
    const items: ShoppingListItem[] = [
        { id: '1', name: 'Milk', amount: '2', isUrgent: true },
        { id: '2', name: 'Bread', isUrgentOnce: true },
        { id: '3', name: 'Eggs', amount: '0', isUrgent: true },
        { id: '4', name: 'Butter', amount: '0', isUrgentOnce: true },
        { id: '5', name: 'Apples', amount: '3' },
        { id: '6', name: 'Coffee', amount: '0' },
        {
            id: '7',
            name: 'Secret',
            amount: '1',
            isUrgent: true,
            hideUntilReset: true,
        },
        {
            id: '8',
            name: 'Divider',
            nameExport: '---',
            amount: '1',
            isUrgent: true,
        },
        { id: '9', name: 'Removed', amount: '1', isUrgent: true },
        {
            id: '10',
            name: 'Flour',
            nameShop: 'Shop Flour',
            nameExport: 'Export Flour',
            amount: '1kg',
        },
    ];
    const itemMap = new Map(items.map(i => [i.id, i]));
    const categories: Category[] = [
        { id: 'c1', name: 'Dairy', itemIds: ['1', '3', '7'] },
        { id: 'c2', name: 'Bakery', itemIds: ['2', '4', '8'] },
        { id: 'c3', name: 'Pantry', itemIds: ['5', '6', '10'] },
        {
            id: 'c4',
            name: REMOVE_FROM_VIEW_CATEGORY_NAME,
            itemIds: ['9'],
        },
    ];
    return { itemMap, categories };
};

const testUrgentUncheckedOnly = () => {
    const { categories, itemMap } = createFixture();
    const opts = { hideCompleted: true, onlyUrgent: true };
    const md = formatShopViewAsMarkdown(categories, itemMap, opts);
    const flat = formatShopViewItemsOnly(categories, itemMap, opts);

    assertEquals(
        md,
        '## Dairy\n- [ ] 2 x Milk\n\n## Bakery\n- [ ] 1 x Bread'
    );
    assertEquals(flat, '2 x Milk\n1 x Bread');
};

const testUrgentWithShowChecked = () => {
    const { categories, itemMap } = createFixture();
    const opts = { hideCompleted: false, onlyUrgent: true };
    const md = formatShopViewAsMarkdown(categories, itemMap, opts);
    const flat = formatShopViewItemsOnly(categories, itemMap, opts);

    assertEquals(
        md,
        '## Dairy\n- [ ] 2 x Milk\n- [x] 0 x Eggs\n\n' +
        '## Bakery\n- [ ] 1 x Bread\n- [x] 0 x Butter'
    );
    assertEquals(
        flat,
        '2 x Milk\n0 x Eggs\n1 x Bread\n0 x Butter'
    );
};

const testAllItemsUncheckedOnly = () => {
    const { categories, itemMap } = createFixture();
    const opts = { hideCompleted: true, onlyUrgent: false };
    const md = formatShopViewAsMarkdown(categories, itemMap, opts);
    const flat = formatShopViewItemsOnly(categories, itemMap, opts);

    assertEquals(
        md,
        '## Dairy\n- [ ] 2 x Milk\n\n## Bakery\n- [ ] 1 x Bread\n\n' +
        '## Pantry\n- [ ] 3 x Apples\n- [ ] 1kg x Export Flour'
    );
    assertEquals(
        flat,
        '2 x Milk\n1 x Bread\n3 x Apples\n1kg x Export Flour'
    );
};

const testAllItemsWithShowChecked = () => {
    const { categories, itemMap } = createFixture();
    const opts = { hideCompleted: false, onlyUrgent: false };
    const md = formatShopViewAsMarkdown(categories, itemMap, opts);
    const flat = formatShopViewItemsOnly(categories, itemMap, opts);

    assertEquals(
        md,
        '## Dairy\n- [ ] 2 x Milk\n- [x] 0 x Eggs\n\n' +
        '## Bakery\n- [ ] 1 x Bread\n- [x] 0 x Butter\n\n' +
        '## Pantry\n- [ ] 3 x Apples\n- [x] 0 x Coffee\n' +
        '- [ ] 1kg x Export Flour'
    );
    assertEquals(
        flat,
        '2 x Milk\n0 x Eggs\n1 x Bread\n0 x Butter\n' +
        '3 x Apples\n0 x Coffee\n1kg x Export Flour'
    );
};

const testEmptyWhenNoUrgentMatches = () => {
    const items: ShoppingListItem[] = [
        { id: '1', name: 'Normal', amount: '1' },
        { id: '2', name: 'Done', amount: '0', isUrgent: true },
        { id: '3', name: 'DoneOnce', amount: '0', isUrgentOnce: true },
    ];
    const itemMap = new Map(items.map(i => [i.id, i]));
    const cats: Category[] = [
        { id: 'c1', name: 'General', itemIds: ['1', '2', '3'] },
    ];
    const opts = { hideCompleted: true, onlyUrgent: true };

    assertEquals(formatShopViewAsMarkdown(cats, itemMap, opts), '');
    assertEquals(formatShopViewItemsOnly(cats, itemMap, opts), '');
};

export function clipboardServiceTestSuite() {
    const SUITE_NAME = clipboardServiceTestSuite.name;
    return [
        runLogicTest(
            'Clipboard Service: copies only unchecked urgent items by default',
            testUrgentUncheckedOnly,
            SUITE_NAME,
            FILE_PATH
        ),
        runLogicTest(
            'Clipboard Service: includes checked urgent items when showCheckedItems is on',
            testUrgentWithShowChecked,
            SUITE_NAME,
            FILE_PATH
        ),
        runLogicTest(
            'Clipboard Service: copies all unchecked items when urgent is off',
            testAllItemsUncheckedOnly,
            SUITE_NAME,
            FILE_PATH
        ),
        runLogicTest(
            'Clipboard Service: includes all checked items when showCheckedItems is on',
            testAllItemsWithShowChecked,
            SUITE_NAME,
            FILE_PATH
        ),
        runLogicTest(
            'Clipboard Service: returns empty string when no urgent items match',
            testEmptyWhenNoUrgentMatches,
            SUITE_NAME,
            FILE_PATH
        ),
    ];
}
