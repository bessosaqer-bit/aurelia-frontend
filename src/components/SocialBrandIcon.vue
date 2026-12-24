<script setup>
defineProps({
  platform: {
    type: String,
    required: true,
  },
});
</script>

<template>
  <!-- Instagram -->
  <svg
    v-if="platform === 'instagram'"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
  </svg>

  <!-- TikTok -->
  <svg
    v-else-if="platform === 'tiktok'"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      d="M16.7 3.2c.9 1.6 2.3 2.6 4.1 2.9v3.2a7.5 7.5 0 0 1-4.1-1.3v6.5a5.9 5.9 0 1 1-5.9-5.9c.4 0 .8 0 1.2.1v3.3a2.7 2.7 0 1 0 1.5 2.5V2.8h3.2v.4Z"
    />
  </svg>

  <!-- Snapchat -->
  <svg
    v-else-if="platform === 'snapchat'"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path
      d="M12 3.2c-3 0-4.9 2.1-4.9 5.2v1.6c-.7.1-1.5-.2-1.8.5-.3.6.5 1.1 1.2 1.4-.4 1.6-1.9 2.8-3.4 3.4-.5.2-.4.9.2 1.1 1 .3 2 .5 2.4 1.2.3.5.1 1.2.9 1.2 1 0 1.8-.6 2.9-.6 1 0 1.6.9 2.5.9s1.5-.9 2.5-.9c1.1 0 1.9.6 2.9.6.8 0 .6-.7.9-1.2.4-.7 1.4-.9 2.4-1.2.6-.2.7-.9.2-1.1-1.5-.6-3-1.8-3.4-3.4.7-.3 1.5-.8 1.2-1.4-.3-.7-1.1-.4-1.8-.5V8.4c0-3.1-1.9-5.2-4.9-5.2Z"
    />
  </svg>

  <!-- X (Twitter) -->
  <svg
    v-else-if="platform === 'x'"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      d="M18.3 3.5h3l-6.6 7.5 7.8 9.5h-6.1l-4.8-6.2-5.4 6.2H3.2l7.1-8.1L2.8 3.5h6.2l4.3 5.7 5-5.7Zm-1.1 15.2h1.7L8.2 5.2H6.4l10.8 13.5Z"
    />
  </svg>

  <!-- WhatsApp -->
  <svg
    v-else
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path
      d="M12 3a8.8 8.8 0 0 0-7.7 13.1L3.3 20.7l4.8-1a8.8 8.8 0 1 0 3.9-16.7Z"
    />
    <path
      d="M9.3 8.8c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c-.1.1-.1.3 0 .5.4.8 1.1 1.5 1.9 1.9.2.1.4.1.5 0l.7-.5c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5v.5c0 .4-.4 1-.9 1.2-.6.2-1.9.4-3.7-.4-1.8-.8-3.2-2.6-3.6-3.3-.4-.7-.7-1.9-.1-3Z"
    />
  </svg>
</template>
