<script setup>
import { LoaderCircle, RefreshCw } from '@lucide/vue'

defineProps({
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['refresh'])
</script>

<template>
  <div class="flex justify-center">
    <button
      type="button"
      class="control-primary inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3 sm:w-auto"
      :aria-disabled="loading"
      @click="!loading && emit('refresh')"
    >
      <LoaderCircle v-if="loading" class="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      <RefreshCw v-else class="size-5" aria-hidden="true" />
      Actualizar todo
    </button>
  </div>
</template>
