# dsh-periodic-model-picker

[![License: GPL-3.0-or-later](https://img.shields.io/badge/license-GPL--3.0--or--later-blue.svg)](LICENSE)

把 DeepSeek Harness（DSH）聊天输入框里那一格模型选择器换成一张元素周期表。每个元素格子绑定一个「API 提供方 / 模型」，备注就是格子里的主标题；选模型的同时也在选思考强度（能级）。

[English](README.md)

## 特性

- **元素别名**：118 个格子，绑当前目录里任意 provider/model，备注最多 40 字；输入框里显示的元素、备注和能级点就是当前模型的状态。
- **能级轨**：竖直可拖动的激发轨，松手吸附到该模型**真实公布**的档位。「自然态」表示不指定难度，由适配器用默认值。电子轨道环随档位增加；`prefers-reduced-motion` 下关闭动画。
- **选中后不关表**：点元素立即应用，但周期表保持打开方便连续比较；点表外、按 Esc、或再点一次输入框里的元素按钮才关闭。
- **全局元素簿**：所有会话、所有工作区共用一份，存在本插件目录的 `book.json`（可用配置项 `storePath` 改路径），浏览器另留一份缓存。
- **窄窗口退化**：面板宽度 < 760px 时变成按提供方分组的列表，未分配模型一键落位。
- **中英双语**：走宿主的 locale 服务。

## 安装

在 DSH 里打开 **插件 → 添加插件**，填入以下任意一种：

- **包名**：`dsh-periodic-model-picker`；想锁版本就写 `dsh-periodic-model-picker@0.1.0`。它会从当前 profile 配置的 npm 注册表解析。
- **仓库地址**：`github:zixiany/dsh-periodic-model-picker`，或 `https://github.com/zixiany/dsh-periodic-model-picker`。pnpm 会去 clone，所以机器上要有 `git` 且能访问 GitHub；公开仓库不需要账号。
- **本地目录**：把本目录克隆或复制到磁盘任意位置，在同一个对话框里选它，或调用 `install_bundle` 工具传入绝对路径。

如果输入框那一格没有立刻变化，刷新一次页面。

要求 DSH `0.2.2-rc.5`（或至少 `conversation.input.model` 仍接受 `priority` 与 `inject` 的版本）。无构建步骤、无 npm 依赖。

## 用法

1. 打开对话，输入框右侧出现元素徽章 + 备注 + 能级点。
2. 点开周期表，第一次可以用「按目录落位」把所有目录模型依次放进空格，再逐个改。
3. 开「编辑元素簿」后点击格子就是编辑：提供方、模型、备注、能级。当前元素的能级轨拖完立即生效；编辑器里的只改草稿，点「应用」才落盘。
4. 键盘：方向键在表内移动，`Enter` 选中，`E` 编辑，`Esc` 关闭并把焦点还给触发器。

## 实现要点

- 客户端用 `priority: -1` 注册 `conversation.input.model` 的替代座位，从而顶掉宿主原选择器。
- 读取会话共享的模型目录（`ctx.modelDirectories`），所以 `/model` 弹窗和周期表始终是同一份选择。
- 提交的是精确的 `{ provider, model, reasoningEffort? }`；省略 effort 表示用适配器默认值。正在跑的一步保持原路由。
- 主机端只提供一条 `/api/periodic-model-picker/book` 精确 Fetch 路由，整文件重写 `book.json`；文件损坏时报错而不是拿空簿覆盖。

## 数据与隐私

- 元素簿只是展示用别名，不会写入会话日志，也不会发给模型提供方。
- 不联网、不埋点。
- 主机端只写这一个 JSON 文件，不删除其它任何文件。

## 限制

- 只替换输入框那一格；`/model` 弹窗保持宿主原样。
- 能级只能选模型适配器公布的档位。
- 座位替换依赖版本化的槽位契约，DSH 升级可能改名，需要跟着改。
- 元素按模型绑定，两个元素指向同一模型时，高亮取原子序数较小的那个。

## 开发

```
package.json        bundle 清单（dsh.bundle.patch + dsh.client）
cordis.patch.yml    插入的 row
index.js            主机端：元素簿路由
client.js           客户端：座位替换、元素表、能级轨、元素簿存储
locale/*.json       插件管理器显示信息
docs/DETAIL.md      更细的中文说明
```

`client.js` 是直接交给 DSH 模块加载器的纯 JavaScript，没有打包器。

## 许可证

GPL-3.0-or-later。版权所有 (C) 2026 zixiany。见 [LICENSE](LICENSE)。