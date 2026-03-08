<template>
  <q-page class="q-pa-md flex flex-center">
    <div class="text-center">
      <h1 class="text-h2 text-weight-bold text-grey-8 q-mb-md">
        404
      </h1>
      <p class="text-body1 text-grey-7 q-mb-lg">
        Page not found
      </p>
      <q-btn
        color="primary"
        label="Back to Weather"
        unelevated
        rounded
        :to="{ name: 'weather' }"
      />
    </div>
  </q-page>
</template>

<script setup lang="ts">
</script>
