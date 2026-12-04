<script setup>
import { Moon, Sun } from '@lucide/vue'
import { computed, onMounted, onUnmounted, ref } from 'vue'

const root = document.documentElement
const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)')
const prefersDark = ref(systemDark?.matches ?? false)
// index.html ya validó y aplicó la preferencia persistida antes de montar Vue.
const preference = ref(root.dataset.theme)
const isDark = computed(() => preference.value ? preference.value === 'dark' : prefersDark.value)
const action = computed(() => isDark.value ? 'Activar tema claro' : 'Activar tema oscuro')

function updateSystemTheme(event) {
  prefersDark.value = event.matches
}

function toggleTheme() {
  const nextTheme = isDark.value ? 'light' : 'dark'
  preference.value = nextTheme
  root.dataset.theme = nextTheme

  try {
    window.localStorage.setItem('myweather:theme', nextTheme)
  } catch {
    // La elección sigue activa en esta pestaña aunque no se pueda guardar.
  }
}

onMounted(() => systemDark?.addEventListener('change', updateSystemTheme))
onUnmounted(() => systemDark?.removeEventListener('change', updateSystemTheme))
</script>

<template>
  <button type="button" class="theme-toggle" :aria-label="action" :title="action" @click="toggleTheme">
    <Sun v-if="isDark" :size="20" aria-hidden="true" />
    <Moon v-else :size="20" aria-hidden="true" />
  </button>
</template>
