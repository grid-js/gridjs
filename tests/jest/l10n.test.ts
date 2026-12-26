import trTR from '../../l10n/tr_TR';
import { Translator } from '../../src/i18n/language';

describe('tr_TR', () => {
  it('builds a readable pagination summary', () => {
    const t = new Translator(trTR);
    const summary = [
      t.translate('pagination.showing'),
      '1',
      t.translate('pagination.to'),
      '10',
      t.translate('pagination.of'),
      '100',
      t.translate('pagination.results'),
    ].join(' ');

    expect(summary).toBe('Gösterilen: 1 - 10 / 100 kayıt');
  });
});
