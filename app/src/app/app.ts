import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { EXAMPLE_ROOFS } from './app.constants';
import { ILinearFootageItem, IMeasureResponse } from './app.interfaces';
import { RoofOverlayHelper } from './roofOverlay.helper';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly _http = inject(HttpClient);

  public address = '';
  public readonly exampleRoofs = EXAMPLE_ROOFS;
  public readonly loading = signal(false);
  public readonly errorMessage = signal('');
  public readonly result = signal<IMeasureResponse | null>(null);
  public readonly animatedSqft = signal(0);
  public readonly animatedTotal = signal(0);
  public readonly sortedSegments = computed(() => RoofOverlayHelper.sortByArea(this.result()?.summary.segments ?? []));
  public readonly markers = computed(() => {
    const satelliteImage = this.result()?.satelliteImage;

    return satelliteImage ? RoofOverlayHelper.getMarkers(this.sortedSegments(), satelliteImage) : [];
  });

  public measure(): void {
    if (!this.address.trim() || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.result.set(null);

    this._http.post<IMeasureResponse>('/api/measure', { address: this.address }).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.result.set(response);
        this._animateCounters(response);
      },
      error: (error: HttpErrorResponse) => {
        this.loading.set(false);
        this.errorMessage.set(error.error?.error || 'We could not measure that roof. Please try again.');
      },
    });
  }

  public tryExample(address: string): void {
    this.address = address;
    this.measure();
  }

  public reset(): void {
    this.result.set(null);
    this.address = '';
    this.errorMessage.set('');
    this.animatedSqft.set(0);
    this.animatedTotal.set(0);
  }

  public getSegmentColor(azimuthDeg: number): string {
    return RoofOverlayHelper.getColor(azimuthDeg);
  }

  public getDirection(azimuthDeg: number): string {
    return RoofOverlayHelper.getDirection(azimuthDeg);
  }

  public getQualityLabel(): string {
    const labels: Record<string, string> = { HIGH: 'High', MEDIUM: 'Medium' };

    return labels[this.result()?.summary.qualityUsed ?? ''] ?? 'Basic';
  }

  public getLinearItems(): ILinearFootageItem[] {
    const lineItems = this.result()!.lineItems;

    return [
      { label: 'Eaves', value: lineItems.eaves },
      { label: 'Rakes', value: lineItems.rakes },
      { label: 'Ridge', value: lineItems.ridge },
      { label: 'Valley', value: lineItems.valley },
    ];
  }

  private _animateCounters(response: IMeasureResponse): void {
    const duration = 1200;
    const startTime = performance.now();
    const targetSqft = response.summary.totalAreaSqft;
    const targetTotal = response.estimate.total;

    const tick = (now: number): void => {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);

      this.animatedSqft.set(Math.round(eased * targetSqft));
      this.animatedTotal.set(Math.round(eased * targetTotal));

      if (elapsed < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  }
}
