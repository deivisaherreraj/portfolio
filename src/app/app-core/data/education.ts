import { Experience } from '@appmodules/components/education/models/education.interface';

/**
 * Fallback experience timeline, newest first.
 *
 * The real work history lives in the Supabase `experience` table and is read by
 * `PortfolioContentService`. These design A sample entries are shown only when Supabase
 * is not configured, fails, or has no published rows. Their role, period and description
 * live in `src/assets/i18n/es.json` and `en.json` under `ProfessionalExperience.Items.<key>`.
 */
export const experiences: Experience[] = [
    {
        key: 'Experience1',
        company: 'Tech Innovations Inc.',
        technologies: ['React', 'Node.js', 'GraphQL', 'AWS'],
    },
    {
        key: 'Experience2',
        company: 'Digital Solutions Group',
        technologies: ['JavaScript', 'React', 'Express', 'MongoDB'],
    },
    {
        key: 'Experience3',
        company: 'Creative Web Agency',
        technologies: ['HTML/CSS', 'JavaScript', 'jQuery', 'Sass'],
    },
];
