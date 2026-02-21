import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RecruiterService } from '../../../core/services/recruiter.service';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-company-profile',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="jm-page-header">
      <div class="jm-header-info">
        <h1>Profil Entreprise</h1>
        <p>Présentez votre entreprise pour attirer les meilleurs talents.</p>
      </div>
      <div class="jm-header-actions">
        <button class="jm-btn jm-btn-primary" [disabled]="loading || profileForm.pristine" (click)="saveProfile()">
          <span *ngIf="loading" class="jm-spinner"></span>
          {{ loading ? 'Mettre à jour' : 'Enregistrer les modifications' }}
        </button>
      </div>
    </div>

    <div class="jm-profile-layout">
      <!-- Left side: Brand Card -->
      <div class="jm-profile-aside">
        <div class="jm-card jm-profile-preview">
          <div class="jm-company-logo">
            <i class="bi bi-building"></i>
          </div>
          <h2 class="mt-3">{{ profileForm.get('name')?.value }}</h2>
          <p class="jm-user-title">{{ profileForm.get('industry')?.value || 'Secteur d activité' }}</p>
          <div class="jm-divider"></div>
          <div class="jm-contact-info">
            <div class="jm-info-item">
              <i class="bi bi-globe"></i>
              <a [href]="profileForm.get('website')?.value" target="_blank" class="jm-link">
                {{ profileForm.get('website')?.value || 'Site web' }}
              </a>
            </div>
            <div class="jm-info-item">
              <i class="bi bi-people"></i>
              <span>{{ profileForm.get('employees')?.value }} employés</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Section: Edit Form -->
      <div class="jm-profile-main">
        <div class="jm-card">
          <form [formGroup]="profileForm" class="jm-profile-form">
            <div class="jm-form-section">
              <h3>Identité de l'Entreprise</h3>
              <div class="jm-form-grid">
                <div class="jm-form-group">
                  <label class="jm-label">Raison Sociale</label>
                  <input type="text" class="jm-input" formControlName="name">
                </div>
                <div class="jm-form-group">
                  <label class="jm-label">Secteur d'activité</label>
                  <input type="text" class="jm-input" formControlName="industry" placeholder="ex: Fintech, E-commerce">
                </div>
                <div class="jm-form-group">
                  <label class="jm-label">Site Web</label>
                  <input type="text" class="jm-input" formControlName="website" placeholder="https://...">
                </div>
                <div class="jm-form-group">
                  <label class="jm-label">Localisation</label>
                  <input type="text" class="jm-input" formControlName="location">
                </div>
              </div>
            </div>

            <div class="jm-divider my-4"></div>

            <div class="jm-form-section">
              <h3>Présentation</h3>
              <div class="jm-form-group">
                <label class="jm-label">Description de l'entreprise</label>
                <textarea class="jm-input jm-textarea" formControlName="description" rows="5" 
                  placeholder="Dites-en plus sur votre mission et votre culture..."></textarea>
              </div>
            </div>

            <div class="jm-divider my-4"></div>

            <div class="jm-form-section">
              <h3>Informations Additionnelles</h3>
              <div class="jm-form-grid">
                <div class="jm-form-group">
                  <label class="jm-label">Nombre d'employés</label>
                  <select class="jm-input" formControlName="employees">
                    <option value="1-10">1-10</option>
                    <option value="11-50">11-50</option>
                    <option value="51-200">51-200</option>
                    <option value="201-500">201-500</option>
                    <option value="500+">500+</option>
                  </select>
                </div>
                <div class="jm-form-group">
                  <label class="jm-label">Année de création</label>
                  <input type="text" class="jm-input" formControlName="founded">
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .jm-profile-layout { display: grid; grid-template-columns: 320px 1fr; gap: 32px; align-items: start; }
    
    .jm-profile-preview { text-align: center; padding: 40px 24px; }
    .jm-company-logo { width: 80px; height: 80px; background: var(--primary-light); color: var(--primary); border-radius: 20px; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; margin: 0 auto; }
    
    .jm-user-title { color: var(--text-muted); font-weight: 600; font-size: 0.9rem; margin-top: 8px; }
    .jm-link { color: var(--primary); text-decoration: none; font-weight: 700; }
    
    .jm-contact-info { display: flex; flex-direction: column; gap: 12px; text-align: left; margin-top: 24px; }
    .jm-info-item { display: flex; align-items: center; gap: 10px; font-size: 0.9rem; color: var(--text-muted); }
    .jm-info-item i { color: var(--primary); font-size: 1.1rem; }
    
    .jm-form-section h3 { font-size: 1.1rem; font-weight: 800; margin-bottom: 24px; color: var(--text-main); }
    .jm-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    
    .jm-textarea { resize: none; padding-top: 12px; }
    .my-4 { margin-top: 24px; margin-bottom: 24px; }
    .mt-3 { margin-top: 12px; }
    
    @media (max-width: 992px) {
      .jm-profile-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class CompanyProfileComponent implements OnInit {
    profileForm!: FormGroup;
    loading = false;

    constructor(
        private fb: FormBuilder,
        private recruiterService: RecruiterService,
        private toastr: ToastrService
    ) { }

    ngOnInit() {
        this.initForm();
        this.loadProfile();
    }

    private initForm() {
        this.profileForm = this.fb.group({
            name: ['', Validators.required],
            industry: [''],
            location: [''],
            description: [''],
            website: [''],
            employees: ['51-200'],
            founded: ['']
        });
    }

    loadProfile() {
        this.recruiterService.getProfile().subscribe(data => {
            this.profileForm.patchValue(data);
        });
    }

    saveProfile() {
        if (this.profileForm.invalid) return;
        this.loading = true;

        this.recruiterService.updateProfile(this.profileForm.value).subscribe({
            next: () => {
                this.toastr.success('Profil entreprise mis à jour');
                this.loading = false;
                this.profileForm.markAsPristine();
            },
            error: () => {
                this.toastr.error('Erreur lors de la mise à jour');
                this.loading = false;
            }
        });
    }
}
