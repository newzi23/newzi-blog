---
title: niri 配置与快捷键：先查动作，再验证配置
aliases:
  - niri 配置与快捷键指南
date: 2026-12-08
updated: 2026-12-08
environment: 文档核对于 2026-12-08；本机 CLI 与运行中的合成器均为 niri 26.04-shorin（v26.04-493-g4109fc7c）。通用示例参考官方文档，不代表本站维护者的完整个人配置。
tags:
  - niri
  - Wayland
  - 配置
category: Linux 桌面
summary: 从配置文件位置、动作帮助和快捷键面板入手，理解 niri 的列与窗口操作；用短小的 KDL 示例说明语法检查、自动重载与排错顺序。
cover: /blogs/niri-shortcuts-and-config/cover.svg
hidden: false
---

niri 的快捷键写在 KDL 配置里。入门时可以先掌握三个入口：找到正在使用的配置、查动作帮助、验证准备修改的内容。这样遇到一份不熟悉的配置，也能逐步看懂，而不必先复制整套桌面环境。

本文围绕 niri 本身展开，适用于在 Arch Linux 等发行版上使用 niri 的读者。状态栏、启动器、锁屏和输入法各有独立配置，这里不展开安装与联动设置。

## 本文实际核验了什么

2026 年 12 月 8 日，在当前环境执行了以下只读查询：

```bash
niri --version
niri msg version
niri validate --help
niri msg action --help
```

`niri --version` 返回 `niri 26.04-shorin (v26.04-493-g4109fc7c)`；`niri msg version` 显示运行中的合成器与 CLI 版本一致。这是带 `shorin` 标识的构建，不能直接当作所有官方发行版的功能基线。

核验还包括快捷键面板、手动重载动作的 `--help`，以及下文短示例的语法检查。没有读取或摘录个人快捷键文件，没有修改桌面配置，也没有实际触发窗口移动、程序启动或重载。因此，下文快捷键表属于官方示例参考，不是对本机个人绑定的描述。

## 先确定配置文件位置

根据[官方配置说明](https://niri-wm.github.io/niri/Configuration%3A-Introduction.html#loading)，常规用户配置在：

```text
$XDG_CONFIG_HOME/niri/config.kdl
```

未设置 `XDG_CONFIG_HOME` 时，通常是 `~/.config/niri/config.kdl`。用户配置不存在时，niri 会尝试 `/etc/niri/config.kdl`；两者都不存在时，启动会创建包含内置默认配置的用户文件。

此外，启动参数 `--config`（简写 `-c`）和环境变量 `NIRI_CONFIG` 可以指定其他文件，命令行参数优先。使用整合包或自行编写的启动脚本时，应先确认它有没有指定路径，避免改了一个没有被加载的文件。

niri 的配置采用 [KDL](https://kdl.dev/) 格式。可以把 `binds {}` 理解为快捷键区块，每条绑定由组合键和动作构成：

```kdl
binds {
    Mod+Left { focus-column-left; }
}
```

`//` 开头是注释。大多数配置区块不能重复出现，已有 `binds {}` 时，应把需要的绑定合并进去，并检查是否存在同名组合键。也不要把上面的单条示例直接覆盖到完整配置上：官方特别说明，省略 `binds {}` 不会自动补回默认快捷键。

## 理解 Mod、列和窗口

[官方快捷键文档](https://niri-wm.github.io/niri/Configuration%3A-Key-Bindings.html#overview)中，`Mod` 默认在直接运行的 niri 会话中对应 `Super`，在嵌套的 winit 窗口中对应 `Alt`；配置还可以自定义它。阅读别人的快捷键表时，不要默认所有机器上的 `Mod` 都相同。

niri 的平铺布局以列组织窗口：左右动作常用于切换列，同一列内的上下动作用于切换窗口。动作名称比按键本身更值得记住，因为按键可以随时重新绑定。

以下组合来自[官方默认配置](https://github.com/niri-wm/niri/blob/main/resources/default-config.kdl)，用于帮助阅读配置。个人配置可能已经改过：

| 官方示例组合键 | 动作 | 用途 |
| --- | --- | --- |
| `Mod+Left` / `Mod+Right` | `focus-column-left` / `focus-column-right` | 聚焦左侧 / 右侧的列 |
| `Mod+Up` / `Mod+Down` | `focus-window-up` / `focus-window-down` | 聚焦同列上方 / 下方窗口 |
| `Mod+Ctrl+Left` / `Mod+Ctrl+Right` | `move-column-left` / `move-column-right` | 移动当前列 |
| `Mod+Page_Up` / `Mod+Page_Down` | `focus-workspace-up` / `focus-workspace-down` | 切换工作区 |
| `Mod+R` | `switch-preset-column-width` | 切换预设列宽 |
| `Mod+Shift+Slash` | `show-hotkey-overlay` | 显示重要快捷键面板 |

如果组合键没有反应，先检查自己的 `binds {}`，再对照动作名称，不必急着判断是 niri 故障。

## 用帮助和面板查快捷键

查看当前安装版本支持的动作，不需要操作窗口：

```bash
niri msg action --help
niri msg action show-hotkey-overlay --help
```

如果希望在自己的 niri 会话里打开快捷键面板，可以执行：

```bash
niri msg action show-hotkey-overlay
```

最后一条会显示面板，本文只核验了它的帮助，没有实际调用。面板展示的是“重要快捷键”，不应把它当作完整配置文件的逐条清单；官方文档介绍了用 `hotkey-overlay-title` 添加或隐藏面板条目的方法。

遇到特殊按键名称时，可参考官方推荐的 `wev`，查看按键事件中的 XKB `sym`。不同键盘布局可能需要不同的修饰键；例如官方默认配置使用 `Slash` 表示斜杠键，而不是把键帽上的问号直接写进动作名。

## 一个经过语法检查的短示例

下面只保留方向聚焦和帮助面板，不依赖额外应用，也不包含退出、锁屏或关闭窗口动作：

```kdl
binds {
    Mod+Shift+Slash { show-hotkey-overlay; }
    Mod+Left { focus-column-left; }
    Mod+Right { focus-column-right; }
    Mod+Up { focus-window-up; }
    Mod+Down { focus-window-down; }
}
```

核验时将这段文本经标准输入交给 `niri validate -c /dev/stdin`。本机返回 `config is valid`，退出码为 0。这个结果仅表示该构建能够解析示例，不能证明读者机器上的按键布局、原有绑定和实际交互也相同。

平时可以先在独立草稿文件中修改，再指定它进行检查。假设草稿名为 `niri-example.kdl`：

```bash
niri validate -c ./niri-example.kdl
```

该命令只验证指定文件，不会把草稿加载进运行中的桌面。语法检查也不能代替程序存在性或行为测试；例如 `spawn "alacritty";` 写法正确，并不代表机器已经安装 alacritty。

## 保存、重载与排错顺序

官方说明 niri 会监视配置文件，保存后自动应用修改。正常修改快捷键不需要退出桌面；准备正式编辑前，先保留原文件副本，每次只改一小部分。

可按下面的顺序处理：

1. 确认实际配置路径，以及 `Mod` 和键盘布局。
2. 在草稿中修改并运行 `niri validate -c ./niri-example.kdl`，检查报错位置。
3. 把确认过的修改合并到实际配置，避免重复区块或组合键。
4. 保存后等待自动重载，再逐项测试。出现问题时恢复原内容并再次验证。

本机还存在 `load-config-file` 动作，帮助说明它可重新加载当前文件，也可用 `--path` 指定新路径。若其他版本也提供这个动作，可用下面的帮助确认接口：

```bash
niri msg action load-config-file --help
```

本文没有执行重载动作；常规编辑仍以官方说明的自动重载为主。配置验证通过、自动重载完成、交互符合预期，是需要分别确认的三件事。

最后，启动外部程序时注意 `spawn` 的参数需要分开写，例如 `spawn "alacritty" "-e" "htop";`，不能把整条命令误写成一个程序名。只有确实需要 shell 变量或管道时才考虑 `spawn-sh`；它会交给 `sh` 解释，复制前应先看懂命令内容。

## 官方资料与核验范围

- [配置入门：文件路径、KDL、自动重载与验证](https://niri-wm.github.io/niri/Configuration%3A-Introduction.html)
- [快捷键：Mod、XKB 名称、面板标题与动作](https://niri-wm.github.io/niri/Configuration%3A-Key-Bindings.html)
- [官方默认配置](https://github.com/niri-wm/niri/blob/main/resources/default-config.kdl)

以上资料于 2026 年 12 月 8 日查阅。官方主分支文档含有标为“next release”的功能；本文示例避免依赖这类新语法。升级或换用其他分支后，应重新查看本机 `--help` 并验证配置。
