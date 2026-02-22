import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { Job } from '../../../core/models/job.model';
import { RecruiterService } from '../../../core/services/recruiter.service';

@Component({
  selector: 'app-candidates',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './candidates.component.html',
  styleUrls: ['./candidates.component.css']
})
export class CandidatesComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  candidates: any[] = [];
  job: Job | null = null;
  avgScore = 0;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private recruiterService: RecruiterService
  ) { }

  ngOnInit(): void {
    // Fixed: was subscribed in constructor with no cleanup — now uses snapshot (one-shot)
    const jobId = this.route.snapshot.params['jobId'];
    this.loadCandidates(jobId);
  }

  loadCandidates(jobId: string): void {
    this.loading = true;
    this.recruiterService.getCandidates(+jobId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (candidates) => {
          this.candidates = candidates;
          this.job = candidates[0]?.job || null;
          this.avgScore = candidates.length
            ? (candidates.reduce((sum: number, c: any) => sum + (c.semanticScore || 0), 0) / candidates.length) * 100
            : 0;
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }

  /** Fixed: was reloading all candidates from server on every click — now updates optimistically */
  updateStatus(appId: number, status: string): void {
    this.recruiterService.updateApplicationStatus(appId, status)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.candidates = this.candidates.map(c =>
          c.id === appId ? { ...c, status } : c
        );
      });
  }

  getScoreColor(score: number): string {
    if (score >= 0.8) return '#10b981';
    if (score >= 0.5) return '#f59e0b';
    return '#ef4444';
  }
}
