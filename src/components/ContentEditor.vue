<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  body: {
    type: String,
    default: '',
  },
  tagsText: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:title', 'update:body', 'update:tagsText'])

const bodyLength = computed(() => props.body.trim().length)

const tagCount = computed(
  () =>
    props.tagsText
      .split(/[,，\s]+/)
      .map((tag) => tag.trim())
      .filter(Boolean).length,
)
</script>

<template>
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
      <input :value="title" type="text" @input="emit('update:title', $event.target.value)" />
    </label>

    <label class="field">
      <span>正文（Markdown）</span>
      <textarea
        :value="body"
        rows="12"
        placeholder="# 小标题&#10;这里输入正文段落"
        @input="emit('update:body', $event.target.value)"
      ></textarea>
    </label>

    <label class="field">
      <span>标签</span>
      <input :value="tagsText" type="text" @input="emit('update:tagsText', $event.target.value)" />
    </label>

    <dl class="editor-stats">
      <div>
        <dt>正文字数</dt>
        <dd>{{ bodyLength }}</dd>
      </div>
      <div>
        <dt>标签数量</dt>
        <dd>{{ tagCount }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.panel {
  height: 100%;
  border: 1px solid #d8e1ef;
  border-radius: 8px;
  padding: 20px;
  background: #ffffff;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
}

.editor-panel {
  display: flex;
  flex-direction: column;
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

.field {
  display: grid;
  gap: 8px;
  margin-top: 16px;
  color: #475569;
  font-weight: 700;
}

.field:has(textarea) {
  flex: 1;
  min-height: 320px;
  grid-template-rows: auto minmax(0, 1fr);
  align-content: start;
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
  height: 100%;
  min-height: 260px;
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
</style>
