<script setup>
import { computed, reactive, ref } from 'vue'
import { adaptContent } from './utils/contentAdapter'

const platforms = [
  { id: 'wechat', name: '公众号', note: '适合长文、结构清晰、正式表达' },
  { id: 'zhihu', name: '知乎', note: '适合观点讨论、逻辑分析、问答语气' },
  { id: 'bilibili', name: 'B站', note: '适合视频简介、口语表达、互动引导' },
  { id: 'rednote', name: '小红书', note: '适合短句、标签、种草式表达' },
]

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

const bodyLength = computed(() => sourceContent.body.trim().length)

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
      <section class="panel editor-panel" aria-labelledby="editor-title">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Step 1</p>
            <h2 id="editor-title">原始内容</h2>
          </div>
          <span class="status-pill">草稿</span>
        </div>

        <label class="field">
          <span>标题</span>
          <input v-model="sourceContent.title" type="text" />
        </label>

        <label class="field">
          <span>正文（Markdown）</span>
          <textarea
            v-model="sourceContent.body"
            rows="12"
            placeholder="# 小标题&#10;这里输入正文段落"
          ></textarea>
        </label>

        <label class="field">
          <span>标签</span>
          <input v-model="sourceContent.tagsText" type="text" />
        </label>

        <dl class="editor-stats">
          <div>
            <dt>正文字数</dt>
            <dd>{{ bodyLength }}</dd>
          </div>
          <div>
            <dt>标签数量</dt>
            <dd>{{ tagList.length }}</dd>
          </div>
        </dl>
      </section>

      <aside class="side-column">
        <section class="panel platform-panel" aria-labelledby="platform-title">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Step 2</p>
              <h2 id="platform-title">目标平台</h2>
            </div>
            <span class="status-pill">已选 {{ selectedPlatforms.length }}</span>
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
                  v-model="selectedPlatformIds"
                  class="platform-check"
                  type="checkbox"
                  :value="platform.id"
                />
                <span class="platform-copy">
                  <strong>{{ platform.name }}</strong>
                  <span>{{ platform.note }}</span>
                </span>
              </label>
            </article>
          </div>
        </section>

        <section class="panel publish-panel " aria-labelledby="publish-title">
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

    <section class="panel preview-panel" aria-labelledby="preview-title">
      <div class="panel-heading">
        <div>
          <p class="eyebrow">Step 3</p>
          <h2 id="preview-title">平台预览</h2>
        </div>
        <span class="status-pill">{{ adaptedPreviews.length }} 个预览</span>
      </div>

      <div
        v-if="adaptedPreviews.length"
        class="preview-grid"
        :style="{ '--preview-column-count': adaptedPreviews.length }"
      >
        <article
          v-for="{ content } in adaptedPreviews"
          :key="`${content.platformId}-preview`"
          class="preview-card"
        >
          <div class="preview-card__header">
            <strong>{{ content.platformName }}</strong>
            <span v-if="content.category">{{ content.category }}</span>
            <span v-else>预览</span>
          </div>

          <h3>{{ content.title }}</h3>
          <p v-if="content.description" class="preview-description">
            简介：{{ content.description }}
          </p>

          <div class="preview-body">
            <template v-for="(block, index) in content.blocks" :key="`${content.platformId}-${index}`">
              <h4 v-if="block.type === 'heading'">{{ block.text }}</h4>
              <p v-else-if="block.type === 'paragraph'">{{ block.text }}</p>
              <blockquote v-else-if="block.type === 'quote'">{{ block.text }}</blockquote>
              <ul v-else-if="block.type === 'list'">
                <li
                  v-for="item in block.items"
                  :key="`${content.platformId}-${index}-${item}`"
                >
                  {{ item }}
                </li>
              </ul>
            </template>
          </div>

          <div class="tag-row" v-if="content.topics.length || content.tags.length">
            <span
              v-for="tag in content.topics.length ? content.topics : content.tags.map((tag) => `#${tag}`)"
              :key="`${content.platformId}-${tag}`"
            >
              {{ tag }}
            </span>
          </div>

          <dl class="preview-stats">
            <div>
              <dt>字数</dt>
              <dd>{{ content.stats.characterCount }}</dd>
            </div>
            <div>
              <dt>标签</dt>
              <dd>{{ content.stats.tagCount }}</dd>
            </div>
          </dl>

          <ul v-if="content.warnings.length" class="warning-list">
            <li v-for="warning in content.warnings" :key="`${content.platformId}-${warning}`">
              {{ warning }}
            </li>
          </ul>
        </article>
      </div>
      <p v-else class="empty-state">请选择至少一个目标平台，平台预览会显示在这里。</p>
    </section>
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

.topbar h1,
.panel h2,
.preview-card h3 {
  margin: 0;
  letter-spacing: 0;
}

.topbar h1 {
  margin-top: 4px;
  color: #0f172a;
  font-size: clamp(28px, 4vw, 42px);
  line-height: 1.1;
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
  margin-top: 3px;
  color: #0f172a;
  font-size: 22px;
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

.field {
  display: grid;
  gap: 8px;
  margin-top: 16px;
  color: #475569;
  font-weight: 700;
}

.field input,
.field textarea {
  width: 100%;
  border: 1px solid #cbd7e6;
  border-radius: 8px;
  padding: 12px 14px;
  color: #111827;
  background: #f8fafc;
  outline: none;
  line-height: 1.6;
}

.field input:focus,
.field textarea:focus {
  border-color: #2563eb;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.field textarea {
  resize: vertical;
}

.editor-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 18px 0 0;
}

.editor-stats div {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
  background: #f8fafc;
}

.editor-stats dt {
  color: #64748b;
  font-size: 13px;
}

.editor-stats dd {
  margin: 4px 0 0;
  color: #0f172a;
  font-size: 22px;
  font-weight: 800;
}

.platform-list,
.publish-steps,
.preview-grid {
  display: grid;
  gap: 12px;
}

.platform-card,
.preview-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 14px;
  background: #f8fafc;
}

.platform-card {
  border-left: 4px solid #60a5fa;
}

.platform-card--selected {
  border-color: #93c5fd;
  border-left-color: #2563eb;
  background: #eff6ff;
}

.preview-card {
  border-top: 4px solid #a78bfa;
}

.platform-card {
  display: grid;
  gap: 6px;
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

.platform-card strong,
.preview-card strong {
  color: #0f172a;
}

.platform-card span,
.preview-card p,
.preview-card__header span {
  color: #64748b;
  line-height: 1.6;
}

.publish-steps {
  margin: 0;
  padding-left: 20px;
  color: #475569;
  line-height: 1.8;
}

.preview-panel {
  margin-top: 18px;
}

.preview-grid {
  grid-template-columns: repeat(var(--preview-column-count), minmax(0, 1fr));
}

.preview-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.preview-card h3 {
  color: #1e293b;
  font-size: 18px;
  line-height: 1.35;
}

.preview-card p,
.preview-body blockquote,
.preview-body li {
  margin: 10px 0 0;
}

.preview-description {
  border-left: 3px solid #93c5fd;
  padding-left: 10px;
}

.preview-body {
  display: grid;
  gap: 10px;
  margin-top: 14px;
}

.preview-body h4 {
  margin: 4px 0 0;
  color: #0f172a;
  font-size: 15px;
  line-height: 1.4;
}

.preview-body p,
.preview-body blockquote {
  margin: 0;
}

.preview-body blockquote {
  border-left: 3px solid #cbd5e1;
  padding-left: 10px;
  color: #475569;
}

.preview-body ul {
  margin: 0;
  padding-left: 20px;
  color: #475569;
  line-height: 1.6;
}

.empty-state {
  margin: 0;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  padding: 20px;
  color: #64748b;
  background: #f8fafc;
  text-align: center;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.tag-row span {
  border-radius: 999px;
  padding: 4px 9px;
  color: #1d4ed8;
  background: #dbeafe;
  font-size: 13px;
  font-weight: 700;
}

.preview-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin: 14px 0 0;
}

.preview-stats div {
  border-radius: 8px;
  padding: 8px 10px;
  background: #eef2ff;
}

.preview-stats dt {
  color: #64748b;
  font-size: 12px;
}

.preview-stats dd {
  margin: 2px 0 0;
  color: #1e293b;
  font-weight: 800;
}

.warning-list {
  display: grid;
  gap: 6px;
  margin: 14px 0 0;
  padding-left: 18px;
  color: #b45309;
  font-size: 13px;
  line-height: 1.5;
}

@media (max-width: 900px) {
  .topbar,
  .workspace {
    display: grid;
  }

  .workspace,
  .preview-grid {
    grid-template-columns: 1fr;
  }

  .primary-button {
    width: 100%;
  }
}
</style>
