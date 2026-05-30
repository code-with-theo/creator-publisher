<script setup>
const platforms = [
  { id: 'wechat', name: '公众号', note: '适合长文、结构清晰、正式表达' },
  { id: 'zhihu', name: '知乎', note: '适合观点讨论、逻辑分析、问答语气' },
  { id: 'bilibili', name: 'B站', note: '适合视频简介、口语表达、互动引导' },
  { id: 'rednote', name: '小红书', note: '适合短句、标签、种草式表达' },
]

const publishSteps = ['内容检查', '格式适配', '平台发布', '结果回传']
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
          <input type="text" value="如何把一篇内容高效分发到多个平台" />
        </label>

        <label class="field">
          <span>正文</span>
          <textarea rows="12">
很多创作者会把同一篇内容发布到公众号、知乎、B站和小红书，但每个平台的表达方式、标题习惯、标签规则都不一样。

这个工具希望让用户只写一份原始内容，再由系统自动适配不同平台的风格，最后统一完成发布。</textarea
          >
        </label>

        <label class="field">
          <span>标签</span>
          <input type="text" value="内容创作, 效率工具, 多平台发布" />
        </label>
      </section>

      <aside class="side-column">
        <section class="panel platform-panel" aria-labelledby="platform-title">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Step 2</p>
              <h2 id="platform-title">目标平台</h2>
            </div>
          </div>

          <div class="platform-list">
            <article v-for="platform in platforms" :key="platform.id" class="platform-card">
              <strong>{{ platform.name }}</strong>
              <span>{{ platform.note }}</span>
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
        <span class="status-pill">待适配</span>
      </div>

      <div class="preview-grid">
        <article v-for="platform in platforms" :key="`${platform.id}-preview`" class="preview-card">
          <div class="preview-card__header">
            <strong>{{ platform.name }}</strong>
            <span>预览</span>
          </div>
          <h3>适配后的标题会显示在这里</h3>
          <p>
            后续我们会在这里根据平台规则生成不同版本的正文，比如公众号偏结构化，知乎偏论证，小红书偏短句和标签。
          </p>
        </article>
      </div>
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

.preview-card {
  border-top: 4px solid #a78bfa;
}

.platform-card {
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
  grid-template-columns: repeat(4, minmax(0, 1fr));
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

.preview-card p {
  margin: 10px 0 0;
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
