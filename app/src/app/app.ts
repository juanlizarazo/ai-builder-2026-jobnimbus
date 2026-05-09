import { Component, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

declare const google: any;

interface ISegment {
  areaSqft: number;
  groundSqft: number;
  pitchDeg: number;
  azimuthDeg: number;
  center: { latitude: number; longitude: number };
  boundingBox: {
    sw: { latitude: number; longitude: number };
    ne: { latitude: number; longitude: number };
  };
}

interface ISummary {
  totalAreaSqft: number;
  totalGroundSqft: number;
  avgPitchDeg: number;
  pitchRatio: string;
  qualityUsed: string;
  segments: ISegment[];
}

interface ILineItem {
  label: string;
  qty: number;
  unit: string;
  rate: number;
  total: number;
}

interface IEstimate {
  lines: ILineItem[];
  subtotal: number;
  tax: number;
  total: number;
}

interface ILineItems {
  eaves: number;
  rakes: number;
  ridge: number;
  valley: number;
}

interface IGeo {
  lat: number;
  lng: number;
  formattedAddress: string;
}

interface IMeasureResponse {
  address: string;
  geo: IGeo;
  summary: ISummary;
  lineItems: ILineItems;
  estimate: IEstimate;
  elapsed: string;
  fallback?: string;
}

interface ILinearFootageItem {
  label: string;
  value: number;
}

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

  @ViewChild('addressInput')
  public set addressInputRef(elementRef: ElementRef<HTMLInputElement>) {
    if (elementRef) {
      this._initAutocomplete(elementRef.nativeElement);
    }
  }

  public address = '';
  public emailTo = '';
  public mapError = false;

  public readonly loading = signal(false);
  public readonly errorMessage = signal('');
  public readonly result = signal<IMeasureResponse | null>(null);
  public readonly showEmailInput = signal(false);
  public readonly sendingEmail = signal(false);
  public readonly emailSent = signal(false);
  public readonly emailError = signal('');
  public readonly animatedSqft = signal(0);
  public readonly animatedTotal = signal(0);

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
        this.address = place.formatted_address;
      }
    });
  }

  public measure(): void {
    if (!this.address.trim() || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.result.set(null);
    this.mapError = false;

    this._http.post<IMeasureResponse>('/api/measure', { address: this.address }).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.result.set(response);
        this._animateCounters(response);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.error || 'Failed to measure roof. Please try again.');
      },
    });
  }

  public reset(): void {
    this.result.set(null);
    this.errorMessage.set('');
    this.showEmailInput.set(false);
    this.emailSent.set(false);
    this.emailError.set('');
    this.animatedSqft.set(0);
    this.animatedTotal.set(0);
    this.mapError = false;
  }

  public sendEmail(): void {
    if (!this.emailTo.trim() || this.sendingEmail()) {
      return;
    }

    const response = this.result()!;
    this.sendingEmail.set(true);
    this.emailError.set('');
    this.emailSent.set(false);

    this._http.post('/api/email', {
      to: this.emailTo,
      address: response.address,
      summary: response.summary,
      lineItems: response.lineItems,
      estimate: response.estimate,
    }).subscribe({
      next: () => {
        this.sendingEmail.set(false);
        this.emailSent.set(true);
        this.showEmailInput.set(false);
      },
      error: (err) => {
        this.sendingEmail.set(false);
        this.emailError.set(err.error?.error || 'Failed to send email. Please try again.');
      },
    });
  }

  public getStaticMapUrl(): string {
    const { lat, lng } = this.result()!.geo;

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
    const lineItems = this.result()!.lineItems;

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

      this.animatedSqft.set(Math.round(eased * targetSqft));
      this.animatedTotal.set(Math.round(eased * targetTotal));

      if (elapsed < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  }
}
