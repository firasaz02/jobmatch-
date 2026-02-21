export interface MatchResult {
    jobId: number;
    semanticScore: number;
    proximityLabel: 'Même gouvernorat' | 'Autre' | 'Remote';
    matchedKeywords: string[];
    missingSkills: string[];
}
