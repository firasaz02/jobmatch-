import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../core/services/admin.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-jobs-moderation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './jobs-moderation.component.html',
  styleUrls: ['./jobs-moderation.component.css']
})
export class JobsModerationComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  pendingJobs: any[] = [];
  loading = false;

  constructor(
    private adminService: AdminService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.loadPendingJobs();
  }

  /** Fixed: was hardcoded mock data. Now calls real API. */
  loadPendingJobs(): void {
    this.loading = true;
    this.adminService.getPendingJobs()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (jobs) => {
          this.pendingJobs = jobs;
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }

  approveJob(jobId: number): void {
    this.adminService.approveJob(jobId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.pendingJobs = this.pendingJobs.filter(j => j.id !== jobId);
          this.toastr.success('Offre approuvée');
        },
        error: () => this.toastr.error('Erreur lors de l\'approbation')
      });
  }

  rejectJob(jobId: number): void {
    this.adminService.rejectJob(jobId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.pendingJobs = this.pendingJobs.filter(j => j.id !== jobId);
          this.toastr.warning('Offre rejetée');
        },
        error: () => this.toastr.error('Erreur lors du rejet')
      });
  }
}
