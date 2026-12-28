import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';
import { IMeasureResponse, ISegment } from './app.interfaces';
import { RoofOverlayHelper } from './roofOverlay.helper';

const center = { latitude: 40, longitude: -111 };

const buildSegment = (areaSqft: number, azimuthDeg: number): ISegment => ({
  areaSqft,
  groundSqft: areaSqft,
  pitchDeg: 20,
  azimuthDeg,
  center,
  boundingBox: { sw: center, ne: center },
});

const buildResponse = (): IMeasureResponse => ({
  address: '1 Sample St',
  geo: { lat: 40, lng: -111, formattedAddress: '1 Sample St' },
  summary: {
    totalAreaSqft: 300,
    totalGroundSqft: 280,
    avgPitchDeg: 20,
    pitchRatio: '4.4:12',
    qualityUsed: 'HIGH',
    segments: [buildSegment(100, 0), buildSegment(200, 180)],
  },
  lineItems: { eaves: 1, rakes: 2, ridge: 3, valley: 4 },
  estimate: { lines: [], subtotal: 100, tax: 7, total: 107 },
  satelliteImage: { dataUrl: 'data:image/jpeg;base64,', center, zoom: 20, width: 640, height: 360 },
  elapsed: '1.0',
});

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  describe('measure()', () => {
    it('shows the measured roof with the largest slope first', () => {
      const fixture = TestBed.createComponent(App);
      fixture.componentInstance.tryExample('1 Sample St');
      const request = TestBed.inject(HttpTestingController).expectOne('/api/measure');
      request.flush(buildResponse());
      fixture.detectChanges();

      expect(request.request.body).toEqual({ address: '1 Sample St' });
      expect(fixture.componentInstance.sortedSegments()[0].areaSqft).toBe(200);
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('solar data from Google');
    });

    it('shows the message from the server when a limit is reached', () => {
      const fixture = TestBed.createComponent(App);
      fixture.componentInstance.tryExample('1 Sample St');
      TestBed.inject(HttpTestingController)
        .expectOne('/api/measure')
        .flush({ error: 'Come back tomorrow.' }, { status: 429, statusText: 'Too Many Requests' });
      fixture.detectChanges();

      expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent).toContain('Come back tomorrow.');
    });
  });
});

describe('RoofOverlayHelper', () => {
  describe('getDirection()', () => {
    it('maps compass degrees to a direction', () => {
      expect([0, 359, 45, 134, 180, 270, 314].map(degrees => RoofOverlayHelper.getDirection(degrees))).toEqual([
        'North', 'North', 'East', 'East', 'South', 'West', 'West',
      ]);
    });
  });

  describe('getMarkers()', () => {
    const image = { dataUrl: '', center, zoom: 20, width: 640, height: 360 };

    it('places a slope at the image center in the middle', () => {
      const [marker] = RoofOverlayHelper.getMarkers([buildSegment(100, 0)], image);

      expect(marker.xPercent).toBeCloseTo(50);
      expect(marker.yPercent).toBeCloseTo(50);
    });

    it('places a slope to the northeast up and to the right, and drops slopes outside the image', () => {
      const northeast = { ...buildSegment(100, 0), center: { latitude: 40.0001, longitude: -110.9999 } };
      const farAway = { ...buildSegment(50, 0), center: { latitude: 40.1, longitude: -111 } };
      const markers = RoofOverlayHelper.getMarkers([northeast, farAway], image);

      expect(markers.length).toBe(1);
      expect(markers[0].xPercent).toBeGreaterThan(50);
      expect(markers[0].yPercent).toBeLessThan(50);
    });
  });
});
