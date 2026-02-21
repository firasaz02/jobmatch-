import { Routes } from '@angular/router';

// Guards
import { authGuard } from './core/guards/auth.guard';
import { studentGuard } from './core/guards/student.guard';
import { recruiterGuard } from './core/guards/recruiter.guard';
import { adminGuard } from './core/guards/admin.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
    { path: '', redirectTo: '/auth/login', pathMatch: 'full' },

    {
        path: 'auth',
        loadComponent: () => import('./layouts/auth-layout/auth-layout.component').then(m => m.AuthLayoutComponent),
        canActivate: [guestGuard],
        children: [
            { path: 'login', loadComponent: () => import('./modules/auth/login/login.component').then(m => m.LoginComponent) },
            { path: 'register', loadComponent: () => import('./modules/auth/register/register.component').then(m => m.RegisterComponent) },
            { path: 'forgot-password', loadComponent: () => import('./modules/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) },
        ]
    },

    {
        path: 'student',
        loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
        canActivate: [authGuard, studentGuard],
        children: [
            { path: '', loadComponent: () => import('./modules/student/dashboard/student-dashboard.component').then(m => m.StudentDashboardComponent) },
            { path: 'profile', loadComponent: () => import('./modules/student/profile/student-profile.component').then(m => m.StudentProfileComponent) },
            { path: 'jobs', loadComponent: () => import('./modules/student/jobs-list/jobs-list.component').then(m => m.JobsListComponent) },
            { path: 'jobs/:id', loadComponent: () => import('./modules/student/job-detail/job-detail.component').then(m => m.JobDetailComponent) },
            { path: 'applications', loadComponent: () => import('./modules/student/applications/applications.component').then(m => m.ApplicationsComponent) },
        ]
    },

    {
        path: 'recruiter',
        loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
        canActivate: [authGuard, recruiterGuard],
        children: [
            { path: '', loadComponent: () => import('./modules/recruiter/dashboard/recruiter-dashboard.component').then(m => m.RecruiterDashboardComponent) },
            { path: 'company-profile', loadComponent: () => import('./modules/recruiter/company-profile/company-profile.component').then(m => m.CompanyProfileComponent) },
            { path: 'post-job', loadComponent: () => import('./modules/recruiter/post-job/post-job.component').then(m => m.PostJobComponent) },
            { path: 'post-job/:id', loadComponent: () => import('./modules/recruiter/post-job/post-job.component').then(m => m.PostJobComponent) },
            { path: 'my-jobs', loadComponent: () => import('./modules/recruiter/my-jobs/my-jobs.component').then(m => m.MyJobsComponent) },
            { path: 'candidates/:jobId', loadComponent: () => import('./modules/recruiter/candidates/candidates.component').then(m => m.CandidatesComponent) },
        ]
    },

    {
        path: 'admin',
        loadComponent: () => import('./layouts/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
        canActivate: [], // Removed guards for direct access as requested
        children: [
            { path: '', loadComponent: () => import('./modules/admin/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
            { path: 'users', loadComponent: () => import('./modules/admin/users-management/users-management.component').then(m => m.UsersManagementComponent) },
            { path: 'jobs', loadComponent: () => import('./modules/admin/jobs-moderation/jobs-moderation.component').then(m => m.JobsModerationComponent) },
            { path: 'stats', loadComponent: () => import('./modules/admin/stats/stats.component').then(m => m.StatsComponent) },
        ]
    },

    { path: '**', redirectTo: '/auth/login' }
];
