const FILE_PATH =
    'testing/suites/hooks/useShoppingListActions.test.suite.ts';
import { renderHook, act } from '@testing-library/react';
import sinon from 'sinon';
import {
    useShoppingListActions,
} from '../../../hooks/useShoppingListActions.ts';
import type { Category } from '../../../types.ts';
import { runComponentTest } from '../../helpers.ts';
import {
    assertEquals,
} from '../../../common/testing/services/tests/helpers.ts';

const categories: Category[] = [
    { id: 'c1', name: 'Dairy', itemIds: ['a', 'b', 'c'] },
];

const testMoveUpTriggersReorderAndShowCompleted = () => {
    const onReorder = sinon.spy();
    const onShowCompleted = sinon.spy();
    const { result } = renderHook(() =>
        useShoppingListActions(
            categories,
            onReorder,
            onShowCompleted
        )
    );

    act(() => {
        result.current.handleMoveItemUp('b');
    });

    assertEquals(onShowCompleted.calledOnce, true);
    assertEquals(
        onReorder.calledOnceWith(
            { categoryId: 'c1', index: 1 },
            { categoryId: 'c1', index: 0 }
        ),
        true
    );
};

const testMoveDownTriggersReorderAndShowCompleted = () => {
    const onReorder = sinon.spy();
    const onShowCompleted = sinon.spy();
    const { result } = renderHook(() =>
        useShoppingListActions(
            categories,
            onReorder,
            onShowCompleted
        )
    );

    act(() => {
        result.current.handleMoveItemDown('b');
    });

    assertEquals(onShowCompleted.calledOnce, true);
    assertEquals(
        onReorder.calledOnceWith(
            { categoryId: 'c1', index: 1 },
            { categoryId: 'c1', index: 2 }
        ),
        true
    );
};

const testBoundaryDoesNotReorder = () => {
    const onReorder = sinon.spy();
    const onShowCompleted = sinon.spy();
    const { result } = renderHook(() =>
        useShoppingListActions(
            categories,
            onReorder,
            onShowCompleted
        )
    );

    act(() => {
        result.current.handleMoveItemUp('a');
        result.current.handleMoveItemDown('c');
    });

    assertEquals(onReorder.called, false);
    assertEquals(onShowCompleted.calledTwice, true);
};

export function useShoppingListActionsTestSuite() {
    const SUITE_NAME = useShoppingListActionsTestSuite.name;
    return [
        runComponentTest(
            'useShoppingListActions: move up reorders and calls onShowCompleted',
            testMoveUpTriggersReorderAndShowCompleted,
            SUITE_NAME,
            FILE_PATH
        ),
        runComponentTest(
            'useShoppingListActions: move down reorders and calls onShowCompleted',
            testMoveDownTriggersReorderAndShowCompleted,
            SUITE_NAME,
            FILE_PATH
        ),
        runComponentTest(
            'useShoppingListActions: boundary moves do not reorder',
            testBoundaryDoesNotReorder,
            SUITE_NAME,
            FILE_PATH
        ),
    ];
}
