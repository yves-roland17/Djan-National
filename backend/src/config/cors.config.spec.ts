import { getCorsOptions } from './cors.config.js';

describe('getCorsOptions', () => {
  it('allows all origins outside production', () => {
    expect(getCorsOptions('development').origin).toBe(true);
  });

  it('restricts production to configured origins', () => {
    expect(
      getCorsOptions(
        'production',
        'https://shop.example.com, https://admin.example.com',
      ).origin,
    ).toEqual(['https://shop.example.com', 'https://admin.example.com']);
  });
});
