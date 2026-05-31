<script setup>
import { computed } from 'vue'

const props = defineProps({
  record: {
    type: Object,
    default: null,
  },
})

const payloadJson = computed(() => JSON.stringify(props.record?.payload || {}, null, 2))

function backToWorkspace() {
  window.location.hash = ''
}
</script>

<template>
  <main class="detail-shell">
    <button class="back-button" type="button" @click="backToWorkspace">返回工作台</button>

    <section v-if="record" class="detail-layout">
      <article class="detail-panel post-panel">
        <div class="detail-heading">
          <div>
            <p class="eyebrow">{{ record.platformName }}</p>
            <h1>{{ record.title }}</h1>
          </div>
          <span class="status-pill" :class="`status-pill--${record.status}`">
            {{ record.statusText }}
          </span>
        </div>

        <dl class="meta-grid">
          <div>
            <dt>发布时间</dt>
            <dd>{{ new Date(record.publishedAt).toLocaleString() }}</dd>
          </div>
          <div>
            <dt>模拟文章 ID</dt>
            <dd>{{ record.mockArticleId }}</dd>
          </div>
          <div>
            <dt>预览链接</dt>
            <dd>{{ record.previewLink }}</dd>
          </div>
        </dl>

        <ul v-if="record.failureReasons?.length" class="message-list message-list--error">
          <li v-for="reason in record.failureReasons" :key="reason">{{ reason }}</li>
        </ul>

        <ul v-if="record.warnings?.length" class="message-list message-list--warn">
          <li v-for="warning in record.warnings" :key="warning">{{ warning }}</li>
        </ul>

        <div class="mock-preview">
          <h2>发布后预览</h2>
          <p v-if="record.contentSnapshot.description" class="digest">
            {{ record.contentSnapshot.description }}
          </p>

          <template
            v-for="(block, index) in record.contentSnapshot.blocks"
            :key="`${record.id}-block-${index}`"
          >
            <h3 v-if="block.type === 'heading'">{{ block.text }}</h3>
            <p v-else-if="block.type === 'paragraph'">{{ block.text }}</p>
            <blockquote v-else-if="block.type === 'quote'">{{ block.text }}</blockquote>
            <ul v-else-if="block.type === 'list'">
              <li v-for="item in block.items" :key="item">{{ item }}</li>
            </ul>
          </template>

          <div v-if="record.contentSnapshot.topics?.length || record.contentSnapshot.tags?.length" class="tag-row">
            <span
              v-for="tag in record.contentSnapshot.topics?.length
                ? record.contentSnapshot.topics
                : record.contentSnapshot.tags.map((item) => `#${item}`)"
              :key="tag"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </article>

      <aside class="detail-panel payload-panel">
        <div class="detail-heading detail-heading--compact">
          <div>
            <p class="eyebrow">Payload</p>
            <h2>真实接口提交数据</h2>
          </div>
        </div>
        <pre>{{ payloadJson }}</pre>
      </aside>
    </section>

    <section v-else class="detail-panel missing-panel">
      <p class="eyebrow">Not Found</p>
      <h1>没有找到这条模拟发布记录</h1>
      <p>记录保存在浏览器本地，如果清空缓存或换浏览器打开，就需要重新模拟发布一次。</p>
    </section>
  </main>
</template>

<style scoped>
.detail-shell {
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 28px 0 40px;
}

.back-button {
  min-height: 38px;
  border: 1px solid #cbd7e6;
  border-radius: 8px;
  padding: 0 14px;
  color: #1d4ed8;
  background: #ffffff;
  font-weight: 700;
  cursor: pointer;
}

.detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(320px, 0.75fr);
  gap: 18px;
  align-items: start;
  margin-top: 18px;
}

.detail-panel {
  border: 1px solid #d8e1ef;
  border-radius: 8px;
  padding: 20px;
  background: #ffffff;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
}

.detail-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.detail-heading--compact {
  margin-bottom: 12px;
}

.eyebrow {
  margin: 0;
  color: #4f46e5;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
}

h1,
h2,
h3 {
  color: #0f172a;
  letter-spacing: 0;
}

h1 {
  margin: 4px 0 0;
  font-size: clamp(26px, 4vw, 38px);
  line-height: 1.16;
}

h2 {
  margin: 0;
  font-size: 22px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  border-radius: 999px;
  padding: 0 11px;
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
}

.status-pill--success {
  color: #047857;
  background: #dff7ea;
}

.status-pill--failed {
  color: #b91c1c;
  background: #fee2e2;
}

.meta-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin: 0 0 18px;
}

.meta-grid div {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px;
  background: #f8fafc;
}

.meta-grid dt {
  color: #64748b;
  font-size: 12px;
}

.meta-grid dd {
  margin: 5px 0 0;
  color: #1e293b;
  overflow-wrap: anywhere;
}

.message-list {
  margin: 0 0 14px;
  padding-left: 18px;
  line-height: 1.6;
}

.message-list--error {
  color: #b91c1c;
}

.message-list--warn {
  color: #b45309;
}

.mock-preview {
  border-top: 1px solid #e2e8f0;
  padding-top: 18px;
  color: #334155;
  line-height: 1.75;
}

.mock-preview h2 {
  margin-bottom: 12px;
}

.mock-preview h3 {
  margin: 18px 0 8px;
  font-size: 18px;
}

.mock-preview p,
.mock-preview blockquote {
  margin: 10px 0 0;
}

.mock-preview blockquote {
  border-left: 3px solid #cbd5e1;
  padding-left: 12px;
  color: #475569;
}

.digest {
  border-left: 3px solid #93c5fd;
  padding-left: 12px;
  color: #64748b;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.tag-row span {
  border-radius: 999px;
  padding: 4px 9px;
  color: #1d4ed8;
  background: #dbeafe;
  font-size: 13px;
  font-weight: 700;
}

.payload-panel pre {
  max-height: 720px;
  overflow: auto;
  margin: 0;
  border-radius: 8px;
  padding: 14px;
  color: #e2e8f0;
  background: #0f172a;
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.missing-panel {
  margin-top: 18px;
}

.missing-panel p:last-child {
  margin-bottom: 0;
  color: #64748b;
  line-height: 1.7;
}

@media (max-width: 900px) {
  .detail-layout,
  .meta-grid {
    grid-template-columns: 1fr;
  }

  .detail-heading {
    display: grid;
  }
}
</style>
