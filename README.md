# “优雅” · Elegance

[在线放映](https://mcocdaa.github.io/Elegance/) · [下载正式版 HTML](https://github.com/mcocdaa/Elegance/releases/latest/download/elegance.html) · [历史版本](https://github.com/mcocdaa/Elegance/releases)

一场关于优雅的现场讨论。积木拼成小火车，一颗球排成一朵花，镜头从仰望星空的人移向银河，又回到夸克。我们从这些画面出发，聊聊如何用更少的规则解释更多的事。

[读讨论稿](docs/designs/discussion.md) · [查看素材与来源](docs/media.md) · [文档索引](docs/README.md)

## 直接打开

现场放映可以提前下载 `elegance.html`，断网后用浏览器打开。

克隆仓库或下载并解压后，用浏览器打开 [src/index.html](src/index.html)。保留 `src/` 与 `assets/` 的相对位置即可离线使用。放映无需安装依赖或启动服务器。

| 想做什么 | 操作 |
| --- | --- |
| 前进或回看 | `→` 或空格前进，`←` 后退。也可以左右滑动，或点画面左侧边缘后退、其他位置前进 |
| 看清刚才的动作 | `P` 暂停或继续，`R` 从头重播当前动作。系统减少动态效果时，直接显示结果，仍可主动重播 |
| 猜缺球的位置 | 在两组球里各点一次。再点可改，按 `R` 清除，按 `→` 揭晓 |
| 全屏或跳转 | `F` 全屏，`M` 打开话题，`Esc` 关菜单，`Home` 回封面，`End` 到留白页 |

**最后两次翻页由主持人控制。** 一句话的会议通知之后，翻到“如何实现优雅？”。停一会儿，再翻到留白页。

## 单文件放映

如果要带到另一台电脑，在项目根目录用 Python 3 运行以下命令。

```sh
python3 scripts/pack.py
```

生成的 `“优雅”.html` 包含全部脚本、样式、图片和短片。只需复制这一个文件。它可以从源码重建，Git 默认忽略它。打包前若发现缺失素材，已有成品会保留。

## 修改与检查

[画面和顺序](src/art/discussion.js)决定每次停在哪里，[播放控制](src/show.js)负责翻页、手势和短片播放。修改源页面或替换[素材](assets/)后，重新打包即可更新成品。

```sh
python3 tests/check_repository.py
```

这项检查使用 Python 标准库，核对文档链接和演示引用的本地文件。交互测试建议使用 Node.js 24 或更高版本和 pnpm 11，依赖仅供测试。

```sh
pnpm install --frozen-lockfile
pnpm test
```

测试会先重建单文件，再用 jsdom 和 Canvas 检查横竖屏画面、翻页、缺球互动、短片控制与留白。视频播放事件由测试模拟，现场放映前可按 `M` 选“两只恐龙”，前进两步检查真实播放。

## 发布演示

只有推送新的 `v*` 标签才会发布。分支提交与 PR 只运行检查，方便在准备下一版时继续使用当前放映链接。选定要发布的提交后，换用尚未使用的版本号。

```sh
git tag v1.0.1
git push origin v1.0.1
```

[发布流程](.github/workflows/release.yml)先检查源码、打包并运行交互测试。通过后，同一份 HTML 用作 Pages 首页和 GitHub Release 的 `elegance.html` 附件。原来的 `/Elegance/src/` 链接会跳到首页。

带连字符的标签（如 `v1.1.0-rc.1`）也会更新在线放映，但在 Releases 中标为预发布。页首的下载链接始终指向最新正式版。

仓库的 Pages 来源设为 GitHub Actions，`github-pages` 环境只允许 `v*` 标签部署。检查失败时线上版本保持不变。网络中断可在 Actions 中重跑失败的任务。修改内容后用新标签发布。

## 素材署名

[普朗克全天图](https://www.esa.int/ESA_Multimedia/Images/2013/03/Planck_CMB)由 ESA and the Planck Collaboration 提供，按 [CC BY-SA 3.0 IGO](https://creativecommons.org/licenses/by-sa/3.0/igo/) 使用。
