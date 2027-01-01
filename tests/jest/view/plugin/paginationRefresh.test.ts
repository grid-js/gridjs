import { act } from 'preact/test-utils';
import Grid from '../../../../src/grid';
import { flushPromises } from '../../testUtil';

describe('Pagination on forceRender', () => {
  const pagination = Object.freeze({ limit: 2, resetPageOnUpdate: false });
  const rows = (start = 1, n = 8) =>
    Array.from({ length: n }, (_, i) => [start + i]);
  let grid: Grid;
  let container: HTMLElement;

  beforeEach(() => {
    container = document.createElement('div');
    grid = new Grid({
      columns: ['ID'],
      data: rows(),
      pagination,
      autoWidth: false,
      processingThrottleMs: 0,
    });
  });

  afterEach(() => {
    grid.destroy();
  });

  const update = async (action: () => void) => {
    await act(action);
    await act(async () => {
      await flushPromises();
    });
  };

  const render = () =>
    update(() => {
      if (grid.config.container) grid.forceRender();
      else grid.render(container);
    });

  const select = (page: number) => {
    const buttons = container.querySelectorAll<HTMLButtonElement>(
      '.gridjs-pages button',
    );
    return update(() => {
      Array.from(buttons)
        .find((b) => b.textContent === String(page))
        .click();
    });
  };

  const visible = () => ({
    page: Number(container.querySelector('.gridjs-currentPage')?.textContent),
    ids: Array.from(container.querySelectorAll('tbody td'), (td) =>
      Number(td.textContent),
    ),
  });

  const pendingRows = () => {
    let finish: (data: number[][]) => void;
    const result = new Promise<number[][]>((resolve) => {
      finish = resolve;
    });
    return { result, finish };
  };

  it('keeps the selected page when data or columns change', async () => {
    await render();
    expect(visible()).toEqual({ page: 1, ids: [1, 2] });
    await select(3);
    expect(visible()).toEqual({ page: 3, ids: [5, 6] });

    grid.updateConfig({ data: rows(11) });
    await render();
    expect(visible()).toEqual({ page: 3, ids: [15, 16] });
    grid.updateConfig({ columns: ['New ID'], pagination: { ...pagination } });
    await render();
    expect(visible()).toEqual({ page: 3, ids: [15, 16] });
    await render();
    expect(visible()).toEqual({ page: 3, ids: [15, 16] });
    expect(pagination).not.toHaveProperty('page');
  });

  it('honors an explicit page including zero', async () => {
    await render();
    await select(3);
    grid.updateConfig({ pagination: { ...pagination, page: 1 } });
    await render();
    expect(visible()).toEqual({ page: 2, ids: [3, 4] });
    grid.updateConfig({ pagination: { ...pagination, page: 0 } });
    await render();
    expect(visible()).toEqual({ page: 1, ids: [1, 2] });
  });

  it('still resets by default', async () => {
    grid.updateConfig({ pagination: { limit: 2 } });
    await render();
    await select(3);
    await render();
    expect(visible()).toEqual({ page: 1, ids: [1, 2] });
  });

  it('uses the last available page after the result shrinks', async () => {
    await render();
    await select(3);
    const data = jest.fn(() => rows(11, 3));
    grid.updateConfig({ data: () => data() });
    await render();
    expect(data).toHaveBeenCalledTimes(1);
    expect(visible()).toEqual({ page: 2, ids: [13] });
    grid.updateConfig({ data: [] });
    await render();
    expect(container.querySelector('.gridjs-currentPage')).toBeNull();
    grid.updateConfig({ data: rows() });
    await render();
    expect(visible()).toEqual({ page: 1, ids: [1, 2] });
  });

  it.each([true, false])(
    'ignores late data (replace pipeline: %s)',
    async (replace) => {
      const { result, finish } = pendingRows();
      const data = jest
        .fn()
        .mockReturnValueOnce(result)
        .mockResolvedValue(rows(11));
      grid.updateConfig({ data: () => data() });
      await render();
      expect(data).toHaveBeenCalledTimes(1);
      if (replace) grid.updateConfig({ data: rows(11) });
      await render();
      expect(visible()).toEqual({ page: 1, ids: [11, 12] });
      await update(() => finish(rows()));
      expect(visible()).toEqual({ page: 1, ids: [11, 12] });
      await select(2);
      expect(visible()).toEqual({ page: 2, ids: [13, 14] });
    },
  );

  it('does not infer the page count from one server response', async () => {
    const data = jest.fn(async () => ({ data: rows(5, 2), total: undefined }));
    grid.updateConfig({
      server: { url: '/data', data },
      pagination: {
        ...pagination,
        page: 2,
        server: { url: (url, page) => `${url}?page=${page}` },
      },
    });
    await render();
    expect(data).toHaveBeenCalledTimes(1);
    expect(data).toHaveBeenCalledWith(
      expect.objectContaining({ url: '/data?page=2' }),
    );
  });

  it('requests the retained server page and corrects an empty page once', async () => {
    let source = rows();
    const requests: number[] = [];
    grid.updateConfig({
      server: {
        url: '/rows',
        data: async ({ url }) => {
          const page = Number(url.split('/').pop());
          requests.push(page);
          return {
            data: source.slice(2 * page, 2 * page + 2),
            total: source.length,
          };
        },
      },
      pagination: {
        ...pagination,
        server: { url: (url, page) => `${url}/${page}` },
      },
    });
    await render();
    await select(3);
    await render();
    expect(visible()).toEqual({ page: 3, ids: [5, 6] });
    expect(requests).toEqual([0, 2, 2]);

    source = rows(11, 3);
    await render();
    expect(visible()).toEqual({ page: 2, ids: [13] });
    expect(requests).toEqual([0, 2, 2, 2, 1]);
  });

  it('does not write an old result back to a new configuration', async () => {
    const { result, finish } = pendingRows();
    grid.updateConfig({
      data: () => result,
      pagination: { ...pagination, page: 2 },
    });
    await render();
    grid.updateConfig({ data: rows(), pagination: { ...pagination, page: 0 } });
    await update(() => finish(rows(11, 3)));
    await render();
    expect(visible()).toEqual({ page: 1, ids: [1, 2] });
  });
});
