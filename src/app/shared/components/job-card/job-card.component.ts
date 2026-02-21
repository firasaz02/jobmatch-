import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Job } from '../../../core/models/job.model';

@Component({
  selector: 'app-job-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a [routerLink]="['/student/jobs', job.id]" class="jm-job-card jm-glass">
      <div class="jm-job-info">
        <div class="jm-job-main">
          <h3>{{ job.title }}</h3>
          <span class="jm-badge jm-badge-primary">{{ job.type }}</span>
        </div>
        <div class="jm-job-meta">
          <span class="jm-company"><i class="bi bi-building"></i> {{ job.company }}</span>
          <span class="jm-location"><i class="bi bi-geo-alt"></i> {{ job.gouvernorat }}</span>
          <span class="jm-distance" *ngIf="job.distance">
            <i class="bi bi-cursor"></i> {{ job.distance }}km
          </span>
        </div>
        <div class="jm-tag-list">
          <span *ngFor="let skill of (job.skills || []).slice(0,3)" class="jm-tag">{{ skill }}</span>
        </div>
      </div>
      
      <div class="jm-job-score">
        <div class="jm-score-circle" [style.border-color]="getScoreColor(job.matchScore || 0)">
          <div class="jm-score-value" [style.color]="getScoreColor(job.matchScore || 0)">
            {{ job.matchScore || 0 }}<span class="percent">%</span>
          </div>
        </div>
        <div class="jm-score-label">Match IA</div>
      </div>
    </a>
  `,
  styles: [`
    .jm-job-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px;
      text-decoration: none;
      color: inherit;
      border-radius: var(--radius-md) !important;
      margin-bottom: 16px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      border: 1px solid var(--border-color);
    }
    .jm-job-card:hover { 
      background: rgba(255, 255, 255, 0.9);
      transform: translateX(8px);
      border-color: var(--primary);
    }
    
    .jm-job-main { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
    .jm-job-main h3 { font-size: 1.15rem; font-weight: 800; margin: 0; color: var(--text-main); }
    
    .jm-job-meta { display: flex; gap: 16px; margin-bottom: 20px; font-size: 0.85rem; color: var(--text-muted); font-weight: 600; }
    .jm-job-meta span { display: flex; align-items: center; gap: 6px; }
    
    .jm-tag-list { display: flex; gap: 8px; flex-wrap: wrap; }
    .jm-tag { padding: 5px 12px; background: white; border-radius: 8px; font-size: 0.75rem; font-weight: 800; color: var(--text-muted); border: 1px solid var(--border-color); }
    
    .jm-job-score { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; min-width: 90px; }
    .jm-score-circle { width: 64px; height: 64px; border: 3px solid; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: white; box-shadow: var(--shadow-sm); }
    .jm-score-value { font-size: 1.3rem; font-weight: 800; line-height: 1; }
    .jm-score-value .percent { font-size: 0.7rem; font-weight: 700; }
    .jm-score-label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); font-weight: 800; }
  `]
})
export class JobCardComponent {
  @Input() job!: Job;

  getScoreColor(score: number): string {
    if (score >= 80) return '#10B981';
    if (score >= 50) return '#F59E0B';
    return '#EF4444';
  }
}
