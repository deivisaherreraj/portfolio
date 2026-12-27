/**
 * One entry of the professional experience timeline.
 * Translatable texts (role, period, description) live in the i18n files under
 * `ProfessionalExperience.Items.<key>`; company and technologies are not translated.
 */
export interface Experience {
    key: string;
    company: string;
    technologies: string[];
}
