<template>
  <router-view />
</template>

<script setup>
// Application entry shell
</script>

<style>
/* Global styles can stay here if needed, but router-view handles the mounting */
:root {
  --ink-950: #0a0a0f;
  --ink-900: #12121a;
  --ink-800: #1a1a24;
  --ink-700: #252533;
  --ink-600: #323245;
  --ink-500: #4a4a66;
  --text: #ffffff;
  --muted: #8a8a9e;
  --accent: #e8ff5a;
  --accent-dim: #c8df4a;
  --border: rgba(255, 255, 255, 0.08);
}

body {
  margin: 0;
  background: var(--ink-950);
  color: var(--text);
  font-family: 'DM Sans', sans-serif;
  overflow: hidden;
}
</style>
