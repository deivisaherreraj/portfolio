import en from '../../../assets/i18n/en.json';
import es from '../../../assets/i18n/es.json';

describe('experience and project publication translations', () => {
  it.each([en, es])('should provide neutral loading, empty and unavailable experience copy', (locale) => {
    expect(locale.ProfessionalExperience.Loading.trim()).not.toBe('');
    expect(locale.ProfessionalExperience.Empty.trim()).not.toBe('');
    expect(locale.ProfessionalExperience.Unavailable.trim()).not.toBe('');
    expect(locale.ProfessionalExperience).not.toHaveProperty('Items');
    expect(locale.FeaturedProjects.NoPublished.trim()).not.toBe('');
    expect(locale.FeaturedProjects.NoMatch.trim()).not.toBe('');
  });

  it('should keep the publication-state keys aligned across English and Spanish', () => {
    expect(Object.keys(en.ProfessionalExperience).sort()).toEqual(Object.keys(es.ProfessionalExperience).sort());
    expect(Object.keys(en.FeaturedProjects).sort()).toEqual(Object.keys(es.FeaturedProjects).sort());
  });
});
