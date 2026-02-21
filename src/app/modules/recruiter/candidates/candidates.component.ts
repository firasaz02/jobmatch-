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
  template: `
    <div class="jm-page-header">
      <div class="jm-header-info">
        <h1>Candidats : {{ job?.title || 'Chargement...' }}</h1>
        <p>Analyse IA de {{ candidates.length }} profils postulants.</p>
      </div>
      <div class="jm-header-actions">
        <a class="jm-btn jm-btn-outline" routerLink="/recruiter/my-jobs">
          <i class="bi bi-arrow-left"></i> Retour
        </a>
      </div>
    </div>

    <div *ngIf="loading" class="jm-loading-container">
      <div class="jm-spinner"></div>
    </div>

    <div *ngIf="!loading && candidates.length > 0" class="jm-card jm-candidates-card">
      <div class="jm-table-wrapper">
        <table class="jm-table">
          <thead>
            <tr>
              <th>Profil</th>
              <th>Score IA</th>
              <th>Proximité</th>
              <th>Matching Technique</th>
              <th class="text-right">Décision</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let candidate of candidates">
              <td>
                <div class="jm-td-candidate">
                  <div class="jm-candidate-avatar">
                    <i class="bi bi-person"></i>
                  </div>
                  <div class="jm-candidate-info">
                    <div class="jm-candidate-name">{{ candidate.name }}</div>
                    <div class="jm-candidate-meta">{{ candidate.email }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="jm-td-score" [style.color]="getScoreColor(candidate.semanticScore)">
                  <span class="jm-score-value">{{ candidate.semanticScore * 100 | number:'1.0-0' }}%</span>
                  <div class="jm-score-bar">
                    <div class="jm-score-fill" [style.width.%]="candidate.semanticScore * 100" [style.background-color]="getScoreColor(candidate.semanticScore)"></div>
                  </div>
                </div>
              </td>
              <td>
                <span class="jm-status-badge" [class.active]="candidate.proximityLabel === 'Même gouvernorat'">
                  <i class="bi bi-geo-alt"></i> {{ candidate.proximityLabel }}
                </span>
              </td>
              <td>
                <div class="jm-skill-tags">
                  <span *ngFor="let skill of candidate.matchedKeywords" class="jm-tag positive">{{ skill }}</span>
                  <span *ngFor="let skill of candidate.missingSkills" class="jm-tag negative">{{ skill }}</span>
                </div>
              </td>
              <td>
                <div class="jm-table-actions justify-end">
                  <button class="jm-btn-icon success" (click)="updateStatus(candidate.id, 'accepted')" title="Accepter">
                    <i class="bi bi-check-lg"></i>
                  </button>
                  <button class="jm-btn-icon neutral" (click)="updateStatus(candidate.id, 'viewed')" title="Marquer comme lu">
                    <i class="bi bi-eye"></i>
                  </button>
                  <button class="jm-btn-icon danger" (click)="updateStatus(candidate.id, 'rejected')" title="Refuser">
                    <i class="bi bi-x"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div *ngIf="!loading && candidates.length === 0" class="jm-empty-state-card">
      <div class="jm-card jm-empty-inner">
        <div class="jm-empty-icon mb-4"><i class="bi bi-people"></i></div>
        <h2>Aucun candidat pour le moment</h2>
        <p>Dès qu'un diplômé postule, son profil analysé par l'IA apparaîtra ici.</p>
      </div>
    </div>
  `,
  styles: [`
    .jm-candidates-card { padding: 0; overflow: hidden; }
    .jm-td-candidate { display: flex; align-items: center; gap: 12px; }
    .jm-candidate-avatar { width: 40px; height: 40px; border-radius: 10px; background: var(--bg-main); color: var(--text-muted); display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }
    .jm-candidate-name { font-weight: 700; color: var(--text-main); }
    .jm-candidate-meta { font-size: 0.8rem; color: var(--text-muted); }
    
    .jm-td-score { min-width: 120px; }
    .jm-score-value { font-weight: 800; font-size: 1.1rem; display: block; margin-bottom: 4px; }
    .jm-score-bar { height: 6px; background: var(--bg-main); border-radius: 3px; overflow: hidden; width: 60px; }
    .jm-score-fill { height: 100%; transition: width 1s ease-out; }
    
    .jm-skill-tags { display: flex; flex-wrap: wrap; gap: 6px; max-width: 250px; }
    .jm-tag { font-size: 0.75rem; font-weight: 700; padding: 2px 8px; border-radius: 6px; text-transform: uppercase; }
    .jm-tag.positive { background: #ecfdf5; color: #10b981; }
    .jm-tag.negative { background: #fff1f2; color: #e11d48; opacity: 0.7; }
    
    .justify-end { justify-content: flex-end; }
    .text-right { text-align: right; }
    .jm-loading-container { padding: 100px 0; text-align: center; }
  `]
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
