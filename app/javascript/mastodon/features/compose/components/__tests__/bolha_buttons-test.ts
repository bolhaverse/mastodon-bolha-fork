import { DURATIONS } from '../bolha_buttons';

describe('self-destructing post durations', () => {
  it('are the seconds the server accepts', () => {
    expect(DURATIONS).toEqual([
      900, 1800, 3600, 7200, 14400, 21600, 43200, 86400,
    ]);
  });
});
