const DEFAULT_TAG_LIMIT = 6

const PLATFORM_RULES = {
  wechat: {
    tagLimit: 6,
    shortContentWarning: 80,
  },
  zhihu: {
    tagLimit: 5,
    shortContentWarning: 200,
  },
  bilibili: {
    tagLimit: 10,
    shortContentWarning: 50,
  },
  rednote: {
    tagLimit: 8,
    shortContentWarning: 30,
  },
}

export function adaptContent(sourceContent, platform) {
  const normalized = normalizeContent(sourceContent)
  const platformId = platform.id

  const adapters = {
    wechat: adaptForWechat,
    zhihu: adaptForZhihu,
    bilibili: adaptForBilibili,
    rednote: adaptForRednote,
  }

  const adapter = adapters[platformId] || adaptForGenericPlatform
  return adapter(normalized, platform)
}

export function parseMarkdown(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const blocks = []
  let paragraphLines = []
  let listItems = []
  let quoteLines = []

  const flushParagraph = () => {
    if (!paragraphLines.length) return
    blocks.push({
      type: 'paragraph',
      text: paragraphLines.join(' ').trim(),
    })
    paragraphLines = []
  }

  const flushList = () => {
    if (!listItems.length) return
    blocks.push({
      type: 'list',
      items: listItems,
    })
    listItems = []
  }

  const flushQuote = () => {
    if (!quoteLines.length) return
    blocks.push({
      type: 'quote',
      text: quoteLines.join(' ').trim(),
    })
    quoteLines = []
  }

  const flushLooseBlocks = () => {
    flushParagraph()
    flushList()
    flushQuote()
  }

  lines.forEach((line) => {
    const trimmed = line.trim()

    if (!trimmed) {
      flushLooseBlocks()
      return
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s*(.+)$/)
    if (headingMatch) {
      flushLooseBlocks()
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      })
      return
    }

    const listMatch = trimmed.match(/^([-*+]|\d+[.)])\s+(.+)$/)
    if (listMatch) {
      flushParagraph()
      flushQuote()
      listItems.push(listMatch[2].trim())
      return
    }

    if (trimmed.startsWith('>')) {
      flushParagraph()
      flushList()
      quoteLines.push(trimmed.replace(/^>\s?/, '').trim())
      return
    }

    flushList()
    flushQuote()
    paragraphLines.push(trimmed)
  })

  flushLooseBlocks()
  return blocks.filter((block) => block.text || block.items?.length)
}

function normalizeContent(sourceContent) {
  const blocks = parseMarkdown(sourceContent.body || '')
  const firstHeading = blocks.find((block) => block.type === 'heading')
  const explicitTitle = (sourceContent.title || '').trim()
  const title = explicitTitle || firstHeading?.text || '未命名内容'
  const contentBlocks =
    !explicitTitle && firstHeading ? blocks.filter((block) => block !== firstHeading) : blocks

  return {
    title,
    blocks: contentBlocks,
    sections: buildSections(contentBlocks),
    tags: uniqueTags(sourceContent.tags || []),
    plainText: blocksToPlainText(contentBlocks),
  }
}

function buildSections(blocks) {
  const sections = []
  let currentSection = {
    heading: '',
    blocks: [],
  }

  blocks.forEach((block) => {
    if (block.type === 'heading') {
      if (currentSection.heading || currentSection.blocks.length) {
        sections.push(currentSection)
      }
      currentSection = {
        heading: block.text,
        blocks: [],
      }
      return
    }

    currentSection.blocks.push(block)
  })

  if (currentSection.heading || currentSection.blocks.length) {
    sections.push(currentSection)
  }

  return sections
}

function adaptForWechat(content, platform) {
  const tags = limitTags(content.tags, getTagLimit(platform.id))
  const blocks = normalizeHeadingLevels(content.blocks, 2)
  const stats = buildStats(blocks, tags)

  return withCommonFields({
    platform,
    content,
    title: content.title,
    blocks,
    tags,
    stats,
    warnings: buildWarnings(platform.id, stats),
  })
}

function adaptForZhihu(content, platform) {
  const tags = limitTags(content.tags, getTagLimit(platform.id))
  const intro = buildZhihuIntro(content)
  const blocks = [
    {
      type: 'paragraph',
      text: intro,
    },
    ...normalizeHeadingLevels(content.blocks, 2),
  ].filter((block) => block.text || block.items?.length)
  const stats = buildStats(blocks, tags)

  return withCommonFields({
    platform,
    content,
    title: toQuestionTitle(content.title),
    blocks,
    tags,
    stats,
    warnings: buildWarnings(platform.id, stats),
  })
}

function adaptForBilibili(content, platform) {
  const tags = limitTags(content.tags, getTagLimit(platform.id))
  const blocks = buildCompactSectionBlocks(content)
  const stats = buildStats(blocks, tags)

  return withCommonFields({
    platform,
    content,
    title: toCasualTitle(content.title),
    description: buildBilibiliDescription(content),
    category: inferBilibiliCategory(content),
    blocks,
    tags,
    stats,
    warnings: buildWarnings(platform.id, stats),
  })
}

function adaptForRednote(content, platform) {
  const tags = limitTags(content.tags, getTagLimit(platform.id))
  const blocks = buildShortSentenceBlocks(content)
  const stats = buildStats(blocks, tags)

  return withCommonFields({
    platform,
    content,
    title: toShortTitle(content.title),
    blocks,
    tags,
    topics: tags.map((tag) => `#${tag}`),
    stats,
    warnings: buildWarnings(platform.id, stats),
  })
}

function adaptForGenericPlatform(content, platform) {
  const tags = limitTags(content.tags, getTagLimit(platform.id))
  const blocks = normalizeHeadingLevels(content.blocks, 2)
  const stats = buildStats(blocks, tags)

  return withCommonFields({
    platform,
    content,
    title: content.title,
    blocks,
    tags,
    stats,
    warnings: buildWarnings(platform.id, stats),
  })
}

function withCommonFields(result) {
  return {
    platformId: result.platform.id,
    platformName: result.platform.name,
    title: result.title,
    description: result.description || '',
    category: result.category || '',
    blocks: result.blocks,
    tags: result.tags,
    topics: result.topics || [],
    stats: result.stats,
    warnings: result.warnings,
  }
}

function buildZhihuIntro(content) {
  const headings = getSectionHeadings(content)

  if (headings.length >= 2) {
    return `可以从${headings.slice(0, 4).join('、')}这几个部分来看。`
  }

  const firstSentence = getFirstSentence(content.plainText)
  if (firstSentence) {
    return `先说结论：${firstSentence}`
  }

  return '先说结论：这篇内容需要围绕问题补充更多背景、过程和判断。'
}

function buildBilibiliDescription(content) {
  const headings = getSectionHeadings(content)

  if (headings.length) {
    return `这条内容围绕「${content.title}」展开，主要包括${headings.slice(0, 4).join('、')}。`
  }

  const summary = getFirstSentence(content.plainText)
  return summary ? `这条内容聊聊「${content.title}」：${summary}` : `这条内容聊聊「${content.title}」。`
}

function buildCompactSectionBlocks(content) {
  if (!content.sections.length) {
    return content.blocks.filter((block) => block.type !== 'heading')
  }

  return content.sections.flatMap((section) => {
    if (!section.heading) return section.blocks

    const sectionText = blocksToPlainText(section.blocks)
    if (!sectionText) {
      return [
        {
          type: 'paragraph',
          text: section.heading,
        },
      ]
    }

    return [
      {
        type: 'paragraph',
        text: `${section.heading}：${sectionText}`,
      },
    ]
  })
}

function buildShortSentenceBlocks(content) {
  const sectionBlocks = buildCompactSectionBlocks(content)
  const sentences = sectionBlocks
    .flatMap((block) => blockToSentences(block))
    .map((sentence) => sentence.replace(/[。.!！?？]+$/g, '').trim())
    .filter(Boolean)

  return sentences.slice(0, 8).map((sentence) => ({
    type: 'paragraph',
    text: sentence.length > 34 ? `${sentence.slice(0, 34)}...` : sentence,
  }))
}

function blockToSentences(block) {
  if (block.type === 'list') {
    return block.items
  }

  const text = block.text || ''
  return text
    .split(/(?<=[。！？!?])\s*/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
}

function normalizeHeadingLevels(blocks, level) {
  return blocks.map((block) =>
    block.type === 'heading'
      ? {
        ...block,
        level,
      }
      : block,
  )
}

function blocksToPlainText(blocks) {
  return blocks
    .map((block) => {
      if (block.type === 'list') return block.items.join('，')
      return block.text || ''
    })
    .filter(Boolean)
    .join(' ')
    .trim()
}

function getSectionHeadings(content) {
  return content.sections.map((section) => section.heading).filter(Boolean)
}

function getFirstSentence(text) {
  return text.split(/(?<=[。！？!?])\s*/).find(Boolean)?.trim() || text.slice(0, 42).trim()
}

function toQuestionTitle(title) {
  const cleanTitle = title.trim()
  if (/[？?]$/.test(cleanTitle)) return cleanTitle
  if (/^(如何|为什么|怎么|怎样|是否|能不能|要不要)/.test(cleanTitle)) {
    return `${cleanTitle}？`
  }
  return `${cleanTitle}是怎样的？`
}

function toCasualTitle(title) {
  const cleanTitle = title.trim()

  if (cleanTitle.includes('如何')) {
    return cleanTitle.replace('如何', '怎么')
  }

  if (cleanTitle.length <= 10) {
    return `记录一下：${cleanTitle}`
  }

  return `聊聊：${cleanTitle.slice(0, 24)}${cleanTitle.length > 24 ? '...' : ''}`
}

function toShortTitle(title) {
  const cleanTitle = title.trim()
  return cleanTitle.length > 20 ? cleanTitle.slice(0, 20) : cleanTitle
}

function inferBilibiliCategory(content) {
  const text = `${content.title} ${content.plainText}`

  if (/(日常|早上|中午|晚上|吃|生活)/.test(text)) return '生活'
  if (/(学习|知识|教程|方法|如何|怎么)/.test(text)) return '知识'
  return '综合'
}

function buildStats(blocks, tags) {
  const characterCount = blocksToPlainText(blocks).replace(/\s/g, '').length

  return {
    characterCount,
    tagCount: tags.length,
    blockCount: blocks.length,
  }
}

function buildWarnings(platformId, stats) {
  const warnings = []
  const rules = PLATFORM_RULES[platformId] || {}

  if (stats.characterCount === 0) {
    warnings.push('正文为空，发布前需要补充内容。')
  } else if (stats.characterCount < rules.shortContentWarning) {
    warnings.push('内容偏短，可以补充背景、细节或结论。')
  }

  if (stats.tagCount === 0 && ['bilibili', 'rednote'].includes(platformId)) {
    warnings.push('该平台建议至少保留 1 个标签。')
  }

  return warnings
}

function getTagLimit(platformId) {
  return PLATFORM_RULES[platformId]?.tagLimit || DEFAULT_TAG_LIMIT
}

function limitTags(tags, limit) {
  return uniqueTags(tags).slice(0, limit)
}

function uniqueTags(tags) {
  return [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))]
}
