export interface User {
    id: number;
    name: string;
    email: string;
    role: 'student' | 'recruiter' | 'admin';
    token?: string;
    avatar?: string;
}
