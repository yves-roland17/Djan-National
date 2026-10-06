<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="mx-auto max-w-xl px-4 text-center">
    <div class="glass-panel rounded-3xl p-12">
      <h1 class="mb-2 font-serif text-3xl font-bold">Page introuvable</h1>
      <p class="mb-6 text-gray-600">Cette page n'existe pas ou a été déplacée.</p>
      <RouterLink to="/" class="btn-primary">Retour à l'accueil</RouterLink>
    </div>
  </div>
</template>
