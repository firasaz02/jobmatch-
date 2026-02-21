export interface Job {
    id: number;
    title: string;
    description: string;
    company: string;
    gouvernorat: string;
    type: 'CDI' | 'CDD' | 'Stage' | 'Freelance';
    skills: string[];
    salary?: string;
    createdAt: string;
    matchScore?: number;
    distance?: number;
    proximityLabel?: string;
    matchedKeywords?: string[];
    missingSkills?: string[];
}
