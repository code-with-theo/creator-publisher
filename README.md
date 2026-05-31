## 题目二: 多平台内容发布工具

很多创作者需要在公众号、知乎、B站、小红书等平台同步发布内容，但格式适配很麻烦。请设计并实现一个工具，帮助创作者提升发布效率和便捷性。

要求：用户在工具中输入内容，可自动适配各平台格式与风格，并支持一键发布（可选模拟发布）。需给出扩展更多平台的架构设计。

## 视频链接
【demo】 https://www.bilibili.com/video/BV1jqVS6MEJA/?share_source=copy_web&vd_source=c37c58b7c4dcc94fd2f9e564c7753830

## 架构

src/

    main.js
    
    App.vue              # 页面总控，组织状态和布局
    
components/

    ContentEditor.vue    # 输入标题、Markdown 正文、标签
    
    PlatformSelector.vue # 选择公众号 / 知乎 / B站 / 小红书
    
    PlatformPreview.vue  # 展示每个平台适配后的内容和校验提示
    
    PublishPanel.vue     # 一键发布按钮和发布状态
    
    PublishLog.vue       # 发布日志
    
data/

    platforms.js         # 平台配置，比如名称、字数限制、风格、图标色
    
utils/

    contentAdapter.js    # 内容适配逻辑：同一份内容变成不同平台格式
    
    publisher.js         # 模拟发布逻辑


## 步骤

1. **搭页面骨架**
    先把 `App.vue` 改成工具界面，负责整体布局和状态组织。

2. **做内容输入功能**
    新建 `ContentEditor.vue`，用户可以输入标题、Markdown 正文、标签。

3. **做平台选择功能**
    新建 `PlatformSelector.vue` 和 `data/platforms.js`，把平台配置从页面中拆出来。

4. **做自动适配逻辑**
    新建 `utils/contentAdapter.js`。

    不同平台生成不同风格，例如：
    - 公众号：结构化、小标题、偏正式
    - 知乎：问题式标题、逻辑说明
    - B站：口语化标题、简介、分区标签
    - 小红书：短句、emoji 风格可控、话题标签

6. **拆分预览组件并做校验**
    新建 `PlatformPreview.vue`。

    显示每个平台的适配结果，并提示字数、标签数量、格式建议。这一步会把已实现的预览逻辑从 `App.vue` 拆出来，形成更清晰的组件边界。

7. **做模拟一键发布**
    新建 `publisher.js` 和 `PublishPanel.vue`。

    点击发布后模拟每个平台的发布状态：等待中、发布中、成功、失败。
