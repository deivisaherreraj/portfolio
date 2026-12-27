import en from '../../../assets/i18n/en.json';

type TranslationTree = { [key: string]: string | TranslationTree };

function collectEntries(tree: TranslationTree, prefix = ''): Array<[string, string]> {
  return Object.entries(tree).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? [[path, value] as [string, string]] : collectEntries(value, path);
  });
}

describe('English translations', () => {
  const entries = collectEntries(en as TranslationTree);

  it('should not use Spanish inverted punctuation', () => {
    const withSpanishPunctuation = entries.filter(([, value]) => /[¡¿]/.test(value)).map(([path]) => path);

    expect(withSpanishPunctuation).toEqual([]);
  });

  it('should read naturally when the greeting is followed by the name', () => {
    expect(en.Greeting).toBe("Hello 👋, I'm");
  });

  it('should use correct English wording in the about pillars', () => {
    expect(en.About.TechnicalLeadershipDescription).toBe(
      'Guiding development teams to deliver high-quality software on time.'
    );
  });
});
