export const supportedAudioGlobs = "**/*.{mp3,mp4,m4b,wav,flac,m4a,aac,ogg}";

export const trackNumberReg = /^\d{1,2}(?:\/\d{1,2})?$/

export const Errors = Object.freeze({
  VALIDATION_ERROR: {
    code: 1000,
    message: "Invalid request data."
  },
  // 1xxx: Library Scanning & Metadata
  SCAN_FAILED: {
    code: 1001,
    message: 'Library scan encountered an unexpected error',
    userMessage: 'Could not finish scanning your music library.'
  },
  SCAN_ALREADY_RUNNING: {
    code: 1002,
    message: 'A library scan is already in progress',
    userMessage: 'A library scan is already running.'
  },
  SCAN_PATH_NOT_FOUND: {
    code: 1003,
    message: 'Target media directory does not exist',
    userMessage: 'Music folder could not be found.'
  },
});
