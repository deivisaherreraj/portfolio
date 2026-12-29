/**
 * One entry of the bundled (fallback) experience timeline.
 * Translatable texts (role, period, description) live in the i18n files under
 * `ProfessionalExperience.Items.<key>`; company and technologies are not translated.
 */
export interface Experience {
    key: string;
    company: string;
    technologies: string[];
}

/** One timeline entry ready to render, with its texts already in the active language. */
export interface ExperienceView {
    company: string;
    role: string;
    period: string;
    description: string;
    technologies: string[];
}
