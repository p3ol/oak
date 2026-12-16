import { sanitizeHTML } from './utils';

describe('sanitizeHTML', () => {
  it('should remove scripts & disable links', () => {
    const res = sanitizeHTML(
      '<p>Hello <a href="https://x.test" target="_blank">x</a></p>' +
      '<script>alert(1)</script>'
    );

    expect(res).toContain('<p>Hello <a role="link">x</a></p>');
    expect(res).not.toContain('script');
  });

  it('should remove executable attributes & urls', () => {
    const res = sanitizeHTML(
      '<img src="x" onerror="alert(1)">' +
      '<img src="data:image/png;base64,AAAA">' +
      '<span onclick="alert(1)" class="a">a</span>' +
      '<form action=" java\nscript:alert(1)">' +
      '<button formaction="data:text/html,x">b</button></form>' +
      '<svg><animate onbegin="alert(1)"></animate></svg>' +
      '<math><mtext></mtext></math>'
    );

    expect(res).toContain('src="data:image/png;base64,AAAA"');
    expect(res).toContain('<span class="a">a</span>');
    expect(res).toContain('<form><button>b</button></form>');
    expect(res).not.toMatch(/onerror|onclick|onbegin|script:|text\/html|<svg|<math/);
  });
});
