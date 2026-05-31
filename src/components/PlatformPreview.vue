<script setup>
defineProps({
  adaptedPreviews: {
    type: Array,
    required: true,
  },
})
</script>

<template>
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
        <p v-if="content.description" class="preview-description">简介：{{ content.description }}</p>

        <div class="preview-body">
          <template v-for="(block, index) in content.blocks" :key="`${content.platformId}-${index}`">
            <h4 v-if="block.type === 'heading'">{{ block.text }}</h4>
            <p v-else-if="block.type === 'paragraph'">{{ block.text }}</p>
            <blockquote v-else-if="block.type === 'quote'">{{ block.text }}</blockquote>
            <ul v-else-if="block.type === 'list'">
              <li v-for="item in block.items" :key="`${content.platformId}-${index}-${item}`">
                {{ item }}
              </li>
            </ul>
          </template>
        </div>

        <div class="tag-row" v-if="content.topics.length || content.tags.length">
          <span
            v-for="tag in content.topics.length
              ? content.topics
              : content.tags.map((item) => `#${item}`)"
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

.preview-panel {
  margin-top: 18px;
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(var(--preview-column-count), minmax(0, 1fr));
  gap: 12px;
}

.preview-card {
  border: 1px solid #e2e8f0;
  border-top: 4px solid #a78bfa;
  border-radius: 8px;
  padding: 14px;
  background: #f8fafc;
}

.preview-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.preview-card strong {
  color: #0f172a;
}

.preview-card__header span,
.preview-card p {
  color: #64748b;
  line-height: 1.6;
}

.preview-card h3 {
  margin: 0;
  color: #1e293b;
  font-size: 18px;
  line-height: 1.35;
  letter-spacing: 0;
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
  .preview-grid {
    grid-template-columns: 1fr;
  }
}
</style>
