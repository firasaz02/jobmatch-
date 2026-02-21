import { Component, Input, ViewChild, OnChanges, SimpleChanges, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType, Chart } from 'chart.js';
import { registerables } from 'chart.js';

// Register all Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'app-stat-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="chart-container" [style.height]="height">
      <canvas baseChart
              [data]="data"
              [options]="chartOptions"
              [type]="type">
      </canvas>
    </div>
  `,
  styles: [`
    .chart-container {
      position: relative;
      width: 100%;
      min-height: 200px;
    }
  `]
})
export class StatChartComponent implements OnChanges {
  @Input() type: ChartType = 'line';
  @Input() data: ChartData<any> = { labels: [], datasets: [] };
  @Input() height: string = '250px';
  @Input() options?: ChartConfiguration['options'];

  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  // Default premium options
  public defaultOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart'
    },
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          usePointStyle: true,
          boxWidth: 8,
          padding: 20,
          font: { family: "'Outfit', sans-serif", size: 12, weight: 600 },
          color: '#64748b'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleFont: { family: "'Outfit', sans-serif", size: 13, weight: 700 },
        bodyFont: { family: "'Outfit', sans-serif", size: 12 },
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        usePointStyle: true
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: '#94a3b8',
          font: { family: "'Outfit', sans-serif", size: 11, weight: 600 }
        }
      },
      y: {
        grid: { color: 'rgba(226, 232, 240, 0.6)' },
        ticks: {
          color: '#94a3b8',
          font: { family: "'Outfit', sans-serif", size: 11, weight: 600 }
        },
        beginAtZero: true
      }
    }
  };

  get chartOptions() {
    return { ...this.defaultOptions, ...this.options };
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Force chart update on any input change
    if (this.chart) {
      if (changes['data'] || changes['type'] || changes['options']) {
        this.chart.update();
      }
    }
  }
}
