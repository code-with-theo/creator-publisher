const STORAGE_KEY = 'creator-publisher.mock-posts'

const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms))

const pipelineSteps = [
  { key: 'validating', label: '校验平台规则' },
  { key: 'building', label: '生成发布 Payload' },
  { key: 'uploading', label: '模拟上传素材' },
  { key: 'submitting', label: '提交到平台网关' },
  { key: 'waiting', label: '等待平台返回' },
]

export async function publishToPlatforms(adaptedPreviews, options = {}) {
  const onUpdate = options.onUpdate || (() => {})
  const results = []

  for (const preview of adaptedPreviews) {
    const platform = preview.platform
    const content = preview.content
    const publishId = createPublishId(platform.id)

    onUpdate(buildProgressResult({ publishId, platform, content, status: 'queued', stepLabel: '等待发布' }))
    await sleep(160)

    let payload = null
    let validation = null

    for (const step of pipelineSteps) {
      if (step.key === 'validating') {
        payload = buildPublishPayload(content)
        validation = validatePayload(content.platformId, payload)
      }

      onUpdate(
        buildProgressResult({
          publishId,
          platform,
          content,
          status: 'publishing',
          step: step.key,
          stepLabel: step.label,
          payload,
          validation,
        }),
      )
      await sleep(260)
    }

    const now = new Date().toISOString()
    const isSuccess = validation.ok
    const record = {
      id: publishId,
      platformId: platform.id,
      platformName: platform.name,
      status: isSuccess ? 'success' : 'failed',
      statusText: isSuccess ? '已模拟发布' : '发布失败',
      publishedAt: now,
      title: content.title,
      mockArticleId: `${platform.id}_${publishId}`,
      previewLink: `#/mock/posts/${publishId}`,
      failureReasons: validation.errors,
      warnings: validation.warnings,
      payload,
      contentSnapshot: content,
    }

    savePublishRecord(record)
    results.push(record)
    onUpdate(record)
    await sleep(180)
  }

  return results
}

export function buildPublishPayload(content) {
  const plainText = blocksToPlainText(content.blocks)
  const html = blocksToHtml(content.blocks)
  const images = buildMockImages(content)
  const cover = buildMockCover(content)

  const builders = {
    wechat: () => ({
      title: content.title,
      author: 'Creator Publisher',
      digest: content.description || plainText.slice(0, 120),
      content_html: html,
      cover_image: cover,
      images,
      tags: content.tags,
    }),
    zhihu: () => ({
      title: content.title,
      content: plainText,
      topics: content.tags,
      images,
    }),
    rednote: () => ({
      title: content.title,
      desc: plainText,
      images,
      hashtags: content.topics.length ? content.topics : content.tags.map((tag) => `#${tag}`),
    }),
    bilibili: () => ({
      title: content.title,
      desc: content.description || plainText,
      cover,
      category: content.category,
      tags: content.tags,
    }),
  }

  const build = builders[content.platformId] || (() => ({
    title: content.title,
    content: plainText,
    images,
    tags: content.tags,
  }))

  return build()
}

export function validatePayload(platformId, payload) {
  const validators = {
    wechat: validateWechat,
    zhihu: validateZhihu,
    rednote: validateRednote,
    bilibili: validateBilibili,
  }

  const result = (validators[platformId] || validateGeneric)(payload)
  return {
    ok: result.errors.length === 0,
    errors: result.errors,
    warnings: result.warnings,
  }
}

export function getPublishRecords() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export function getPublishRecord(id) {
  return getPublishRecords().find((record) => record.id === id) || null
}

export function deletePublishRecord(id) {
  const records = getPublishRecords().filter((record) => record.id !== id)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}

function savePublishRecord(record) {
  const records = getPublishRecords()
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...records].slice(0, 50)))
}

function buildProgressResult({ publishId, platform, content, status, step, stepLabel, payload, validation }) {
  return {
    id: publishId,
    platformId: platform.id,
    platformName: platform.name,
    status,
    statusText: stepLabel,
    step,
    title: content.title,
    payload,
    validation,
    failureReasons: validation?.errors || [],
    warnings: validation?.warnings || [],
  }
}

function validateWechat(payload) {
  const errors = []
  const warnings = []

  if (!payload.title.trim()) errors.push('公众号标题不能为空')
  if (payload.title.length > 64) errors.push('公众号标题超过 64 个字')
  if (!stripHtml(payload.content_html).trim()) errors.push('公众号正文不能为空')
  if (!payload.cover_image) warnings.push('建议为公众号配置封面图')

  return { errors, warnings }
}

function validateZhihu(payload) {
  const errors = []
  const warnings = []

  if (!payload.title.trim()) errors.push('知乎标题不能为空')
  if (!payload.content.trim()) errors.push('知乎正文不能为空')
  if (payload.title.length > 100) errors.push('知乎标题超过 100 个字')
  if (!payload.images.every((image) => ['jpg', 'jpeg', 'png', 'webp'].includes(image.format))) {
    errors.push('知乎图片格式仅支持 jpg、png、webp')
  }
  if (payload.topics.length === 0) warnings.push('建议为知乎内容添加至少 1 个话题')

  return { errors, warnings }
}

function validateRednote(payload) {
  const errors = []
  const warnings = []

  if (!payload.title.trim()) errors.push('小红书标题不能为空')
  if (payload.title.length > 20) errors.push('小红书标题超过 20 个字')
  if (!payload.desc.trim()) errors.push('小红书正文不能为空')
  if (payload.desc.length > 1000) errors.push('小红书正文超过 1000 个字')
  if (payload.hashtags.length > 10) errors.push('小红书话题标签超过 10 个')
  if (payload.images.length === 0) warnings.push('小红书建议至少配 1 张图片')

  return { errors, warnings }
}

function validateBilibili(payload) {
  const errors = []
  const warnings = []

  if (!payload.title.trim()) errors.push('B站标题不能为空')
  if (payload.title.length > 80) errors.push('B站标题超过 80 个字')
  if (!payload.desc.trim()) errors.push('B站简介不能为空')
  if (!payload.cover) errors.push('B站发布必须选择封面')
  if (!payload.category) errors.push('B站发布必须选择分区')
  if (payload.tags.length === 0) warnings.push('B站建议添加至少 1 个标签')

  return { errors, warnings }
}

function validateGeneric(payload) {
  const errors = []
  const warnings = []

  if (!payload.title.trim()) errors.push('标题不能为空')
  if (!payload.content?.trim()) errors.push('正文不能为空')

  return { errors, warnings }
}

function buildMockCover(content) {
  if (content.stats.characterCount === 0) return ''

  return {
    id: `cover_${content.platformId}`,
    name: `${content.platformName}封面图.jpg`,
    format: 'jpg',
    width: content.platformId === 'rednote' ? 1242 : 1280,
    height: content.platformId === 'rednote' ? 1660 : 720,
  }
}

function buildMockImages(content) {
  if (content.stats.characterCount === 0) return []

  const imageCount = content.platformId === 'rednote' ? 2 : 1
  return Array.from({ length: imageCount }, (_, index) => ({
    id: `image_${content.platformId}_${index + 1}`,
    name: `${content.platformName}配图-${index + 1}.jpg`,
    format: 'jpg',
    width: 1200,
    height: content.platformId === 'rednote' ? 1600 : 675,
  }))
}

function blocksToPlainText(blocks) {
  return blocks
    .map((block) => {
      if (block.type === 'list') return block.items.join('；')
      return block.text || ''
    })
    .filter(Boolean)
    .join('\n')
    .trim()
}

function blocksToHtml(blocks) {
  return blocks
    .map((block) => {
      if (block.type === 'heading') return `<h2>${escapeHtml(block.text)}</h2>`
      if (block.type === 'quote') return `<blockquote>${escapeHtml(block.text)}</blockquote>`
      if (block.type === 'list') {
        return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
      }
      return `<p>${escapeHtml(block.text || '')}</p>`
    })
    .join('')
}

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, '')
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function createPublishId(platformId) {
  return `${platformId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
