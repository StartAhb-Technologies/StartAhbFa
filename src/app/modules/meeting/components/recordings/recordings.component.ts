import {
  Component,
  OnInit,
  OnDestroy
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { environment } from 'src/environments/environment';


interface Recording {

  id: number;

  meetingId: string;

  title?: string | null;

  fileName?: string | null;

  startedAt?: string | null;

  endedAt?: string | null;

  createdAt?: string | null;

  size?: number | null;

}


interface LocalMeeting {

  meetingId: string;

  title: string;

}


@Component({
  selector: 'app-recordings',

  standalone: true,

  imports: [
    CommonModule,
    MatIconModule
  ],

  templateUrl: './recordings.component.html',

  styleUrl: './recordings.component.scss'
})


export class RecordingsComponent
  implements OnInit, OnDestroy {


  recordings: Recording[] = [];

  // Active recordings tab
  activeTab: 'all' | 'saved' = 'all';

  // Keep deleted recordings hidden
  // even after refresh/page reload.
  deletedRecordingIds: number[] = [];

  loading = false;

  errorMessage = '';

  selectedRecording: Recording | null = null;

  showDeletePopup = false;

  recordingToDelete: Recording | null = null;

  deletePopupTitle = '';

  selectedVideoUrl:
    string | null = null;

  thumbnailUrls: Record<number, string> = {};

  videoLoading = false;

  videoError = '';

  // Saved recordings are kept in localStorage
  savedRecordingIds: number[] = [];

  private videoObjectUrl:
    string | null = null;

  private subscriptions =
    new Subscription();


  private readonly recordingsUrl =
    `${environment.meetingBaseUrl}/api/recordings`;


  constructor(
    private http: HttpClient
  ) {}


  // =====================================================
  // INITIALIZE
  // =====================================================

  ngOnInit(): void {

    this.loadSavedRecordings();

    this.loadDeletedRecordings();

    this.loadRecordings();

  }


  // =====================================================
  // LOAD SAVED RECORDINGS
  // =====================================================

  private loadSavedRecordings(): void {

    try {

      const saved =
        localStorage.getItem(
          'savedRecordingIds'
        );

      this.savedRecordingIds =
        saved ? JSON.parse(saved) : [];

      if (
        !Array.isArray(
          this.savedRecordingIds
        )
      ) {

        this.savedRecordingIds = [];

      }

    } catch (error) {

      console.error(
        'Unable to load saved recordings:',
        error
      );

      this.savedRecordingIds = [];

    }

  }


  // =====================================================
  // LOAD DELETED RECORDINGS
  // =====================================================

  private loadDeletedRecordings(): void {

    try {

      const deleted =
        localStorage.getItem(
          'deletedRecordingIds'
        );

      this.deletedRecordingIds =
        deleted ? JSON.parse(deleted) : [];

      if (
        !Array.isArray(
          this.deletedRecordingIds
        )
      ) {

        this.deletedRecordingIds = [];

      }

    } catch (error) {

      console.error(
        'Unable to load deleted recordings:',
        error
      );

      this.deletedRecordingIds = [];

    }

  }


  // =====================================================
  // LOAD RECORDINGS
  // =====================================================

  loadRecordings(): void {

    this.loading = true;

    this.errorMessage = '';

    this.http
      .get<Recording[]>(
        `${this.recordingsUrl}/host`
      )
      .subscribe({

        next: (response) => {

          this.recordings =
            (response || [])

              // -----------------------------------------
              // REMOVE LOCALLY DELETED RECORDINGS
              // -----------------------------------------

              .filter(
                recording =>
                  !this.deletedRecordingIds.includes(
                    recording.id
                  )
              )

              // -----------------------------------------
              // SET CORRECT TITLE
              // -----------------------------------------

              .map(
                recording => ({

                  ...recording,

                  /*
                   * IMPORTANT:
                   *
                   * Do NOT blindly trust
                   * "Meeting Recording".
                   *
                   * First try to find the real
                   * meeting title using meetingId.
                   */

                  title:
                    this.resolveRecordingTitle(
                      recording
                    )

                })
              );


          this.loading = false;


          // -----------------------------------------
          // GET ACTUAL FILE SIZE
          // -----------------------------------------

          this.loadFileSizes();
          this.loadThumbnailUrls();

        },


        error: (error) => {

          console.error(
            'Unable to load recordings:',
            error
          );

          this.errorMessage =
            'Unable to load recordings.';

          this.loading = false;

        }

      });

  }


  // =====================================================
  // RESOLVE RECORDING TITLE
  // =====================================================

  private resolveRecordingTitle(
    recording: Recording
  ): string {

    /*
     * STEP 1
     *
     * Try to get the original meeting title
     * using meetingId.
     */

    const meetingTitle =
      this.getMeetingTitle(
        recording.meetingId
      );


    /*
     * If localStorage contains the actual
     * meeting title, use it.
     */

    if (
      meetingTitle &&
      meetingTitle !== 'Meeting Recording'
    ) {

      return meetingTitle;

    }


    /*
     * STEP 2
     *
     * Use backend recording title only if
     * it is a real title.
     *
     * Ignore generic titles.
     */

    const backendTitle =
      recording.title?.trim();


    if (
      backendTitle &&
      !this.isGenericRecordingTitle(
        backendTitle
      )
    ) {

      return backendTitle;

    }


    /*
     * STEP 3
     *
     * Last fallback.
     */

    return 'Meeting Recording';

  }


  // =====================================================
  // CHECK GENERIC RECORDING TITLE
  // =====================================================

  private isGenericRecordingTitle(
    title: string
  ): boolean {

    const normalized =
      title
        .trim()
        .toLowerCase();


    return (

      normalized ===
      'meeting recording'

      ||

      normalized ===
      'recording'

      ||

      normalized ===
      'recorded meeting'

      ||

      normalized ===
      'untitled meeting'

      ||

      normalized ===
      'instant meeting'

    );

  }


  // =====================================================
  // GET MEETING TITLE
  // =====================================================

  private getMeetingTitle(
    meetingId: string
  ): string {

    try {

      if (!meetingId) {

        return 'Meeting Recording';

      }


      const stored =
        localStorage.getItem(
          'scheduledMeetings'
        );


      if (!stored) {

        return 'Meeting Recording';

      }


      const meetings:
        LocalMeeting[] =
        JSON.parse(stored);


      if (
        !Array.isArray(
          meetings
        )
      ) {

        return 'Meeting Recording';

      }


      /*
       * Compare meeting IDs safely.
       */

      const normalizedMeetingId =
        String(
          meetingId
        )
          .trim()
          .toLowerCase();


      const meeting =
        meetings.find(
          item => {

            if (!item) {

              return false;

            }


            const storedMeetingId =
              String(
                item.meetingId ?? ''
              )
                .trim()
                .toLowerCase();


            return (
              storedMeetingId ===
              normalizedMeetingId
            );

          }
        );


      /*
       * Return the real meeting title.
       */

      if (
        meeting?.title &&
        String(
          meeting.title
        ).trim()
      ) {

        const title =
          String(
            meeting.title
          ).trim();


        if (
          !this.isGenericRecordingTitle(
            title
          )
        ) {

          return title;

        }

      }


      return 'Meeting Recording';

    } catch (error) {

      console.error(
        'Unable to get meeting title:',
        error
      );

      return 'Meeting Recording';

    }

  }


  // =====================================================
  // LOAD FILE SIZES
  // =====================================================

  private loadFileSizes(): void {

    this.recordings.forEach(
      (recording) => {

        this.http
          .get(
            `${this.recordingsUrl}/${recording.id}/file`,
            {
              responseType: 'blob'
            }
          )
          .subscribe({

            next: (blob: Blob) => {

              /*
               * Use actual file size.
               */

              recording.size =
                blob.size;

            },


            error: (error) => {

              console.error(
                `Unable to get size for recording ${recording.id}`,
                error
              );

              recording.size = null;

            }

          });

      }
    );

  }


  // LOAD VIDEO THUMBNAILS
  //
  // Use the recording file as the preview source. The template then
  // seeks to a useful frame instead of showing frame 0, which can be
  // black while camera/screen sharing is initializing.
  loadThumbnailUrls(): void {
    this.recordings.forEach((recording) => {
      if (this.thumbnailUrls[recording.id]) {
        return;
      }

      this.subscriptions.add(
        this.http.get(
          `${this.recordingsUrl}/${recording.id}/file`,
          {
            responseType: 'blob'
          }
        ).subscribe({
          next: (blob: Blob) => {
            if (!blob || blob.size === 0) {
              return;
            }

            this.thumbnailUrls[recording.id] =
              URL.createObjectURL(blob);
          },
          error: (error) => {
            console.error(
              `Unable to load thumbnail for recording ${recording.id}`,
              error
            );
          }
        })
      );
    });
  }

  /**
   * Seek the thumbnail video away from frame 0.
   * A one-second frame is preferred because some recordings start
   * with a black frame before the camera/screen-share stream is ready.
   */
  prepareThumbnail(event: Event): void {
    const video = event.target as HTMLVideoElement;

    video.pause();

    if (!video.duration || !isFinite(video.duration)) {
      return;
    }

    const thumbnailTime =
      video.duration > 1
        ? 1
        : Math.max(0.1, video.duration / 2);

    if (Math.abs(video.currentTime - thumbnailTime) > 0.05) {
      video.currentTime = thumbnailTime;
    }
  }

  /** Keep the thumbnail paused on the selected frame. */
  finishThumbnail(event: Event): void {
    const video = event.target as HTMLVideoElement;
    video.pause();
  }

  // =====================================================
  // WATCH RECORDING
  // =====================================================

  watchRecording(
    recording: Recording
  ): void {

    /*
     * Close previously opened video.
     */

    this.closeVideo();


    this.selectedRecording =
      recording;

    this.videoLoading = true;

    this.videoError = '';


    console.log(
      'Opening recording:',
      recording.id
    );


    const request =
      this.http.get(
        `${this.recordingsUrl}/${recording.id}/file`,
        {
          responseType: 'blob'
        }
      );


    this.subscriptions.add(

      request.subscribe({

        next: (blob: Blob) => {

          console.log(
            'Recording response:',
            {
              size: blob.size,
              type: blob.type
            }
          );


          /*
           * Check empty file.
           */

          if (
            !blob ||
            blob.size === 0
          ) {

            this.videoError =
              'The recording file is empty.';

            this.videoLoading = false;

            return;

          }


          /*
           * Save actual file size.
           */

          recording.size =
            blob.size;


          /*
           * Create browser playable URL.
           */

          this.videoObjectUrl =
            URL.createObjectURL(blob);


          this.selectedVideoUrl =
            this.videoObjectUrl;


          this.videoLoading = false;

        },


        error: (error) => {

          console.error(
            'Recording video request failed:',
            error
          );


          this.videoLoading = false;


          /*
           * Show useful frontend error.
           */

          if (
            error.status === 401
          ) {

            this.videoError =
              'You are not authorized to watch this recording.';

          }

          else if (
            error.status === 403
          ) {

            this.videoError =
              'You do not have permission to watch this recording.';

          }

          else if (
            error.status === 404
          ) {

            this.videoError =
              'Recording file was not found.';

          }

          else {

            this.videoError =
              'Unable to open the recording.';

          }

        }

      })

    );

  }


  // =====================================================
  // CLOSE VIDEO
  // =====================================================

  closeVideo(): void {

    if (this.videoObjectUrl) {

      URL.revokeObjectURL(
        this.videoObjectUrl
      );

      this.videoObjectUrl = null;

    }


    this.selectedVideoUrl = null;

    this.selectedRecording = null;

    this.videoLoading = false;

    this.videoError = '';

  }


  // =====================================================
  // TITLE
  // =====================================================

  getRecordingTitle(
    recording: Recording
  ): string {

    /*
     * Always resolve the title through
     * the same title logic.
     */

    return this.resolveRecordingTitle(
      recording
    );

  }


  // =====================================================
  // DATE
  // =====================================================

  getRecordedDate(
    recording: Recording
  ): string {

    const value =
      recording.startedAt
      ||
      recording.createdAt;


    if (!value) {

      return '-';

    }


    const date =
      new Date(value);


    if (
      isNaN(
        date.getTime()
      )
    ) {

      return '-';

    }


    return date.toLocaleDateString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    );

  }


  // =====================================================
  // TIME
  // =====================================================

  getRecordedTime(
    recording: Recording
  ): string {

    const value =
      recording.startedAt
      ||
      recording.createdAt;


    if (!value) {

      return '-';

    }


    const date =
      new Date(value);


    if (
      isNaN(
        date.getTime()
      )
    ) {

      return '-';

    }


    return date.toLocaleTimeString(
      'en-IN',
      {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }
    );

  }


  // =====================================================
  // DURATION
  // =====================================================

  getDuration(
    recording: Recording
  ): string {

    if (
      !recording.startedAt ||
      !recording.endedAt
    ) {

      return '--:--';

    }


    const start =
      new Date(
        recording.startedAt
      ).getTime();


    const end =
      new Date(
        recording.endedAt
      ).getTime();


    if (
      isNaN(start) ||
      isNaN(end)
    ) {

      return '--:--';

    }


    const totalSeconds =
      Math.max(
        0,
        Math.floor(
          (end - start) / 1000
        )
      );


    const minutes =
      Math.floor(
        totalSeconds / 60
      );


    const seconds =
      totalSeconds % 60;


    return `${minutes}:${seconds
      .toString()
      .padStart(2, '0')}`;

  }


  // =====================================================
  // FILE SIZE
  // =====================================================

  getFileSize(
    recording: Recording
  ): string {

    if (
      recording.size === null ||
      recording.size === undefined
    ) {

      return 'Loading...';

    }


    if (
      recording.size === 0
    ) {

      return '0 KB';

    }


    const mb =
      recording.size /
      (1024 * 1024);


    if (
      mb >= 1
    ) {

      return `${mb.toFixed(2)} MB`;

    }


    const kb =
      recording.size /
      1024;


    return `${kb.toFixed(1)} KB`;

  }


  // =====================================================
  // VISIBLE RECORDINGS
  // =====================================================

  get visibleRecordings(): Recording[] {

    if (
      this.activeTab === 'saved'
    ) {

      return this.recordings.filter(
        recording =>
          this.savedRecordingIds.includes(
            recording.id
          )
      );

    }


    return this.recordings;

  }


  // =====================================================
  // SAVE / UNSAVE
  // =====================================================

  isSaved(
    recording: Recording
  ): boolean {

    return this.savedRecordingIds.includes(
      recording.id
    );

  }


  toggleSave(
    recording: Recording
  ): void {

    const index =
      this.savedRecordingIds.indexOf(
        recording.id
      );


    if (
      index >= 0
    ) {

      this.savedRecordingIds.splice(
        index,
        1
      );

    }

    else {

      this.savedRecordingIds.push(
        recording.id
      );

    }


    localStorage.setItem(
      'savedRecordingIds',
      JSON.stringify(
        this.savedRecordingIds
      )
    );

  }


  // =====================================================
  // DELETE RECORDING
  // =====================================================

  deleteRecording(recording: Recording): void {
    this.recordingToDelete = recording;
    this.deletePopupTitle = this.getRecordingTitle(recording);
    this.showDeletePopup = true;
  }

  // Cancel delete
  cancelDelete(): void {
    this.showDeletePopup = false;
    this.recordingToDelete = null;
    this.deletePopupTitle = '';
  }

  // Confirm delete
  confirmDelete(): void {
    if (!this.recordingToDelete) {
      return;
    }

    const recording = this.recordingToDelete;

    this.recordings = this.recordings.filter(
      item => item.id !== recording.id
    );

    if (!this.deletedRecordingIds.includes(recording.id)) {
      this.deletedRecordingIds.push(recording.id);
    }

    localStorage.setItem(
      'deletedRecordingIds',
      JSON.stringify(this.deletedRecordingIds)
    );

    this.savedRecordingIds = this.savedRecordingIds.filter(
      id => id !== recording.id
    );

    localStorage.setItem(
      'savedRecordingIds',
      JSON.stringify(this.savedRecordingIds)
    );

    if (this.selectedRecording?.id === recording.id) {
      this.closeVideo();
    }

    this.showDeletePopup = false;
    this.recordingToDelete = null;
    this.deletePopupTitle = '';
    this.errorMessage = '';
  }

  // =====================================================
  // REFRESH
  // =====================================================

  refreshRecordings(): void {

    this.errorMessage = '';

    this.loadRecordings();

  }


  // =====================================================
  // DESTROY
  // =====================================================

  ngOnDestroy(): void {
    this.closeVideo();

    Object.values(this.thumbnailUrls).forEach((url) => {
      URL.revokeObjectURL(url);
    });

    this.subscriptions.unsubscribe();
  }

}