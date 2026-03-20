<template>
  <div class="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-4">
    <div class="max-w-2xl text-center space-y-8 animate-fade-in">
      <div class="relative inline-block">
        <h1
          class="text-6xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-500 to-blue-700 pb-2">
          Haflaway Designer
        </h1>
        <div
          class="absolute -bottom-1 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-sky-500 to-blue-700 rounded-full blur-sm">
        </div>
      </div>

      <p class="text-xl text-slate-400 font-medium max-w-lg mx-auto leading-relaxed">
        Professional PDF Template Designer. Create, customize, and export personalized card templates with ease.
      </p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-12">
        <router-link to="/designer/new-event/create"
          class="group relative px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-500/50 rounded-2xl transition-all duration-300 overflow-hidden">
          <div
            class="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          </div>
          <span class="relative text-lg font-semibold group-hover:text-blue-400 transition-colors">Start
            Designing</span>
        </router-link>

        <button disabled
          class="group relative px-8 py-4 bg-white/5 border border-white/10 rounded-2xl opacity-50 cursor-not-allowed">
          <span class="text-lg font-semibold text-slate-500">View Recent</span>
        </button>
      </div>

      <div class="pt-12 flex items-center justify-center space-x-8 text-slate-500 grayscale opacity-50 italic">
        <span>Fast</span>
        <span>•</span>
        <span>Precise</span>
        <span>•</span>
        <span>Dynamic</span>
      </div>
    </div>
  </div>
</template>

<script setup>
// Home view logic will be added here
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.8s ease-out forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
