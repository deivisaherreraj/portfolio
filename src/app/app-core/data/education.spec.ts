import en from '../../../assets/i18n/en.json';
import es from '../../../assets/i18n/es.json';
import { experiences } from './education';

type ExperienceTexts = { Role: string; Period: string; Description: string };
type ExperienceItems = Record<string, ExperienceTexts>;

describe('experience data', () => {
  const locales: Record<string, ExperienceItems> = {
    en: en.ProfessionalExperience.Items as ExperienceItems,
    es: es.ProfessionalExperience.Items as ExperienceItems
  };

  it('should use unique translation keys', () => {
    const keys = experiences.map((e) => e.key);

    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each(Object.keys(locales))('should translate role, period and description of every entry in "%s"', (locale) => {
    experiences.forEach(({ key }) => {
      const texts = locales[locale][key];

      expect(texts?.Role).toBeTruthy();
      expect(texts?.Period).toBeTruthy();
      expect(texts?.Description).toBeTruthy();
    });
  });
});
