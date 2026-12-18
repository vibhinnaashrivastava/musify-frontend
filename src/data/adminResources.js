import { musicApi } from "../services/api";

const asText = (value) => (value == null ? "" : String(value));

export const adminResources = {
  albums: {
    key: "albums",
    title: "Albums",
    singular: "Album",
    icon: "disc",
    description: "Create, update and delete collections in your library.",
    idKey: "albumId",
    titleKey: "albumName",
    imageKey: "imageUrl",
    api: {
      getAll: musicApi.getAlbums,
      create: musicApi.createAlbum,
      update: musicApi.updateAlbum,
      remove: musicApi.deleteAlbum,
    },
    extract: (response) =>
      Array.isArray(response?.data?.albums) ? response.data.albums : [],
    fields: [
      {
        name: "albumName",
        label: "Album name",
        placeholder: "e.g. Midnight Drive",
        required: true,
      },
      {
        name: "albumDescription",
        label: "Description",
        type: "textarea",
        placeholder: "Tell listeners about this album...",
      },
      {
        name: "bgColour",
        label: "Theme colour",
        type: "color",
        required: true,
      },
    ],
    files: [
      {
        name: "imageFile",
        label: "Cover image",
        accept: "image/*",
        requiredOnCreate: true,
      },
    ],
    toForm: (item) => ({
      albumName: asText(item?.albumName),
      albumDescription: asText(item?.albumDescription),
      bgColour: asText(item?.bgColour) || "#1db954",
    }),
    emptyForm: () => ({
      albumName: "",
      albumDescription: "",
      bgColour: "#1db954",
    }),
    payload: (form) => ({
      albumName: form.albumName.trim(),
      albumDescription: form.albumDescription.trim(),
      bgColour: form.bgColour || "#1db954",
    }),
    subtitle: (item) => item?.albumDescription || "No description",
  },

  songs: {
    key: "songs",
    title: "Songs",
    singular: "Song",
    icon: "music",
    description: "Upload audio, edit metadata and remove tracks.",
    idKey: "songId",
    titleKey: "songName",
    imageKey: "image",
    api: {
      getAll: musicApi.getSongs,
      create: musicApi.createSong,
      update: musicApi.updateSong,
      remove: musicApi.deleteSong,
    },
    extract: (response) =>
      Array.isArray(response?.data?.songs) ? response.data.songs : [],
    fields: [
      {
        name: "songName",
        label: "Song name",
        placeholder: "e.g. Neon Skyline",
        required: true,
      },
      {
        name: "songAlbum",
        label: "Album name",
        placeholder: "Must match an existing album",
        required: true,
      },
      {
        name: "songDescription",
        label: "Artist or notes",
        placeholder: "e.g. Musify Sessions",
      },
      {
        name: "duration",
        label: "Duration",
        placeholder: "3:24",
        help: "The backend replaces this with the uploaded audio duration.",
      },
    ],
    files: [
      {
        name: "imageFile",
        label: "Cover image",
        accept: "image/*",
        requiredOnCreate: true,
      },
      {
        name: "audioFile",
        label: "Audio file",
        accept: "audio/*",
        requiredOnCreate: true,
      },
    ],
    toForm: (item) => ({
      songName: asText(item?.songName),
      songAlbum: asText(item?.songAlbum),
      songDescription: asText(item?.description),
      duration: asText(item?.duration) || "0:00",
    }),
    emptyForm: () => ({
      songName: "",
      songAlbum: "",
      songDescription: "",
      duration: "3:00",
    }),
    payload: (form) => ({
      songName: form.songName.trim(),
      songAlbum: form.songAlbum.trim(),
      songDescription: form.songDescription.trim(),
      duration: form.duration.trim() || "0:00",
    }),
    subtitle: (item) =>
      `${item?.songAlbum || "No album"} • ${item?.duration || "—"}`,
  },

  podcasts: {
    key: "podcasts",
    title: "Podcasts",
    singular: "Podcast",
    icon: "radio",
    description: "Publish and manage shows for your listeners.",
    idKey: "podcastId",
    titleKey: "podcastName",
    imageKey: "imageUrl",
    api: {
      getAll: musicApi.getPodcasts,
      create: musicApi.createPodcast,
      update: musicApi.updatePodcast,
      remove: musicApi.deletePodcast,
    },
    extract: (response) =>
      Array.isArray(response?.data?.podcasts) ? response.data.podcasts : [],
    fields: [
      {
        name: "podcastName",
        label: "Podcast name",
        placeholder: "e.g. Soundcheck Weekly",
        required: true,
      },
      {
        name: "podcastDescription",
        label: "Description",
        type: "textarea",
        placeholder: "What is this show about?",
      },
      {
        name: "creator",
        label: "Creator",
        placeholder: "e.g. Musify Originals",
      },
      {
        name: "category",
        label: "Category",
        placeholder: "e.g. Music",
      },
      {
        name: "episodes",
        label: "Episodes",
        placeholder: "e.g. 24",
      },
    ],
    files: [
      {
        name: "imageFile",
        label: "Cover image",
        accept: "image/*",
        requiredOnCreate: true,
      },
      {
        name: "audioFile",
        label: "Episode audio",
        accept: "audio/*",
        help: "Optional. Leave empty to publish show details first.",
      },
    ],
    toForm: (item) => ({
      podcastName: asText(item?.podcastName),
      podcastDescription: asText(item?.podcastDescription),
      creator: asText(item?.creator),
      category: asText(item?.category),
      episodes: asText(item?.episodes),
    }),
    emptyForm: () => ({
      podcastName: "",
      podcastDescription: "",
      creator: "",
      category: "",
      episodes: "",
    }),
    payload: (form) => ({
      podcastName: form.podcastName.trim(),
      podcastDescription: form.podcastDescription.trim(),
      creator: form.creator.trim(),
      category: form.category.trim(),
      episodes: form.episodes.trim() || "0",
    }),
    subtitle: (item) =>
      `${item?.creator || "Musify"} • ${item?.category || "Podcast"} • ${item?.episodes || 0} episodes`,
  },
};

export const getAdminResource = (key) => adminResources[key];
