<script setup>
import { computed, reactive, ref } from 'vue'
import ContentEditor from './components/ContentEditor.vue'
import PlatformPreview from './components/PlatformPreview.vue'
import PlatformSelector from './components/PlatformSelector.vue'
import { platforms } from './data/platforms'
import { adaptContent } from './utils/contentAdapter'

const publishSteps = ['内容检查', '格式适配', '平台发布', '结果回传']

const selectedPlatformIds = ref(platforms.map((platform) => platform.id))

const sourceContent = reactive({
  title: '我的一天',
  body: `# 早上
我吃了一碗面

# 中午
我吃了一碗饭

# 晚上
我吃了一碗饺子`,
  tagsText: '',
})

const tagList = computed(() =>
  sourceContent.tagsText
    .split(/[,，]/)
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
</script>

<template>
  <main class="app-shell">
    <header class="topbar">
      <div>
        <p class="eyebrow">Creator Publisher</p>
        <h1>多平台内容发布工具</h1>
      </div>
      <button class="primary-button" type="button">模拟一键发布</button>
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

        <section class="panel publish-panel" aria-labelledby="publish-title">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Step 4</p>
              <h2 id="publish-title">发布流程</h2>
            </div>
          </div>

          <ol class="publish-steps">
            <li v-for="step in publishSteps" :key="step">{{ step }}</li>
          </ol>
        </section>
      </aside>
    </section>

    <PlatformPreview :adapted-previews="adaptedPreviews" />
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
  cursor: default;
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.22);
}

.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(280px, 0.8fr);
  gap: 18px;
  align-items: start;
}

.side-column {
  display: grid;
  gap: 18px;
}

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

.publish-steps {
  display: grid;
  gap: 12px;
  margin: 0;
  padding-left: 20px;
  color: #475569;
  line-height: 1.8;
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
