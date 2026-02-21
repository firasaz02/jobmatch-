import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { RecruiterService } from '../../../core/services/recruiter.service';

@Component({
  selector: 'app-post-job',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="jm-page-header jm-glass">
      <div class="jm-header-info">
        <h1>{{ editing ? 'Modifier l\'offre' : 'Publier une Nouvelle Offre' }}</h1>
        <p>Définissez vos besoins et laissez notre IA trouver le candidat idéal.</p>
      </div>
      <div class="jm-header-actions">
        <a routerLink="/recruiter/my-jobs" class="jm-btn jm-btn-outline">Annuler</a>
        <button class="jm-btn jm-btn-primary" [disabled]="jobForm.invalid || submitting" (click)="onSubmit()">
          <span *ngIf="submitting" class="jm-spinner mr-2"></span>
          {{ submitting ? 'Traitement...' : (editing ? 'Mettre à jour' : 'Publier maintenant') }}
        </button>
      </div>
    </div>

    <form [formGroup]="jobForm" class="jm-form-layout">
      <!-- Main Content: Basic Info -->
      <div class="jm-form-main">
        <div class="jm-card jm-glass p-4">
          <div class="jm-form-section">
            <h3 class="mb-4 d-flex align-items-center gap-2">
              <i class="bi bi-info-circle text-primary"></i> Détails du Poste
            </h3>
            
            <div class="jm-form-group mb-4">
              <label class="jm-label">Titre de l'opportunité <span class="text-danger">*</span></label>
              <input type="text" class="jm-input jm-input-lg" formControlName="title" placeholder="ex: Senior Frontend Engineer (Angular)">
              <div class="jm-input-error" *ngIf="jobForm.get('title')?.touched && jobForm.get('title')?.invalid">
                Un titre accrocheur est indispensable pour attirer les candidats.
              </div>
            </div>

            <div class="row g-4">
              <div class="col-md-6">
                <div class="jm-form-group">
                  <label class="jm-label">Type de contrat <span class="text-danger">*</span></label>
                  <select class="jm-input" formControlName="type">
                    <option value="CDI">🚀 CDI (Temps plein)</option>
                    <option value="CDD">🕒 CDD (Durée déterminée)</option>
                    <option value="Stage">🎓 Stage / PFE</option>
                    <option value="Freelance">💻 Freelance / Mission</option>
                  </select>
                </div>
              </div>
              <div class="col-md-6">
                <div class="jm-form-group">
                  <label class="jm-label">Gouvernorat <span class="text-danger">*</span></label>
                  <select class="jm-input" formControlName="gouvernorat">
                    <option value="Tunis">Tunis</option>
                    <option value="Ariana">Ariana</option>
                    <option value="Sfax">Sfax</option>
                    <option value="Sousse">Sousse</option>
                    <option value="Bizerte">Bizerte</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="jm-form-group mt-4">
              <label class="jm-label">Description du poste <span class="text-danger">*</span></label>
              <textarea class="jm-input jm-textarea" rows="10" formControlName="description" 
                placeholder="Décrivez les missions, l'environnement technique et ce que vous attendez du candidat idéal..."></textarea>
              <div class="jm-input-error" *ngIf="jobForm.get('description')?.touched && jobForm.get('description')?.invalid">
                 Une description détaillée améliore la précision du matching IA.
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar: Skills & Utils -->
      <div class="jm-form-aside">
        <div class="jm-card jm-glass p-4 mb-4">
          <div class="jm-section-header mb-3">
            <h3 class="m-0"><i class="bi bi-lightning-charge text-warning"></i> Compétences</h3>
            <span class="jm-count jm-glass">{{ skillsArray.length }}/10</span>
          </div>
          <p class="small text-muted mb-3">Ajoutez les mots-clés essentiels pour notre algorithme.</p>
          
          <div class="jm-skill-builder" formArrayName="skills">
            <div *ngFor="let skill of skillsArray.controls; let i = index" class="jm-skill-input-group mb-2">
              <input type="text" class="jm-input jm-input-sm" [formControlName]="i" placeholder="ex: Angular">
              <button type="button" class="jm-btn-icon-danger" (click)="removeSkill(i)" title="Supprimer">
                <i class="bi bi-trash"></i>
              </button>
            </div>
            
            <button type="button" class="jm-btn jm-btn-outline-primary jm-btn-sm w-100 mt-2" 
                    (click)="addSkill()" [disabled]="skillsArray.length >= 10">
              <i class="bi bi-plus-circle me-1"></i> Ajouter une compétence
            </button>
          </div>
        </div>

        <div class="jm-card jm-glass p-4">
          <div class="jm-form-group">
            <label class="jm-label"><i class="bi bi-cash-coin me-1"></i> Salaire proposé (Optionnel)</label>
            <input type="text" class="jm-input" formControlName="salary" placeholder="ex: 2.5k - 3.5k TND">
            <p class="small text-muted mt-2 mb-0">Indiquer une fourchette attire +30% de candidats.</p>
          </div>
        </div>
      </div>
    </form>
  `,
  styles: [`
    .jm-form-layout { display: grid; grid-template-columns: 1fr 360px; gap: 32px; align-items: start; }
    .jm-form-section h3 { font-size: 1.25rem; font-weight: 800; color: var(--text-main); letter-spacing: -0.02em; }
    
    .jm-input-lg { font-size: 1.35rem; font-weight: 800; padding: 16px 22px; border-radius: 18px; border: 2px solid var(--border-color); }
    .jm-input-lg:focus { border-color: var(--primary); box-shadow: 0 0 0 5px var(--primary-light); }
    
    .jm-input-error { color: #f43f5e; font-size: 0.8rem; font-weight: 700; margin-top: 8px; display: flex; align-items: center; gap: 6px; }
    .jm-input-error::before { content: '⚠️'; }
    
    .jm-textarea { resize: none; line-height: 1.6; border-radius: 18px; padding: 18px; font-weight: 500; }
    
    .jm-count { font-size: 0.75rem; font-weight: 800; padding: 4px 10px; border-radius: 100px; color: var(--primary); border: 1px solid var(--primary-light); }
    
    .jm-skill-builder { display: flex; flex-direction: column; gap: 8px; }
    .jm-skill-input-group { display: flex; gap: 10px; align-items: center; }
    .jm-btn-icon-danger { width: 44px; height: 44px; border-radius: 12px; border: 1px solid #fee2e2; background: #fff; color: #f43f5e; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; transition: all 0.2s; }
    .jm-btn-icon-danger:hover { background: #f43f5e; color: #fff; border-color: transparent; transform: scale(1.05); }

    .jm-btn-outline-primary { border: 2px dashed var(--primary-light); color: var(--primary); font-weight: 800; border-radius: 14px; background: rgba(79, 70, 229, 0.02); }
    .jm-btn-outline-primary:hover { background: var(--primary-light); border-color: transparent; }
    
    .mr-2 { margin-right: 8px; }
    @media (max-width: 992px) { .jm-form-layout { grid-template-columns: 1fr; } }
  `]
})
export class PostJobComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  jobForm!: FormGroup;
  submitting = false;
  editing = false;
  jobId?: number;

  get skillsArray(): FormArray {
    return this.jobForm.get('skills') as FormArray;
  }

  constructor(
    private fb: FormBuilder,
    private recruiterService: RecruiterService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.jobForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      type: ['CDI', Validators.required],
      salary: [''],
      gouvernorat: ['Tunis', Validators.required],
      skills: this.fb.array([
        this.fb.control('Angular'),
        this.fb.control('Laravel')
      ])
    });

    // Fixed: was route.params.subscribe (never unsubscribed) – now one-shot snapshot read
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.editing = true;
      this.jobId = +id;
      this.loadJob(id);
    }
  }

  addSkill(): void {
    if (this.skillsArray.length < 10) {
      this.skillsArray.push(this.fb.control(''));
    }
  }

  removeSkill(index: number): void {
    this.skillsArray.removeAt(index);
  }

  onSubmit(): void {
    if (this.jobForm.invalid) return;
    this.submitting = true;
    const jobData = this.jobForm.value;

    const request = this.editing && this.jobId
      ? this.recruiterService.updateJob(this.jobId, jobData)
      : this.recruiterService.createJob(jobData);

    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toastr.success(this.editing ? 'Offre mise à jour !' : 'Offre publiée !');
        this.router.navigate(['/recruiter/my-jobs']);
      },
      error: () => { this.submitting = false; }
    });
  }

  loadJob(id: string): void {
    this.recruiterService.getJob(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(job => {
        this.jobForm.patchValue(job);
        while (this.skillsArray.length) this.skillsArray.removeAt(0);
        job.skills.forEach(skill => this.skillsArray.push(this.fb.control(skill)));
      });
  }
}
