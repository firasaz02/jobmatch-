import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastrService } from 'ngx-toastr';
import { StudentService } from '../../../core/services/student.service';
import { Job } from '../../../core/models/job.model';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LoaderComponent],
  template: `
    <div *ngIf="loading" class="py-5">
      <app-loader message="Chargement des détails de l'offre..."></app-loader>
    </div>

    <div *ngIf="!loading && job" class="jm-fade-in pb-5">
      <!-- Header Breadcrumb or Navigation (Optional/Subtle) -->
      <div class="mb-4">
        <a routerLink="/student/jobs" class="jm-btn-back">
          <i class="bi bi-arrow-left"></i> Retour aux offres
        </a>
      </div>

      <div class="row g-4">
        <div class="col-lg-8">
          <!-- Main Content Card -->
          <div class="jm-card jm-glass p-0 overflow-hidden mb-4">
            <div class="jm-job-detail-header p-4 p-md-5">
              <div class="d-flex justify-content-between align-items-start gap-3 mb-4">
                <div class="jm-title-area">
                  <h1 class="jm-h1 mb-2">{{ job.title }}</h1>
                  <div class="jm-meta-row d-flex flex-wrap gap-3">
                    <span class="jm-meta-item"><i class="bi bi-building"></i> {{ job.company }}</span>
                    <span class="jm-meta-item"><i class="bi bi-geo-alt"></i> {{ job.gouvernorat }}</span>
                    <span class="jm-meta-item"><i class="bi bi-calendar3"></i> Publié le {{ job.createdAt | date:'dd MMM yyyy' }}</span>
                  </div>
                </div>
                <div class="jm-type-badge jm-glass">
                  {{ job.type }}
                </div>
              </div>

              <div class="jm-quick-stats jm-glass p-3 rounded-4 d-flex justify-content-around mb-2">
                <div class="jm-stat">
                  <span class="jm-stat-label">Salaire</span>
                  <span class="jm-stat-value">{{ job.salary || 'N/A' }}</span>
                </div>
                <div class="jm-divider-v"></div>
                <div class="jm-stat">
                  <span class="jm-stat-label">Expérience</span>
                  <span class="jm-stat-value">2-5 ans</span>
                </div>
                <div class="jm-divider-v"></div>
                <div class="jm-stat">
                  <span class="jm-stat-label">Postulants</span>
                  <span class="jm-stat-value">12</span>
                </div>
              </div>
            </div>

            <div class="p-4 p-md-5 pt-0">
              <div class="jm-section mb-5">
                <h3 class="jm-section-title mb-3">À propos du poste</h3>
                <div class="jm-content-text">{{ job.description }}</div>
              </div>

              <div class="jm-section mb-0">
                <h3 class="jm-section-title mb-3">Compétences recherchées</h3>
                <div class="d-flex flex-wrap gap-2">
                  <span *ngFor="let skill of job.skills" class="jm-tag jm-tag-lg">
                    {{ skill }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <!-- Action Sidebar -->
          <div class="jm-sidebar sticky-top" style="top: 100px;">
            <div class="jm-card jm-glass p-4 mb-4">
              <div class="jm-match-score-summary mb-4" *ngIf="job.matchScore">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="fw-700">Matching IA</span>
                  <span class="jm-score-value text-primary">{{ job.matchScore }}%</span>
                </div>
                <div class="jm-progress jm-glass">
                  <div class="jm-progress-bar" [style.width.%]="job.matchScore"></div>
                </div>
              </div>

              <button (click)="apply()" [disabled]="applying" class="jm-btn jm-btn-primary w-100 mb-3 btn-xl">
                <span *ngIf="applying" class="jm-spinner mr-2"></span>
                {{ applying ? 'Envoi...' : 'Postuler maintenant' }}
              </button>
              
              <button class="jm-btn jm-btn-outline w-100 btn-xl">
                <i class="bi bi-star"></i> Sauvegarder l'offre
              </button>

              <div class="jm-verification-badge mt-4">
                <div class="d-flex align-items-center gap-3 p-3 jm-glass-success rounded-4">
                  <div class="jm-icon-circle bg-success text-white">
                    <i class="bi bi-patch-check-fill"></i>
                  </div>
                  <div>
                    <div class="small fw-800 text-success">Offre Vérifiée</div>
                    <div class="x-small text-muted">Certifiée par JobMatch AI</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Share / Info card -->
            <div class="jm-card jm-glass p-4">
              <h4 class="small fw-800 text-muted mb-3 text-uppercase letter-spacing-1">Conseils Mobilité</h4>
              <p class="small text-muted mb-0">
                Cette offre est située à <strong>{{ job.distance || '??' }}km</strong> de votre position actuelle. 
                Le télétravail est partiellement disponible pour ce poste.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="!loading && !job" class="text-center py-5">
      <div class="jm-empty-state">
        <i class="bi bi-search jm-display-icon"></i>
        <h3>Offre introuvable</h3>
        <p class="text-muted mb-4">Désolé, cette offre n'existe plus ou a été retirée par l'entreprise.</p>
        <a routerLink="/student/jobs" class="jm-btn jm-btn-primary px-5">Voir d'autres offres</a>
      </div>
    </div>
  `,
  styles: [`
    .jm-btn-back { display: inline-flex; align-items: center; gap: 8px; color: var(--text-muted); text-decoration: none; font-weight: 700; font-size: 0.9rem; transition: all 0.2s; }
    .jm-btn-back:hover { color: var(--primary); transform: translateX(-4px); }
    
    .jm-h1 { font-size: 2.25rem; font-weight: 900; color: var(--text-main); letter-spacing: -0.03em; }
    .jm-meta-item { display: flex; align-items: center; gap: 8px; font-size: 0.95rem; font-weight: 600; color: var(--text-muted); }
    .jm-meta-item i { color: var(--primary); font-size: 1.1rem; }
    
    .jm-type-badge { padding: 6px 16px; border-radius: 100px; font-size: 0.85rem; font-weight: 800; color: var(--primary); border: 1px solid var(--primary-light); background: rgba(79, 70, 229, 0.05) !important; }
    
    .jm-quick-stats { border: 1px solid rgba(255,255,255,0.4); box-shadow: 0 10px 20px rgba(0,0,0,0.02); }
    .jm-stat { text-align: center; flex: 1; }
    .jm-stat-label { display: block; font-size: 0.7rem; font-weight: 800; color: var(--text-muted); text-uppercase: uppercase; letter-spacing: 0.05em; margin-bottom: 2px; }
    .jm-stat-value { font-size: 1rem; font-weight: 800; color: var(--text-main); }
    .jm-divider-v { width: 1px; height: 30px; background: rgba(0,0,0,0.05); align-self: center; }
    
    .jm-section-title { font-size: 1.25rem; font-weight: 850; color: var(--text-main); letter-spacing: -0.02em; }
    .jm-content-text { font-size: 1.05rem; line-height: 1.8; color: #4b5563; white-space: pre-wrap; }
    
    .jm-tag-lg { padding: 10px 20px; font-size: 0.95rem; }
    
    .btn-xl { padding: 18px; font-size: 1.1rem; border-radius: 18px; }
    
    .jm-progress { height: 8px; border-radius: 100px; overflow: hidden; background: rgba(0,0,0,0.05) !important; }
    .jm-progress-bar { height: 100%; width: 0; background: linear-gradient(90deg, var(--primary), #818cf8); border-radius: 100px; transition: width 1s cubic-bezier(0.19, 1, 0.22, 1); }
    
    .jm-icon-circle { width: 44px; height: 44px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; }
    .jm-glass-success { background: rgba(16, 185, 129, 0.05) !important; border: 1px solid rgba(16, 185, 129, 0.1); }
    
    .x-small { font-size: 0.75rem; }
    .letter-spacing-1 { letter-spacing: 0.1em; }
    .mr-2 { margin-right: 8px; }
    
    .jm-display-icon { font-size: 4rem; color: #cbd5e1; margin-bottom: 20px; display: block; }
  `]
})
export class JobDetailComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  job: Job | null = null;
  loading = true;
  applying = false;

  constructor(
    private route: ActivatedRoute,
    private studentService: StudentService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadJob(+id);
    } else {
      this.loading = false;
    }
  }

  loadJob(id: number): void {
    this.loading = true;
    this.studentService.getJob(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (job) => {
          this.job = job;
          this.loading = false;
        },
        error: () => (this.loading = false)
      });
  }

  apply(): void {
    if (!this.job) return;

    if (!confirm('Voulez-vous vraiment postuler à cette offre ? une fois envoyé, vous ne pourrez plus modifier votre candidature.')) {
      return;
    }

    this.applying = true;
    this.studentService.applyToJob(this.job.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastr.success('Votre candidature a été envoyée avec succès !');
          this.applying = false;
        },
        error: () => {
          this.toastr.error('Erreur lors de l\'envoi de la candidature.');
          this.applying = false;
        }
      });
  }
}
