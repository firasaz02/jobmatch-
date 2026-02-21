import { Job } from './job.model';

export interface Application {
    id: number;
    jobId: number;
    studentId: number;
    status: 'pending' | 'viewed' | 'accepted' | 'rejected';
    appliedAt: string;
    job?: Job;
}
