<script setup>
import { computed, ref } from 'vue'
import { publishToPlatforms } from '../utils/publisher'

const props = defineProps({
  adaptedPreviews: {
    type: Array,
    required: true,
  },
  recentRecords: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['published'])

const isPublishing = ref(false)
const currentStep = ref('')
const activeRows = ref([])

const displayedRows = computed(() => (activeRows.value.length ? activeRows.value : props.recentRecords.slice(0, 3)))

const summary = computed(() => {
  const rows = displayedRows.value
  const successCount = rows.filter((row) => row.status === 'success').length
  const failedCount = rows.filter((row) => row.status === 'failed').length

  return {
    total: props.adaptedPreviews.length,
    successCount,
    failedCount,
  }
})

async function handlePublish() {
  if (!props.adaptedPreviews.length || isPublishing.value) return

  isPublishing.value = true
  currentStep.value = '开始发布'
  activeRows.value = props.adaptedPreviews.map((preview) => ({
    id: preview.content.platformId,
    platformId: preview.content.platformId,
    platformName: preview.content.platformName,
    status: 'queued',
    statusText: '等待发布',
    title: preview.content.title,
    failureReasons: [],
    warnings: preview.content.warnings || [],
  }))

  const results = await publishToPlatforms(props.adaptedPreviews, {
    onUpdate(update) {
      currentStep.value = update.statusText || currentStep.value

      const rowIndex = activeRows.value.findIndex(
        (row) => row.platformId === update.platformId && row.status !== 'success' && row.status !== 'failed',
      )

      const nextRow = {
        ...update,
        warnings: update.warnings || [],
        failureReasons: update.failureReasons || [],
      }

      if (rowIndex >= 0) {
        activeRows.value.splice(rowIndex, 1, nextRow)
      } else {
        const existingIndex = activeRows.value.findIndex((row) => row.id === update.id)
        if (existingIndex >= 0) activeRows.value.splice(existingIndex, 1, nextRow)
      }
    },
  })

  emit('published', results)
  isPublishing.value = false
  currentStep.value = '发布完成'
  activeRows.value = []
}

function openDetail(record) {
  if (!record?.id) return
  window.location.hash = `#/mock/posts/${record.id}`
}
</script>

<template>
  <section class="panel publish-panel" aria-labelledby="publish-title">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Step 4</p>
        <h2 id="publish-title">发布控制台</h2>
      </div>
      <button class="publish-button" type="button" :disabled="!adaptedPreviews.length || isPublishing" @click="handlePublish">
        {{ isPublishing ? '发布中...' : '模拟发布' }}
      </button>
    </div>

    <p class="panel-hint">
      {{ currentStep || '校验规则、生成 payload、模拟提交，并保存发布记录。' }}
    </p>

    <dl class="publish-summary">
      <div>
        <dt>本次平台</dt>
        <dd>{{ summary.total }}</dd>
      </div>
      <div>
        <dt>成功</dt>
        <dd>{{ summary.successCount }}</dd>
      </div>
      <div>
        <dt>失败</dt>
        <dd>{{ summary.failedCount }}</dd>
      </div>
    </dl>

    <div class="recent-section">
      <div class="recent-heading">
        <strong>{{ activeRows.length ? '本次发布进度' : '最近发布' }}</strong>
        <span>{{ displayedRows.length }} 条</span>
      </div>

      <div v-if="displayedRows.length" class="publish-card-list">
        <article
          v-for="row in displayedRows"
          :key="row.id"
          class="publish-card"
          :class="`publish-card--${row.status}`"
        >
          <div class="publish-card__header">
            <strong>{{ row.platformName }}</strong>
            <span>{{ row.statusText }}</span>
          </div>

          <h3>{{ row.title }}</h3>

          <ul v-if="row.failureReasons?.length" class="message-list message-list--error">
            <li v-for="reason in row.failureReasons" :key="`${row.id}-${reason}`">{{ reason }}</li>
          </ul>

          <ul v-else-if="row.warnings?.length" class="message-list message-list--warn">
            <li v-for="warning in row.warnings" :key="`${row.id}-${warning}`">{{ warning }}</li>
          </ul>

          <button
            v-if="row.status === 'success' || row.status === 'failed'"
            type="button"
            class="link-button"
            @click="openDetail(row)"
          >
            查看详情
          </button>
        </article>
      </div>

      <p v-else class="empty-state">完成适配后，点击发布即可生成每个平台的模拟发布记录。</p>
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
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 14px;
  align-items: start;
  margin-bottom: 12px;
}

.panel h2,
.publish-card h3 {
  letter-spacing: 0;
}

.panel h2 {
  margin: 3px 0 0;
  color: #0f172a;
  font-size: 22px;
}

.eyebrow {
  margin: 0;
  color: #4f46e5;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
}

.publish-button {
  min-height: 40px;
  border: 0;
  border-radius: 8px;
  padding: 0 16px;
  color: #ffffff;
  background: #2563eb;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.publish-button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.panel-hint {
  margin: 0 0 16px;
  color: #64748b;
  line-height: 1.6;
}

.publish-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
}

.publish-summary div {
  border-radius: 8px;
  padding: 10px 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.publish-summary dt {
  color: #64748b;
  font-size: 12px;
}

.publish-summary dd {
  margin: 4px 0 0;
  color: #0f172a;
  font-size: 20px;
  font-weight: 800;
}

.recent-section {
  margin-top: 16px;
  border-top: 1px solid #e2e8f0;
  padding-top: 14px;
}

.recent-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.recent-heading strong {
  color: #0f172a;
}

.recent-heading span {
  color: #64748b;
  font-size: 13px;
}

.publish-card-list {
  display: grid;
  gap: 12px;
}

.publish-card {
  display: block;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #94a3b8;
  border-radius: 8px;
  padding: 14px;
  background: #f8fafc;
}

.publish-card--publishing {
  border-left-color: #0ea5e9;
}

.publish-card--success {
  border-left-color: #16a34a;
  background: #f0fdf4;
}

.publish-card--failed {
  border-left-color: #dc2626;
  background: #fef2f2;
}

.publish-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.publish-card__header strong {
  color: #0f172a;
}

.publish-card__header span {
  color: #64748b;
  font-size: 13px;
  white-space: nowrap;
}

.publish-card h3 {
  margin: 10px 0 0;
  color: #1e293b;
  font-size: 16px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.message-list {
  margin: 12px 0 0;
  padding-left: 18px;
  line-height: 1.6;
}

.message-list--error {
  color: #b91c1c;
}

.message-list--warn {
  color: #b45309;
}

.link-button {
  display: inline-flex;
  margin-top: 12px;
  border: 0;
  padding: 0;
  color: #2563eb;
  background: transparent;
  font-weight: 700;
  cursor: pointer;
}

.empty-state {
  margin: 0;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  padding: 18px;
  color: #64748b;
  background: #f8fafc;
}

@media (max-width: 900px) {
  .panel-heading,
  .publish-summary,
  .publish-card__header {
    grid-template-columns: 1fr;
  }

  .publish-button {
    width: 100%;
  }
}
</style>
