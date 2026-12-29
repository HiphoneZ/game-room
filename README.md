# HiphoneZ Arcade · 游戏大厅

**[进入游戏大厅](https://hiphonez.github.io/game-room/)**　·　[直接玩《魂战突围》](https://hiphonez.github.io/soul-fight/)　·　[大厅版本日志](版本说明.md)

在大厅里看预告、查出招表，或直接开始游戏。进度保存在当前浏览器。推荐用电脑和键盘游玩《魂战突围》。

从「预告片」选择《这一枪，开不开？》或《到站叫我》。打开「出招表」可查基础按键，点播浮空连段和隐藏招式，或下载[打印版 PDF](https://hiphonez.github.io/soul-fight/lobby/moves/guide.pdf)。

## 接入下一款游戏

1. 为游戏建一个独立仓库，用简短的英文小写名，单词之间用连字符。以 `my-game` 为例，发布到 `https://hiphonez.github.io/my-game/`。游戏首页的「返回大厅」链接指向 `/game-room/`。
2. 在游戏仓库提供 `lobby/games.js`，可参考[《魂战突围》的资料](https://github.com/HiphoneZ/soul-fight/blob/main/lobby/games.js)。封面、预告片、版本日志由各游戏独立维护。资源路径相对于该游戏首页。
3. 确认游戏能在线访问，在本仓库 [index.html](index.html) 的 `#games` 内按展示顺序加一行 `<a class="game-entry" href="/my-game/">游戏名</a>`，保留末尾斜杠。发布大厅后检查进入游戏和返回大厅两条路径。

资料文件示例

```js
export const games = [{
  id: 'my-game',
  name: '游戏名',
  players: '单人',
  genre: '解谜',
  pitch: '用一句话说清玩法。',
  entry: './',
  hero: 'lobby/cover.webp'
}]
```

`id` 与仓库名一致。可选字段包含 `english`、`titleArt`、`releases` 和 `trailers`。版本日志按时间倒序排列。只有《魂战突围》使用 `guide: 'soul-fight'` 和专属出招表。

没有预告片时不显示按钮。一支预告片可直接点击播放。多支时，鼠标悬停、触屏轻点或按方向键展开列表，选片后播放。每支预告片填写 `name`、`type`、`duration`、`video` 和 `cover`，可另填 `poster` 与 `note`。

每个项目单独发布到对应仓库的 GitHub Pages。各游戏共用同一个域名，请给浏览器存档及设置使用不同的数据库名和键名前缀。
