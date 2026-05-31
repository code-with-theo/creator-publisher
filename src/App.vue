<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import ContentEditor from './components/ContentEditor.vue'
import MockPostDetail from './components/MockPostDetail.vue'
import PlatformPreview from './components/PlatformPreview.vue'
import PlatformSelector from './components/PlatformSelector.vue'
import PublishHistory from './components/PublishHistory.vue'
import PublishPanel from './components/PublishPanel.vue'
import { platforms } from './data/platforms'
import { adaptContent } from './utils/contentAdapter'
import { deletePublishRecord, getPublishRecord, getPublishRecords } from './utils/publisher'

const selectedPlatformIds = ref(platforms.map((platform) => platform.id))
const currentHash = ref(window.location.hash)
const publishRecords = ref([])

const sourceContent = reactive({
  title: '我的一天',
  body: `# 早上
我吃了一碗面

# 中午
我吃了一碗饭

# 晚上
我吃了一碗饺子`,
  tagsText: '生活, 日常, 记录',
})

const tagList = computed(() =>
  sourceContent.tagsText
    .split(/[,，\s]+/)
    .map((tag) => tag.trim())
    .filter(Boolean),
)

const selectedPlatforms = computed(() =>
  platforms.filter((platform) => selectedPlatformIds.value.includes(platform.id)),
)

const adaptedPreviews = computed(() =>
  selectedPlatforms.value.map((platform) => ({
    platform,
    content: adaptContent(
      {
        title: sourceContent.title,
        body: sourceContent.body,
        tags: tagList.value,
      },
      platform,
    ),
  })),
)

const detailRecordId = computed(() => {
  const match = currentHash.value.match(/^#\/mock\/posts\/(.+)$/)
  return match?.[1] || ''
})

const detailRecord = computed(() => (detailRecordId.value ? getPublishRecord(detailRecordId.value) : null))
const isDetailPage = computed(() => Boolean(detailRecordId.value))

function refreshPublishRecords() {
  publishRecords.value = getPublishRecords()
}

function handleDeleteRecord(recordId) {
  deletePublishRecord(recordId)
  refreshPublishRecords()

  if (detailRecordId.value === recordId) {
    window.location.hash = ''
  }
}

function syncHash() {
  currentHash.value = window.location.hash
  refreshPublishRecords()
}

function scrollToPublishPanel() {
  document.querySelector('#publish-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  refreshPublishRecords()
  window.addEventListener('hashchange', syncHash)
})

onUnmounted(() => {
  window.removeEventListener('hashchange', syncHash)
})
</script>

<template>
  <MockPostDetail v-if="isDetailPage" :record="detailRecord" />

  <main v-else class="app-shell">
    <header class="topbar">
      <div>
        <p class="eyebrow">Creator Publisher</p>
        <h1>多平台内容发布工具</h1>
      </div>
      <button class="primary-button" type="button" @click="scrollToPublishPanel">模拟一键发布</button>
    </header>

    <section class="workspace">
      <ContentEditor
        v-model:title="sourceContent.title"
        v-model:body="sourceContent.body"
        v-model:tags-text="sourceContent.tagsText"
      />

      <aside class="side-column">
        <PlatformSelector
          :platforms="platforms"
          v-model:selected-platform-ids="selectedPlatformIds"
        />

        <PublishPanel
          id="publish-panel"
          :adapted-previews="adaptedPreviews"
          :recent-records="publishRecords"
          @published="refreshPublishRecords"
        />
      </aside>
    </section>

    <PlatformPreview :adapted-previews="adaptedPreviews" />
    <PublishHistory :records="publishRecords" @delete-record="handleDeleteRecord" />
  </main>
</template>

<style scoped>
:global(*) {
  box-sizing: border-box;
}

:global(body) {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  color: #1f2937;
  background: #f3f6fb;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

:global(button),
:global(input),
:global(textarea) {
  font: inherit;
}

.app-shell {
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 28px 0 40px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
}

.topbar h1 {
  margin: 4px 0 0;
  color: #0f172a;
  font-size: clamp(28px, 4vw, 42px);
  line-height: 1.1;
  letter-spacing: 0;
}

.eyebrow {
  margin: 0;
  color: #4f46e5;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
}

.primary-button {
  min-height: 44px;
  border: 0;
  border-radius: 8px;
  padding: 0 18px;
  color: #ffffff;
  background: #2563eb;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.22);
}

.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(280px, 0.8fr);
  gap: 18px;
  align-items: stretch;
}

.side-column {
  display: grid;
  gap: 18px;
  align-content: start;
}

.history-panel {
  margin-top: 18px;
}

@media (max-width: 900px) {
  .topbar,
  .workspace {
    display: grid;
  }

  .workspace {
    grid-template-columns: 1fr;
  }

  .primary-button {
    width: 100%;
  }
}
</style>
