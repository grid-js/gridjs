import Header from '../../src/header';
import { TColumn } from '../../src/types';

describe('Header class', () => {
  it('should accept boolean and comparator column sort settings', () => {
    const compare = (a: number, b: number) => b - a;
    const columns: TColumn[] = [
      { name: 'Enabled', sort: true },
      { name: 'Disabled', sort: false },
      { name: 'Custom', sort: { compare } },
    ];
    const header = Header.createFromConfig({ columns, sort: true });

    expect(header.columns[0].sort).toBe(true);
    expect(header.columns[1].sort).toBeUndefined();
    expect(header.columns[2].sort).toEqual({ compare });
  });

  it('should return a tabular header cell (single row)', () => {
    const header = Header.createFromConfig({
      columns: [
        {
          name: 'h1',
        },
        'h2',
        {
          name: 'h3',
        },
      ],
    });

    const tabularColumns = Header.tabularFormat(header.columns);
    expect(tabularColumns).toHaveLength(1);

    expect(tabularColumns[0][0].name).toBe('h1');
    expect(tabularColumns[0][1].name).toBe('h2');
    expect(tabularColumns[0][2].name).toBe('h3');
  });

  it('should return a tabular header cell (two levels)', () => {
    const header = Header.createFromConfig({
      columns: [
        {
          name: 'h1',
        },
        'h2',
        {
          name: 'h3',
          columns: [
            {
              name: 'h3-h1',
            },
            {
              name: 'h3-h2',
            },
          ],
        },
      ],
    });

    const tabularColumns = Header.tabularFormat(header.columns);
    expect(tabularColumns).toHaveLength(2);

    expect(tabularColumns[0][0].name).toBe('h1');
    expect(tabularColumns[0][1].name).toBe('h2');
    expect(tabularColumns[0][2].name).toBe('h3');

    expect(tabularColumns[1][0].name).toBe('h3-h1');
    expect(tabularColumns[1][1].name).toBe('h3-h2');
  });

  it('should return a tabular header cell (complex definition)', () => {
    const header = Header.createFromConfig({
      columns: [
        {
          name: 'h1',
          columns: [
            {
              name: 'h1-h1',
              columns: [
                {
                  name: 'h1-h1-h1',
                },
              ],
            },
            {
              name: 'h1-h2',
              columns: [
                {
                  name: 'h1-h2-h1',
                },
              ],
            },
          ],
        },
        'h2',
        {
          name: 'h3',
          columns: [
            {
              name: 'h3-h1',
              columns: [
                {
                  name: 'h3-h1-h1',
                },
                {
                  name: 'h3-h1-h2',
                  columns: [
                    {
                      name: 'h3-h1-h2-h1',
                    },
                  ],
                },
              ],
            },
            {
              name: 'h3-h2',
            },
          ],
        },
      ],
    });

    const tabularColumns = Header.tabularFormat(header.columns);
    expect(tabularColumns).toHaveLength(4);

    expect(tabularColumns[0][0].name).toBe('h1');
    expect(tabularColumns[0][1].name).toBe('h2');
    expect(tabularColumns[0][2].name).toBe('h3');

    expect(tabularColumns[1][0].name).toBe('h1-h1');
    expect(tabularColumns[1][1].name).toBe('h1-h2');
    expect(tabularColumns[1][2].name).toBe('h3-h1');
    expect(tabularColumns[1][3].name).toBe('h3-h2');

    expect(tabularColumns[2][0].name).toBe('h1-h1-h1');
    expect(tabularColumns[2][1].name).toBe('h1-h2-h1');
    expect(tabularColumns[2][2].name).toBe('h3-h1-h1');
    expect(tabularColumns[2][3].name).toBe('h3-h1-h2');

    expect(tabularColumns[3][0].name).toBe('h3-h1-h2-h1');
  });

  it('should return a tabular header cell (three levels)', () => {
    const header = Header.createFromConfig({
      columns: [
        {
          name: 'h1',
        },
        'h2',
        {
          name: 'h3',
          columns: [
            {
              name: 'h3-h1',
            },
            {
              name: 'h3-h2',
              columns: [
                {
                  name: 'h3-h2-h1',
                },
                {
                  name: 'h3-h2-h2',
                },
              ],
            },
          ],
        },
      ],
    });

    const tabularColumns = Header.tabularFormat(header.columns);
    expect(tabularColumns).toHaveLength(3);

    expect(tabularColumns[0][0].name).toBe('h1');
    expect(tabularColumns[0][1].name).toBe('h2');
    expect(tabularColumns[0][2].name).toBe('h3');

    expect(tabularColumns[1][0].name).toBe('h3-h1');
    expect(tabularColumns[1][1].name).toBe('h3-h2');

    expect(tabularColumns[2][0].name).toBe('h3-h2-h1');
    expect(tabularColumns[2][1].name).toBe('h3-h2-h2');
  });

  it('should set the hidden columns', () => {
    const header = Header.createFromConfig({
      columns: [
        {
          name: 'h1',
          hidden: true,
        },
        'h2',
        {
          name: 'h3',
        },
      ],
    });

    expect(header.visibleColumns.length).toBe(2);
    expect(header.columns.length).toBe(3);
  });
});
