<script setup>
defineProps({
  records: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['delete-record'])

function openDetail(record) {
  if (!record?.id) return
  window.location.hash = `#/mock/posts/${record.id}`
}

function deleteRecord(record) {
  if (!record?.id) return
  emit('delete-record', record.id)
}
</script>

<template>
  <section class="panel history-panel" aria-labelledby="history-title">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">History</p>
        <h2 id="history-title">发布记录</h2>
      </div>
      <span class="status-pill">{{ records.length }} 条</span>
    </div>

    <div v-if="records.length" class="history-list">
      <article v-for="record in records" :key="record.id" class="history-item">
        <div class="history-item__main">
          <div class="history-item__head">
            <strong>{{ record.platformName }}</strong>
            <span :class="`status-tag status-tag--${record.status}`">{{ record.statusText }}</span>
          </div>
          <h3>{{ record.title }}</h3>
          <p>{{ new Date(record.publishedAt).toLocaleString() }} · {{ record.mockArticleId }}</p>
        </div>

        <div class="history-item__actions">
          <button type="button" class="link-button" @click="openDetail(record)">查看详情</button>
          <button type="button" class="danger-button" @click="deleteRecord(record)">删除</button>
          <span>{{ record.previewLink }}</span>
        </div>

        <ul v-if="record.failureReasons?.length" class="message-list message-list--error">
          <li v-for="reason in record.failureReasons" :key="`${record.id}-${reason}`">{{ reason }}</li>
        </ul>
      </article>
    </div>

    <p v-else class="empty-state">发布后，完整记录会显示在这里，方便回看每个平台的结果。</p>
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

.panel h2,
.history-item h3 {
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

.history-list {
  display: grid;
  gap: 12px;
}

.history-item {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 14px;
  background: #f8fafc;
}

.history-item__main {
  display: grid;
  gap: 8px;
}

.history-item__head,
.history-item__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.history-item__head strong {
  color: #0f172a;
}

.status-tag {
  border-radius: 999px;
  padding: 3px 8px;
  font-size: 12px;
  font-weight: 700;
}

.status-tag--success {
  color: #047857;
  background: #dff7ea;
}

.status-tag--failed {
  color: #b91c1c;
  background: #fee2e2;
}

.history-item h3 {
  margin: 0;
  color: #1e293b;
  font-size: 16px;
  line-height: 1.4;
}

.history-item p,
.history-item__actions span {
  margin: 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.6;
}

.history-item__actions {
  justify-content: flex-start;
  margin-top: 10px;
}

.history-item__actions span {
  margin-left: auto;
}

.link-button,
.danger-button {
  border: 0;
  padding: 0;
  background: transparent;
  font-weight: 700;
  cursor: pointer;
}

.link-button {
  color: #2563eb;
}

.danger-button {
  color: #dc2626;
}

.message-list {
  margin: 12px 0 0;
  padding-left: 18px;
  line-height: 1.6;
}

.message-list--error {
  color: #b91c1c;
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
  .history-item__head,
  .history-item__actions {
    display: grid;
  }

  .history-item__actions span {
    margin-left: 0;
  }
}
</style>
