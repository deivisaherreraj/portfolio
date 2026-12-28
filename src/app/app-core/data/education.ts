import { Experience } from '@appmodules/components/education/models/education.interface';

/**
 * Professional experience timeline, newest first.
 *
 * TODO(real-data): these are the design A sample entries. Replace them with the real
 * work history: update company and technologies here, and role, period and description
 * in `src/assets/i18n/es.json` and `en.json` under `ProfessionalExperience.Items.<key>`.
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
