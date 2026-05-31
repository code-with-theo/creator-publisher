<script setup>
const props = defineProps({
  platforms: {
    type: Array,
    required: true,
  },
  selectedPlatformIds: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['update:selectedPlatformIds'])

function updateSelection(platformId, isSelected) {
  if (isSelected) {
    emit('update:selectedPlatformIds', [...props.selectedPlatformIds, platformId])
    return
  }

  emit(
    'update:selectedPlatformIds',
    props.selectedPlatformIds.filter((selectedId) => selectedId !== platformId),
  )
}
</script>

<template>
  <section class="panel platform-panel" aria-labelledby="platform-title">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Step 2</p>
        <h2 id="platform-title">目标平台</h2>
      </div>
      <span class="status-pill">已选 {{ selectedPlatformIds.length }}</span>
    </div>

    <div class="platform-list">
      <article
        v-for="platform in platforms"
        :key="platform.id"
        class="platform-card"
        :class="{ 'platform-card--selected': selectedPlatformIds.includes(platform.id) }"
      >
        <label class="platform-choice">
          <input
            class="platform-check"
            type="checkbox"
            :checked="selectedPlatformIds.includes(platform.id)"
            @change="updateSelection(platform.id, $event.target.checked)"
          />
          <span class="platform-copy">
            <strong>{{ platform.name }}</strong>
            <span>{{ platform.note }}</span>
          </span>
        </label>
      </article>
    </div>
  </section>
</template>

<style scoped>
.panel {
  border: 1px solid #d8e1ef;
  border-radius: 8px;
  padding: 20px;
  background: #ffffff;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
}

.panel-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.panel h2 {
  margin: 3px 0 0;
  color: #0f172a;
  font-size: 22px;
  letter-spacing: 0;
}

.eyebrow {
  margin: 0;
  color: #4f46e5;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  border-radius: 999px;
  padding: 0 10px;
  color: #047857;
  background: #dff7ea;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

.platform-list {
  display: grid;
  gap: 12px;
}

.platform-card {
  display: grid;
  gap: 6px;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #60a5fa;
  border-radius: 8px;
  padding: 14px;
  background: #f8fafc;
}

.platform-card--selected {
  border-color: #93c5fd;
  border-left-color: #2563eb;
  background: #eff6ff;
}

.platform-choice {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 10px;
  align-items: flex-start;
  cursor: pointer;
}

.platform-check {
  width: 18px;
  height: 18px;
  margin-top: 3px;
  accent-color: #2563eb;
}

.platform-copy {
  display: grid;
  gap: 6px;
}

.platform-card strong {
  color: #0f172a;
}

.platform-card span {
  color: #64748b;
  line-height: 1.6;
}
</style>
