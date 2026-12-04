<script setup>
import { CircleAlert, Info } from '@lucide/vue'

defineProps({
  message: { type: String, default: '' },
  variant: { type: String, default: 'info' },
  retryable: { type: Boolean, default: false },
})

const emit = defineEmits(['retry'])
</script>

<template>
  <div
    :class="message
      ? ['status-notice flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3', { 'status-error': variant === 'error' }]
      : 'sr-only'"
  >
    <CircleAlert v-if="message && variant === 'error'" class="size-5 shrink-0" aria-hidden="true" />
    <Info v-else-if="message" class="size-5 shrink-0 text-accent" aria-hidden="true" />
    <p v-if="variant === 'error'" role="alert" class="min-w-0 flex-1 text-sm">{{ message }}</p>
    <p v-else role="status" class="min-w-0 flex-1 text-sm">{{ message }}</p>
    <button
      v-if="message && retryable"
      type="button"
      class="control-secondary min-h-10 rounded-lg px-3 text-sm"
      @click="emit('retry')"
    >
      Reintentar
    </button>
  </div>
</template>
