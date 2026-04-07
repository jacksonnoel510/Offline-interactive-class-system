/* eslint-disable no-unused-vars, no-var, max-len */
/* eslint sort-keys: ["error", "asc", {"caseSensitive": false}] */

/**
 * Custom Interface Configuration for My Video Conference Platform
 */

var interfaceConfig = {
    // ==================== BRANDING & IDENTITY ====================
    APP_NAME: 'OICS',
    NATIVE_APP_NAME: 'OICS',
    PROVIDER_NAME: 'OICS',

    // ==================== LOGOS & WATERMARKS ====================
    DEFAULT_LOGO_URL: 'images/my-logo.svg',
    DEFAULT_WELCOME_PAGE_LOGO_URL: 'images/welcome-logo.svg',
    POLICY_LOGO: null,

    // Remove all Jitsi branding
    SHOW_BRAND_WATERMARK: false,
    SHOW_JITSI_WATERMARK: false,
    SHOW_POWERED_BY: false,
    BRAND_WATERMARK_LINK: '',
    JITSI_WATERMARK_LINK: '',

    // ==================== WELCOME / PRE-JOIN PAGE ====================
    // Pre-join page settings
    PREJOIN_PAGE_ENABLED: true,
    SHOW_PREJOIN_HEADER: true,
    SHOW_PREJOIN_CONTROLS: true,
    SHOW_PREJOIN_DISPLAY_NAME: true,

    // Welcome page customization
    DISPLAY_WELCOME_FOOTER: false,
    DISPLAY_WELCOME_PAGE_CONTENT: true,
    DISPLAY_WELCOME_PAGE_ADDITIONAL_CARD: false,
    DISPLAY_WELCOME_PAGE_TOOLBAR_ADDITIONAL_CONTENT: false,
    GENERATE_ROOMNAMES_ON_WELCOME_PAGE: false,

    // Colors and backgrounds
    DEFAULT_BACKGROUND: '#1a237e', // Dark blue background
    AUDIO_LEVEL_PRIMARY_COLOR: 'rgba(76, 175, 80, 0.6)', // Green
    AUDIO_LEVEL_SECONDARY_COLOR: 'rgba(76, 175, 80, 0.3)',

    // ==================== TOOLBAR & CONTROLS ====================
    // Custom toolbar buttons (educational focus)
    TOOLBAR_BUTTONS: [
        'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
        'hangup', 'chat', 'recording', 'settings', 'raisehand',
        'videoquality', 'filmstrip', 'invite', 'stats', 'shortcuts',
        'tileview', 'download', 'help', 'security', 'whiteboard',
        'etherpad', 'sharedvideo', 'mute-everyone', 'mute-video-everyone'
    ],

    // Settings sections
    SETTINGS_SECTIONS: ['devices', 'language', 'moderator', 'profile'],

    // Filmstrip
    VERTICAL_FILMSTRIP: true,
    FILM_STRIP_MAX_HEIGHT: 100,
    LOCAL_THUMBNAIL_RATIO: 16 / 9,
    REMOTE_THUMBNAIL_RATIO: 1,

    // Video layout
    VIDEO_LAYOUT_FIT: 'both',
    VIDEO_QUALITY_LABEL_DISABLED: true,
    MAXIMUM_ZOOMING_COEFFICIENT: 1.3,

    // ==================== NOTIFICATIONS & UI ELEMENTS ====================
    // Enable notifications for classroom events
    DISABLE_JOIN_LEAVE_NOTIFICATIONS: false,
    // Enable presence status for classroom monitoring
    DISABLE_PRESENCE_STATUS: false,
    DISABLE_DOMINANT_SPEAKER_INDICATOR: false,

    // Transcription - enable subtitles for accessibility
    DISABLE_TRANSCRIPTION_SUBTITLES: false,

    // Video background
    DISABLE_VIDEO_BACKGROUND: false,

    // ==================== FEATURE TOGGLES ====================
    // Auto-pin latest screen share
    AUTO_PIN_LATEST_SCREEN_SHARE: 'remote-only',

    // Mobile app promotion
    MOBILE_APP_PROMO: false,

    // Dial out feature
    ENABLE_DIAL_OUT: true,

    // Recent meetings list
    RECENT_LIST_ENABLED: false,

    // Language detection
    LANG_DETECTION: true,

    // Close page hints
    CLOSE_PAGE_GUEST_HINT: false,
    SHOW_PROMOTIONAL_CLOSE_PAGE: false,

    // ==================== BROWSER SUPPORT ====================
    OPTIMAL_BROWSERS: ['chrome', 'chromium', 'firefox', 'safari'],
    UNSUPPORTED_BROWSERS: [],

    // Chrome extension banner
    SHOW_CHROME_EXTENSION_BANNER: false,

    // ==================== CUSTOM CONFIGURATIONS ====================
    // Tile view columns
    TILE_VIEW_MAX_COLUMNS: 5,

    // Hide invite button when alone
    HIDE_INVITE_MORE_HEADER: false,

    // Support URL
    SUPPORT_URL: 'https://yourcompany.com/support',

    // Sharing features (customize as needed)
    // SHARING_FEATURES: ['email', 'url', 'dial-in', 'embed'],

    // ==================== EXPERIMENTAL FEATURES ====================
    // Custom background blur options
    // VIDEO_BACKGROUND_BLUR_LEVEL: 10,

    // Custom layouts
    // ENABLE_CUSTOM_LAYOUTS: true,

    // ==================== DEPRECATED SETTINGS (KEPT FOR COMPATIBILITY) ====================
    // These are moved to config.js but kept here for reference

    /**
     * Specify URL for downloading ios mobile app.
     */
    // MOBILE_DOWNLOAD_LINK_IOS: 'https://apps.apple.com/app/idYOUR_APP_ID',

    /**
     * Specify custom URL for downloading android mobile app.
     */
    // MOBILE_DOWNLOAD_LINK_ANDROID: 'https://play.google.com/store/apps/details?id=com.yourcompany.app',

    /**
     * Specify mobile app scheme for opening the app from the mobile browser.
     */
    // APP_SCHEME: 'yourconferenceapp',

    /**
     * Hide the logo on the deep linking pages.
     */
    // HIDE_DEEP_LINKING_LOGO: true,

    /**
     * Specify the Android app package name.
     */
    // ANDROID_APP_PACKAGE: 'com.yourcompany.app',

    /**
     * Specify custom URL for downloading f droid app.
     */
    // MOBILE_DOWNLOAD_LINK_F_DROID: 'https://f-droid.org/packages/com.yourcompany.app/',

    // Connection indicators moved to config.js
    // CONNECTION_INDICATOR_AUTO_HIDE_ENABLED: true,
    // CONNECTION_INDICATOR_AUTO_HIDE_TIMEOUT: 5000,
    // CONNECTION_INDICATOR_DISABLED: false,

    // Please use disableModeratorIndicator from config.js
    // DISABLE_FOCUS_INDICATOR: false,

    // Please use defaultLocalDisplayName from config.js
    // DEFAULT_LOCAL_DISPLAY_NAME: 'Participant',

    // Please use defaultRemoteDisplayName from config.js
    // DEFAULT_REMOTE_DISPLAY_NAME: 'Guest',

    // Moved to config.js as `toolbarConfig.initialTimeout`.
    // INITIAL_TOOLBAR_TIMEOUT: 15000,

    // Please use `liveStreaming.helpLink` from config.js
    // LIVE_STREAMING_HELP_LINK: 'https://yourcompany.com/live-streaming-guide',

    // Moved to config.js as `toolbarConfig.alwaysVisible`.
    // TOOLBAR_ALWAYS_VISIBLE: false,

    // Moved to config.js as `toolbarConfig.timeout`.
    // TOOLBAR_TIMEOUT: 3000,

    // Allow all above example options to include a trailing comma and
    // prevent fear when commenting out the last value.
    makeJsonParserHappy: 'even if last key had a trailing comma'

    // No configuration value should follow this line.
};

/* eslint-enable no-unused-vars, no-var, max-len */