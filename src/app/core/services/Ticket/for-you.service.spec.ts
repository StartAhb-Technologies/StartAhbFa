import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import {
  ForYouService,
  ForYouFilter
} from './for-you.service';

describe('ForYouService', () => {

  let service: ForYouService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        ForYouService
      ]
    });

    service = TestBed.inject(ForYouService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get For You data with RECOMMENDED filter', () => {
    service.getForYou(ForYouFilter.RECOMMENDED).subscribe(response => {
      expect(response).toBeTruthy();
      expect(response.activities).toEqual([]);
      expect(response.olderActivities).toEqual([]);
      expect(response.recommendedSpaces).toEqual([]);
      expect(response.assignedToMeCount).toBe(0);
      expect(response.selectedFilter).toBe('RECOMMENDED');
    });

    const request = httpMock.expectOne(
      request =>
        request.url === 'http://localhost:8083/api/for-you' &&
        request.params.get('filter') === 'RECOMMENDED'
    );

    expect(request.request.method).toBe('GET');

    request.flush({
      activities: [],
      olderActivities: [],
      recommendedSpaces: [],
      assignedToMeCount: 0,
      selectedFilter: 'RECOMMENDED'
    });
  });

  it('should get For You data with ASSIGNED_TO_ME filter', () => {
    service.getForYou(ForYouFilter.ASSIGNED_TO_ME).subscribe(response => {
      expect(response).toBeTruthy();
      expect(response.selectedFilter).toBe('ASSIGNED_TO_ME');
    });

    const request = httpMock.expectOne(
      request =>
        request.url === 'http://localhost:8083/api/for-you' &&
        request.params.get('filter') === 'ASSIGNED_TO_ME'
    );

    expect(request.request.method).toBe('GET');

    request.flush({
      activities: [],
      olderActivities: [],
      recommendedSpaces: [],
      assignedToMeCount: 0,
      selectedFilter: 'ASSIGNED_TO_ME'
    });
  });

  it('should get For You data with STARRED filter', () => {
    service.getForYou(ForYouFilter.STARRED).subscribe(response => {
      expect(response).toBeTruthy();
      expect(response.selectedFilter).toBe('STARRED');
    });

    const request = httpMock.expectOne(
      request =>
        request.url === 'http://localhost:8083/api/for-you' &&
        request.params.get('filter') === 'STARRED'
    );

    expect(request.request.method).toBe('GET');

    request.flush({
      activities: [],
      olderActivities: [],
      recommendedSpaces: [],
      assignedToMeCount: 0,
      selectedFilter: 'STARRED'
    });
  });

  it('should get For You data with VIEWED filter', () => {
    service.getForYou(ForYouFilter.VIEWED).subscribe(response => {
      expect(response).toBeTruthy();
      expect(response.selectedFilter).toBe('VIEWED');
    });

    const request = httpMock.expectOne(
      request =>
        request.url === 'http://localhost:8083/api/for-you' &&
        request.params.get('filter') === 'VIEWED'
    );

    expect(request.request.method).toBe('GET');

    request.flush({
      activities: [],
      olderActivities: [],
      recommendedSpaces: [],
      assignedToMeCount: 0,
      selectedFilter: 'VIEWED'
    });
  });

  it('should get For You data with WORKED_ON filter', () => {
    service.getForYou(ForYouFilter.WORKED_ON).subscribe(response => {
      expect(response).toBeTruthy();
      expect(response.selectedFilter).toBe('WORKED_ON');
    });

    const request = httpMock.expectOne(
      request =>
        request.url === 'http://localhost:8083/api/for-you' &&
        request.params.get('filter') === 'WORKED_ON'
    );

    expect(request.request.method).toBe('GET');

    request.flush({
      activities: [],
      olderActivities: [],
      recommendedSpaces: [],
      assignedToMeCount: 0,
      selectedFilter: 'WORKED_ON'
    });
  });

  it('should get For You data with MY_AGENT_SESSIONS filter', () => {
    service.getForYou(ForYouFilter.MY_AGENT_SESSIONS).subscribe(response => {
      expect(response).toBeTruthy();
      expect(response.selectedFilter).toBe('MY_AGENT_SESSIONS');
    });

    const request = httpMock.expectOne(
      request =>
        request.url === 'http://localhost:8083/api/for-you' &&
        request.params.get('filter') === 'MY_AGENT_SESSIONS'
    );

    expect(request.request.method).toBe('GET');

    request.flush({
      activities: [],
      olderActivities: [],
      recommendedSpaces: [],
      assignedToMeCount: 0,
      selectedFilter: 'MY_AGENT_SESSIONS'
    });
  });

  it('should mark a task as viewed', () => {
    const taskId = 101;

    service.markTaskViewed(taskId).subscribe();

    const request = httpMock.expectOne(
      `http://localhost:8083/api/for-you/tasks/${taskId}/view`
    );

    expect(request.request.method).toBe('POST');

    request.flush(null);
  });

  it('should update task starred status to true', () => {
    const taskId = 101;

    service.updateStarred(taskId, true).subscribe();

    const request = httpMock.expectOne(
      request =>
        request.url ===
          `http://localhost:8083/api/for-you/tasks/${taskId}/star` &&
        request.params.get('starred') === 'true'
    );

    expect(request.request.method).toBe('PATCH');

    request.flush(null);
  });

  it('should update task starred status to false', () => {
    const taskId = 101;

    service.updateStarred(taskId, false).subscribe();

    const request = httpMock.expectOne(
      request =>
        request.url ===
          `http://localhost:8083/api/for-you/tasks/${taskId}/star` &&
        request.params.get('starred') === 'false'
    );

    expect(request.request.method).toBe('PATCH');

    request.flush(null);
  });

  it('should mark a task as worked on', () => {
    const taskId = 101;

    service.markTaskWorkedOn(taskId).subscribe();

    const request = httpMock.expectOne(
      `http://localhost:8083/api/for-you/tasks/${taskId}/worked-on`
    );

    expect(request.request.method).toBe('POST');

    request.flush(null);
  });

});