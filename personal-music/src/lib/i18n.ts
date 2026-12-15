export type Language = "en" | "km";

export interface Translations {
  // Brand & Nav
  brandSubtitle: string;
  navHome: string;
  navSearch: string;
  navLibrary: string;
  navFavorites: string;
  navPlaylists: string;
  uploadSong: string;
  managePlaylists: string;
  createFirstPlaylist: string;
  newPlaylist: string;
  newShort: string;
  open: string;

  // Greetings
  goodMorning: string;
  goodAfternoon: string;
  goodEvening: string;
  welcomeBack: string;

  // Common counts & labels
  songSingular: string;
  songPlural: string;
  trackSingular: string;
  trackPlural: string;
  playlistSingular: string;
  playlistPlural: string;
  cancel: string;
  confirm: string;
  deleteConfirm: string;
  add: string;
  create: string;
  saveChanges: string;
  saving: string;
  uploading: string;
  play: string;
  playAll: string;
  shuffle: string;
  shuffleMix: string;
  retryConnection: string;

  // Home
  heroSubtitle: (songs: number, playlists: number) => string;
  emptyLibraryTitle: string;
  emptyLibraryDesc: string;
  backendErrorTitle: string;
  backendErrorDesc: (error: string) => string;
  recentlyPlayed: string;
  allTracks: string;
  featuredAlbums: string;
  browseLibrary: string;
  recommendedSongs: string;
  popularArtists: string;
  explore: string;
  musicCategories: string;

  // Library
  yourCollection: string;
  musicLibrary: string;
  searchLibraryPlaceholder: string;
  allCategories: string;
  sortRecent: string;
  sortTitleAsc: string;
  sortTitleDesc: string;
  sortArtistAsc: string;
  noMatchingSongs: string;
  noMatchingSongsDesc: string;
  resetFilters: string;
  yourPlaylists: string;
  artistFilterLabel: string;
  albumFilterLabel: string;

  // Favorites
  collection: string;
  favoriteSongs: string;
  playFavorites: string;
  noFavoritesTitle: string;
  noFavoritesDesc: string;

  // Playlists
  curatedMixes: string;
  playlistsSubtitle: (count: number) => string;
  noPlaylistsTitle: string;
  noPlaylistsDesc: string;
  createPlaylist: string;
  playlistNotFound: string;
  playlistNotFoundDesc: string;
  backToPlaylists: string;
  allPlaylists: string;
  playlistLabel: string;
  deletePlaylist: string;
  playlistEmptyTitle: string;
  playlistEmptyDesc: string;
  addSongsToPlaylist: string;
  addSongsToPlaylistDesc: string;
  findSongsPlaceholder: string;
  noAvailableSongsSearch: string;
  allSongsAlreadyInPlaylist: string;

  // Search
  searchTitle: string;
  searchSubtitle: string;
  searchPlaceholder: string;
  browseCategories: string;
  artistsInLibrary: string;
  noResultsFor: (q: string) => string;
  noResultsDesc: string;
  songsHeading: string;
  albumsHeading: string;
  artistsHeading: string;
  playResults: string;

  // Player & Actions
  nowPlaying: string;
  volumeLabel: string;
  mute: string;
  unmute: string;
  muted: string;
  volumeUp: string;
  volumeDown: string;
  iosVolumeHint: string;
  iosVolumeShort: string;
  editSong: string;
  deleteSong: string;
  deleteSongConfirmTitle: string;
  deleteSongConfirmDesc: (title: string) => string;
  deleting: string;
  addToPlaylist: string;
  removeFromPlaylist: string;
  addToFavorites: string;
  removeFromFavorites: string;
  toastAddedFavorite: (title: string) => string;
  toastRemovedFavorite: (title: string) => string;
  toastCreatedPlaylist: (name: string) => string;
  toastDeletedPlaylist: (name: string) => string;
  toastFailedCreatePlaylist: string;
  toastAddedToPlaylist: (name: string) => string;
  toastRemovedFromPlaylist: (name: string) => string;
  toastCreatedAndAdded: (name: string) => string;
  toastPlaylistEmpty: string;
  toastUploaded: (title: string) => string;
  toastUpdated: (title: string) => string;
  toastDeletedSong: (title: string) => string;
  toastFailedDeleteSong: string;

  // Modals
  createPlaylistModalTitle: string;
  playlistNameLabel: string;
  playlistNamePlaceholder: string;
  playlistDescLabel: string;
  playlistDescPlaceholder: string;
  noPlaylistsModal: string;
  newPlaylistNamePlaceholder: string;

  uploadModalTitle: string;
  uploadModalSubtitle: string;
  audioFileLabel: string;
  chooseAudioFile: string;
  audioFormatsHint: string;
  clickToChange: string;
  coverLabel: string;
  addCover: string;
  changeCover: string;
  addOrChangeCover: string;
  changeSelectedImage: string;
  songTitleLabel: string;
  songTitlePlaceholder: string;
  artistLabel: string;
  artistPlaceholder: string;
  categoryLabel: string;
  errSelectAudio: string;
  errUploadFailed: string;

  editModalTitle: string;
  editModalSubtitle: string;
  errTitleRequired: string;
  errUpdateFailed: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandSubtitle: "Personal Music",
    navHome: "Home",
    navSearch: "Search",
    navLibrary: "Library",
    navFavorites: "Favorites",
    navPlaylists: "Playlists",
    uploadSong: "Upload Song",
    managePlaylists: "Manage playlists",
    createFirstPlaylist: "+ Create your first playlist",
    newPlaylist: "New Playlist",
    newShort: "New",
    open: "Open",

    goodMorning: "Good morning",
    goodAfternoon: "Good afternoon",
    goodEvening: "Good evening",
    welcomeBack: "Welcome back",

    songSingular: "song",
    songPlural: "songs",
    trackSingular: "track",
    trackPlural: "tracks",
    playlistSingular: "playlist",
    playlistPlural: "playlists",
    cancel: "Cancel",
    confirm: "Confirm",
    deleteConfirm: "Delete?",
    add: "Add",
    create: "Create",
    saveChanges: "Save Changes",
    saving: "Saving...",
    uploading: "Uploading...",
    play: "Play",
    playAll: "Play All",
    shuffle: "Shuffle",
    shuffleMix: "Shuffle Mix",
    retryConnection: "Retry Connection",

    heroSubtitle: (songs, playlists) =>
      `Your private collection of ${songs} curated tracks and ${playlists} playlists — ready for focused listening.`,
    emptyLibraryTitle: "Your music library is empty",
    emptyLibraryDesc:
      "No songs found in MySQL yet. Click Upload Song to add your first track.",
    backendErrorTitle: "Could not connect to Backend API",
    backendErrorDesc: (error) =>
      `${error} — Make sure the backend server is running on port 4000.`,
    recentlyPlayed: "Recently Played",
    allTracks: "All tracks",
    featuredAlbums: "Featured Albums",
    browseLibrary: "Browse library",
    recommendedSongs: "Recommended Songs",
    popularArtists: "Popular Artists",
    explore: "Explore",
    musicCategories: "Music Categories",

    yourCollection: "Your Collection",
    musicLibrary: "Music Library",
    searchLibraryPlaceholder: "Search songs by title or artist...",
    allCategories: "All Categories",
    sortRecent: "Recently Added",
    sortTitleAsc: "Title (A–Z)",
    sortTitleDesc: "Title (Z–A)",
    sortArtistAsc: "Artist (A–Z)",
    noMatchingSongs: "No matching songs found",
    noMatchingSongsDesc: "Try clearing your search or switching categories.",
    resetFilters: "Reset filters",
    yourPlaylists: "Your Playlists",
    artistFilterLabel: "Artist",
    albumFilterLabel: "Album",

    collection: "Collection",
    favoriteSongs: "Favorite Songs",
    playFavorites: "Play Favorites",
    noFavoritesTitle: "No favorite songs yet",
    noFavoritesDesc:
      "Tap the heart icon on any song to save it here for instant listening.",

    curatedMixes: "Curated Mixes",
    playlistsSubtitle: (count) =>
      `${count} ${count === 1 ? "playlist" : "playlists"} in your personal library`,
    noPlaylistsTitle: "No playlists yet",
    noPlaylistsDesc:
      "Create your first playlist to organize songs for work, late-night drives, or relaxing weekends.",
    createPlaylist: "Create Playlist",
    playlistNotFound: "Playlist not found",
    playlistNotFoundDesc: "This playlist may have been deleted.",
    backToPlaylists: "Back to Playlists",
    allPlaylists: "All Playlists",
    playlistLabel: "Playlist",
    deletePlaylist: "Delete Playlist",
    playlistEmptyTitle: "This playlist is empty",
    playlistEmptyDesc: "Add songs from your library below to start listening.",
    addSongsToPlaylist: "Add Songs to Playlist",
    addSongsToPlaylistDesc: "Tap + to add tracks from your personal library.",
    findSongsPlaceholder: "Find songs to add...",
    noAvailableSongsSearch: "No available songs match your search.",
    allSongsAlreadyInPlaylist:
      "All songs from your library are already in this playlist.",

    searchTitle: "Search",
    searchSubtitle:
      "Find songs, albums, artists, or genres across your collection.",
    searchPlaceholder: "What do you want to listen to?",
    browseCategories: "Browse Categories",
    artistsInLibrary: "Artists in Your Library",
    noResultsFor: (q) => `No results for "${q}"`,
    noResultsDesc:
      "Try searching for another title, artist name, or genre like R&B, Hip-Hop, Remix, or Acoustic.",
    songsHeading: "Songs",
    albumsHeading: "Albums",
    artistsHeading: "Artists",
    playResults: "Play results",

    nowPlaying: "Now Playing",
    volumeLabel: "Volume",
    mute: "Mute",
    unmute: "Unmute",
    muted: "Muted",
    volumeUp: "Volume up",
    volumeDown: "Volume down",
    iosVolumeHint: "Use side buttons or Control Center for volume",
    iosVolumeShort: "Device volume",
    editSong: "Edit song",
    deleteSong: "Delete song",
    deleteSongConfirmTitle: "Delete Song",
    deleteSongConfirmDesc: (title) =>
      `Are you sure you want to permanently delete "${title}" from your library?`,
    deleting: "Deleting...",
    addToPlaylist: "Add to playlist",
    removeFromPlaylist: "Remove from playlist",
    addToFavorites: "Add to favorites",
    removeFromFavorites: "Remove from favorites",
    toastAddedFavorite: (title) => `Added "${title}" to Favorites`,
    toastRemovedFavorite: (title) => `Removed "${title}" from Favorites`,
    toastCreatedPlaylist: (name) => `Created playlist "${name}"`,
    toastDeletedPlaylist: (name) => `Deleted playlist "${name}"`,
    toastFailedCreatePlaylist: "Failed to create playlist",
    toastAddedToPlaylist: (name) => `Added to "${name}"`,
    toastRemovedFromPlaylist: (name) => `Removed from "${name}"`,
    toastCreatedAndAdded: (name) => `Created "${name}" and added song`,
    toastPlaylistEmpty: "This playlist has no songs yet",
    toastUploaded: (title) => `Uploaded "${title}"`,
    toastUpdated: (title) => `Updated "${title}"`,
    toastDeletedSong: (title) => `Deleted "${title}"`,
    toastFailedDeleteSong: "Failed to delete song",

    createPlaylistModalTitle: "New Playlist",
    playlistNameLabel: "Name",
    playlistNamePlaceholder: "e.g., Rainy Coding Night",
    playlistDescLabel: "Description (optional)",
    playlistDescPlaceholder: "What mood or moment is this playlist for?",
    noPlaylistsModal: "No playlists yet. Create one below.",
    newPlaylistNamePlaceholder: "New playlist name...",

    uploadModalTitle: "Upload Song",
    uploadModalSubtitle: "Add an MP3 track directly to your MySQL library",
    audioFileLabel: "Audio File *",
    chooseAudioFile: "Choose MP3 / Audio File",
    audioFormatsHint: "MP3, WAV, OGG, FLAC, M4A (max 50 MB)",
    clickToChange: "Click to change",
    coverLabel: "Cover",
    addCover: "Add Cover",
    changeCover: "Change Cover",
    addOrChangeCover: "Add / Change Cover",
    changeSelectedImage: "Change selected image",
    songTitleLabel: "Song Title",
    songTitlePlaceholder: "e.g., Stay with me",
    artistLabel: "Artist",
    artistPlaceholder: "e.g., Thol Sophiti",
    categoryLabel: "Category",
    errSelectAudio: "Please select an audio file (.mp3, .wav, .m4a, etc.)",
    errUploadFailed: "Failed to upload song",

    editModalTitle: "Edit Song",
    editModalSubtitle: "Update cover image, title, artist, or category",
    errTitleRequired: "Song title is required",
    errUpdateFailed: "Failed to update song",
  },

  km: {
    brandSubtitle: "តន្ត្រីផ្ទាល់ខ្លួន",
    navHome: "ទំព័រដើម",
    navSearch: "ស្វែងរក",
    navLibrary: "បណ្ណាល័យ",
    navFavorites: "ចូលចិត្ត",
    navPlaylists: "បញ្ជីចាក់",
    uploadSong: "បញ្ចូលចម្រៀង",
    managePlaylists: "គ្រប់គ្រងបញ្ជីចាក់",
    createFirstPlaylist: "+ បង្កើតបញ្ជីចាក់ដំបូង",
    newPlaylist: "បញ្ជីចាក់ថ្មី",
    newShort: "ថ្មី",
    open: "បើក",

    goodMorning: "អរុណសួស្តី",
    goodAfternoon: "ទិវាសួស្តី",
    goodEvening: "សាយ័ន្តសួស្តី",
    welcomeBack: "សូមស្វាគមន៍ត្រឡប់មកវិញ",

    songSingular: "បទ",
    songPlural: "បទ",
    trackSingular: "បទ",
    trackPlural: "បទ",
    playlistSingular: "បញ្ជីចាក់",
    playlistPlural: "បញ្ជីចាក់",
    cancel: "បោះបង់",
    confirm: "បញ្ជាក់",
    deleteConfirm: "លុបមែនទេ?",
    add: "បន្ថែម",
    create: "បង្កើត",
    saveChanges: "រក្សាទុក",
    saving: "កំពុងរក្សាទុក...",
    uploading: "កំពុងបញ្ចូល...",
    play: "ចាក់",
    playAll: "ចាក់ទាំងអស់",
    shuffle: "ចាក់ចម្រុះ",
    shuffleMix: "ចាក់ចម្រុះ",
    retryConnection: "សាកល្បងភ្ជាប់ម្តងទៀត",

    heroSubtitle: (songs, playlists) =>
      `បណ្ណាល័យផ្ទាល់ខ្លួនរបស់អ្នកមាន ${songs} បទ និង ${playlists} បញ្ជីចាក់ — រួចរាល់សម្រាប់ការស្តាប់កម្សាន្ត។`,
    emptyLibraryTitle: "បណ្ណាល័យចម្រៀងនៅទទេ",
    emptyLibraryDesc:
      "មិនទាន់មានបទចម្រៀងក្នុង MySQL ទេ។ ចុច «បញ្ចូលចម្រៀង» ដើម្បីបន្ថែមបទដំបូងរបស់អ្នក។",
    backendErrorTitle: "មិនអាចភ្ជាប់ទៅ Backend API បានទេ",
    backendErrorDesc: (error) =>
      `${error} — សូមពិនិត្យថា backend server កំពុងរត់នៅ port 4000។`,
    recentlyPlayed: "ទើបបានស្តាប់",
    allTracks: "បទទាំងអស់",
    featuredAlbums: "អាល់ប៊ុមពិសេស",
    browseLibrary: "មើលបណ្ណាល័យ",
    recommendedSongs: "ចម្រៀងណែនាំ",
    popularArtists: "តារាចម្រៀងពេញនិយម",
    explore: "រុករក",
    musicCategories: "ប្រភេទតន្ត្រី",

    yourCollection: "បណ្ណាល័យរបស់អ្នក",
    musicLibrary: "បណ្ណាល័យចម្រៀង",
    searchLibraryPlaceholder: "ស្វែងរកតាមឈ្មោះបទ ឬតារាចម្រៀង...",
    allCategories: "គ្រប់ប្រភេទ",
    sortRecent: "ទើបបន្ថែមថ្មី",
    sortTitleAsc: "ឈ្មោះបទ (A–Z)",
    sortTitleDesc: "ឈ្មោះបទ (Z–A)",
    sortArtistAsc: "តារាចម្រៀង (A–Z)",
    noMatchingSongs: "រកមិនឃើញបទចម្រៀងទេ",
    noMatchingSongsDesc: "សូមសាកល្បងលុបពាក្យស្វែងរក ឬប្តូរប្រភេទតន្ត្រី។",
    resetFilters: "កំណត់ឡើងវិញ",
    yourPlaylists: "បញ្ជីចាក់របស់អ្នក",
    artistFilterLabel: "តារាចម្រៀង",
    albumFilterLabel: "អាល់ប៊ុម",

    collection: "បណ្តុំចម្រៀង",
    favoriteSongs: "ចម្រៀងដែលចូលចិត្ត",
    playFavorites: "ចាក់បទចូលចិត្ត",
    noFavoritesTitle: "មិនទាន់មានចម្រៀងចូលចិត្តទេ",
    noFavoritesDesc:
      "ចុចរូបបេះដូងលើបទចម្រៀងណាមួយ ដើម្បីរក្សាទុកស្តាប់នៅទីនេះ។",

    curatedMixes: "បញ្ជីចាក់ផ្ទាល់ខ្លួន",
    playlistsSubtitle: (count) =>
      `មាន ${count} បញ្ជីចាក់នៅក្នុងបណ្ណាល័យរបស់អ្នក`,
    noPlaylistsTitle: "មិនទាន់មានបញ្ជីចាក់ទេ",
    noPlaylistsDesc:
      "បង្កើតបញ្ជីចាក់ដំបូងរបស់អ្នក ដើម្បីរៀបចំបទចម្រៀងតាមអារម្មណ៍។",
    createPlaylist: "បង្កើតបញ្ជីចាក់",
    playlistNotFound: "រកមិនឃើញបញ្ជីចាក់ទេ",
    playlistNotFoundDesc: "បញ្ជីចាក់នេះអាចត្រូវបានលុបរួចហើយ។",
    backToPlaylists: "ត្រឡប់ទៅបញ្ជីចាក់",
    allPlaylists: "បញ្ជីចាក់ទាំងអស់",
    playlistLabel: "បញ្ជីចាក់",
    deletePlaylist: "លុបបញ្ជីចាក់",
    playlistEmptyTitle: "បញ្ជីចាក់នេះនៅទទេ",
    playlistEmptyDesc: "បន្ថែមបទចម្រៀងពីបណ្ណាល័យខាងក្រោមដើម្បីចាប់ផ្តើមស្តាប់។",
    addSongsToPlaylist: "បន្ថែមចម្រៀងទៅបញ្ជីចាក់",
    addSongsToPlaylistDesc: "ចុច + ដើម្បីបន្ថែមបទពីបណ្ណាល័យផ្ទាល់ខ្លួន។",
    findSongsPlaceholder: "ស្វែងរកបទដើម្បីបន្ថែម...",
    noAvailableSongsSearch: "គ្មានបទចម្រៀងត្រូវនឹងការស្វែងរកទេ។",
    allSongsAlreadyInPlaylist:
      "បទចម្រៀងទាំងអស់ក្នុងបណ្ណាល័យមាននៅក្នុងបញ្ជីចាក់នេះរួចហើយ។",

    searchTitle: "ស្វែងរក",
    searchSubtitle:
      "ស្វែងរកបទចម្រៀង អាល់ប៊ុម តារាចម្រៀង ឬប្រភេទតន្ត្រីក្នុងបណ្ណាល័យ។",
    searchPlaceholder: "តើអ្នកចង់ស្តាប់បទអ្វី?",
    browseCategories: "រកមើលតាមប្រភេទ",
    artistsInLibrary: "តារាចម្រៀងក្នុងបណ្ណាល័យ",
    noResultsFor: (q) => `រកមិនឃើញលទ្ធផលសម្រាប់ "${q}"`,
    noResultsDesc:
      "សូមសាកស្វែងរកឈ្មោះបទ តារាចម្រៀង ឬប្រភេទតន្ត្រីផ្សេងទៀត។",
    songsHeading: "ចម្រៀង",
    albumsHeading: "អាល់ប៊ុម",
    artistsHeading: "តារាចម្រៀង",
    playResults: "ចាក់លទ្ធផល",

    nowPlaying: "កំពុងចាក់",
    volumeLabel: "កម្រិតសំឡេង",
    mute: "បិទសំឡេង",
    unmute: "បើកសំឡេង",
    muted: "បានបិទសំឡេង",
    volumeUp: "បង្កើនសំឡេង",
    volumeDown: "បន្ថយសំឡេង",
    iosVolumeHint: "ប្រើប៊ូតុងសំឡេងទូរស័ព្ទ ឬ Control Center",
    iosVolumeShort: "សំឡេងឧបករណ៍",
    editSong: "កែសម្រួលបទចម្រៀង",
    deleteSong: "លុបបទចម្រៀង",
    deleteSongConfirmTitle: "លុបបទចម្រៀង",
    deleteSongConfirmDesc: (title) =>
      `តើអ្នកពិតជាចង់លុបបទ "${title}" ចេញពីបណ្ណាល័យជាអចិន្ត្រៃយ៍មែនទេ?`,
    deleting: "កំពុងលុប...",
    addToPlaylist: "បន្ថែមទៅបញ្ជីចាក់",
    removeFromPlaylist: "ដកចេញពីបញ្ជីចាក់",
    addToFavorites: "បន្ថែមទៅចូលចិត្ត",
    removeFromFavorites: "ដកចេញពីចូលចិត្ត",
    toastAddedFavorite: (title) => `បានបន្ថែម "${title}" ទៅចូលចិត្ត`,
    toastRemovedFavorite: (title) => `បានដក "${title}" ចេញពីចូលចិត្ត`,
    toastCreatedPlaylist: (name) => `បានបង្កើតបញ្ជីចាក់ "${name}"`,
    toastDeletedPlaylist: (name) => `បានលុបបញ្ជីចាក់ "${name}"`,
    toastFailedCreatePlaylist: "បង្កើតបញ្ជីចាក់មិនបានជោគជ័យ",
    toastAddedToPlaylist: (name) => `បានបន្ថែមទៅ "${name}"`,
    toastRemovedFromPlaylist: (name) => `បានដកចេញពី "${name}"`,
    toastCreatedAndAdded: (name) => `បានបង្កើត "${name}" និងបន្ថែមបទរួចរាល់`,
    toastPlaylistEmpty: "បញ្ជីចាក់នេះមិនទាន់មានចម្រៀងទេ",
    toastUploaded: (title) => `បានបញ្ចូលបទ "${title}" រួចរាល់`,
    toastUpdated: (title) => `បានកែប្រែបទ "${title}" រួចរាល់`,
    toastDeletedSong: (title) => `បានលុបបទ "${title}" រួចរាល់`,
    toastFailedDeleteSong: "លុបបទចម្រៀងមិនបានជោគជ័យ",

    createPlaylistModalTitle: "បញ្ជីចាក់ថ្មី",
    playlistNameLabel: "ឈ្មោះបញ្ជីចាក់",
    playlistNamePlaceholder: "ឧ. ចម្រៀងពេលយប់ភ្លៀង",
    playlistDescLabel: "ការពិពណ៌នា (ស្រេចចិត្ត)",
    playlistDescPlaceholder: "តើបញ្ជីចាក់នេះសម្រាប់អារម្មណ៍បែបណា?",
    noPlaylistsModal: "មិនទាន់មានបញ្ជីចាក់ទេ។ បង្កើតថ្មីនៅខាងក្រោម។",
    newPlaylistNamePlaceholder: "ឈ្មោះបញ្ជីចាក់ថ្មី...",

    uploadModalTitle: "បញ្ចូលចម្រៀង",
    uploadModalSubtitle: "បន្ថែម file MP3 ផ្ទាល់ចូលទៅក្នុងបណ្ណាល័យ MySQL",
    audioFileLabel: "ឯកសារសំឡេង (Audio) *",
    chooseAudioFile: "ជ្រើសរើស file MP3 / សំឡេង",
    audioFormatsHint: "MP3, WAV, OGG, FLAC, M4A (អតិបរមា 50 MB)",
    clickToChange: "ចុចដើម្បីប្តូរ",
    coverLabel: "រូបភាពគម្រប (Cover)",
    addCover: "បន្ថែមរូប",
    changeCover: "ប្តូររូបគម្រប",
    addOrChangeCover: "បន្ថែម / ប្តូររូបគម្រប",
    changeSelectedImage: "ប្តូររូបដែលបានជ្រើស",
    songTitleLabel: "ឈ្មោះបទចម្រៀង",
    songTitlePlaceholder: "ឧ. Stay with me",
    artistLabel: "តារាចម្រៀង",
    artistPlaceholder: "ឧ. ថុល សុភិទិ",
    categoryLabel: "ប្រភេទតន្ត្រី",
    errSelectAudio: "សូមជ្រើសរើស file សំឡេង (.mp3, .wav, .m4a...)",
    errUploadFailed: "បញ្ចូលចម្រៀងមិនបានជោគជ័យ",

    editModalTitle: "កែសម្រួលបទចម្រៀង",
    editModalSubtitle: "កែប្រែរូបគម្រប ឈ្មោះបទ តារាចម្រៀង ឬប្រភេទតន្ត្រី",
    errTitleRequired: "សូមបញ្ចូលឈ្មោះបទចម្រៀង",
    errUpdateFailed: "កែប្រែបទចម្រៀងមិនបានជោគជ័យ",
  },
};

export function getLocalizedGreeting(lang: Language): string {
  const hour = new Date().getHours();
  const dict = TRANSLATIONS[lang];
  if (hour < 12) return dict.goodMorning;
  if (hour < 18) return dict.goodAfternoon;
  return dict.goodEvening;
}
