import { Component, ElementRef, inject, NgZone, ViewChild } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ILinearFootageItem, IMeasureResponse } from './app.interfaces';

declare const google: any;

const MAPBOX_TOKEN = 'pk.eyJ1IjoianVhbi1saXphcmF6byIsImEiOiJjbW95MGhseXcwaHRrNTZwdWR2cWF4azdmIn0.6hPPJFNf9AY65QAbUs_5ow';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly _http = inject(HttpClient);
  private readonly _zone = inject(NgZone);

  @ViewChild('addressInput')
  public set addressInputRef(elementRef: ElementRef<HTMLInputElement>) {
    if (elementRef) {
      this._initAutocomplete(elementRef.nativeElement);
    }
  }

  public address = '';
  public emailTo = '';
  public mapError = false;
  public loading = false;
  public errorMessage = '';
  public result: IMeasureResponse | null = null;
  public showEmailInput = false;
  public sendingEmail = false;
  public emailSent = false;
  public emailError = '';
  public animatedSqft = 0;
  public animatedTotal = 0;

  private _initAutocomplete(inputElement: HTMLInputElement): void {
    if (typeof google === 'undefined') {
      return;
    }

    const autocomplete = new google.maps.places.Autocomplete(inputElement, {
      types: ['address'],
      componentRestrictions: { country: 'us' },
      fields: ['formatted_address'],
    });

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();

      if (place?.formatted_address) {
        this._zone.run(() => {
          this.address = place.formatted_address;
        });
      }
    });
  }

  public measure(): void {
    if (!this.address.trim() || this.loading) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.result = null;
    this.mapError = false;

    this._http.post<IMeasureResponse>('/api/measure', { address: this.address }).subscribe({
      next: (response) => {
        this.loading = false;
        this.result = response;
        this._animateCounters(response);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.error || 'Failed to measure roof. Please try again.';
      },
    });
  }

  public reset(): void {
    this.result = null;
    this.errorMessage = '';
    this.showEmailInput = false;
    this.emailSent = false;
    this.emailError = '';
    this.animatedSqft = 0;
    this.animatedTotal = 0;
    this.mapError = false;
  }

  public sendEmail(): void {
    if (!this.emailTo.trim() || this.sendingEmail) {
      return;
    }

    const response = this.result!;
    this.sendingEmail = true;
    this.emailError = '';
    this.emailSent = false;

    this._http.post('/api/email', {
      to: this.emailTo,
      address: response.address,
      summary: response.summary,
      lineItems: response.lineItems,
      estimate: response.estimate,
    }).subscribe({
      next: () => {
        this.sendingEmail = false;
        this.emailSent = true;
        this.showEmailInput = false;
      },
      error: (err) => {
        this.sendingEmail = false;
        this.emailError = err.error?.error || 'Failed to send email. Please try again.';
      },
    });
  }

  public getStaticMapUrl(): string {
    const { lat, lng } = this.result!.geo;

    return `https://api.mapbox.com/styles/v1/mapbox/satellite-v9/static/${lng},${lat},20,0/1280x640@2x?access_token=${MAPBOX_TOKEN}`;
  }

  public getSegmentColor(azimuthDeg: number): string {
    if (azimuthDeg >= 315 || azimuthDeg < 45) {
      return '#3b82f6';
    }

    if (azimuthDeg >= 45 && azimuthDeg < 135) {
      return '#f59e0b';
    }

    if (azimuthDeg >= 135 && azimuthDeg < 225) {
      return '#ef4444';
    }

    return '#10b981';
  }

  public getDirection(azimuthDeg: number): string {
    if (azimuthDeg >= 315 || azimuthDeg < 45) {
      return 'N';
    }

    if (azimuthDeg >= 45 && azimuthDeg < 135) {
      return 'E';
    }

    if (azimuthDeg >= 135 && azimuthDeg < 225) {
      return 'S';
    }

    return 'W';
  }

  public getConfidenceScore(): string {
    const quality = this.result!.summary.qualityUsed;

    if (quality === 'HIGH') {
      return '95%';
    }

    if (quality === 'MEDIUM') {
      return '80%';
    }

    if (quality === 'VISION_FALLBACK') {
      return '60%';
    }

    return '65%';
  }

  public getBadgeClass(quality: string): string {
    if (quality === 'HIGH') {
      return 'border-emerald-300 text-emerald-700 bg-emerald-50';
    }

    if (quality === 'MEDIUM') {
      return 'border-amber-300 text-amber-700 bg-amber-50';
    }

    if (quality === 'VISION_FALLBACK') {
      return 'border-purple-300 text-purple-700 bg-purple-50';
    }

    return 'border-slate-300 text-slate-500 bg-slate-50';
  }

  public getLinearItems(): ILinearFootageItem[] {
    const lineItems = this.result!.lineItems;

    return [
      { label: 'Eaves', value: lineItems.eaves },
      { label: 'Rakes', value: lineItems.rakes },
      { label: 'Ridge', value: lineItems.ridge },
      { label: 'Valley', value: lineItems.valley },
    ];
  }

  public tryExample(): void {
    this.address = '21106 Kenswick Meadows Ct, Humble, TX 77338';
  }

  private _animateCounters(response: IMeasureResponse): void {
    const duration = 1200;
    const startTime = performance.now();
    const targetSqft = response.summary.totalAreaSqft;
    const targetTotal = response.estimate.total;

    const tick = (now: number): void => {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);

      this._zone.run(() => {
        this.animatedSqft = Math.round(eased * targetSqft);
        this.animatedTotal = Math.round(eased * targetTotal);
      });

      if (elapsed < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  }
}
