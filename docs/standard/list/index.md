# List 加载列表

瀑布流滚动加载，用于展示长列表，当列表即将滚动到底部时，会触发事件并加载更多列表项。

## 引入

```js
import List from "@lib/standard/list/index.vue";
```

## 依赖项

[Loading 加载](../../atomic/loading/index.md)<br>
[Empty 空数据](../../atomic/empty/index.md)<br>

## 代码演示

<preview path="./demo.vue"></preview>

## 类型定义

```ts
function LoadFunc(
  pageNo: number,
  pageSize: number
): [Array<Item>, any | undefined];
```

## API

| 参数            |                说明                |     类型      |         默认值         |
| --------------- | :--------------------------------: | :-----------: | :--------------------: |
| v-model:keyword |             搜索输入值             | number/string |           -            |
| size            |            每页展示数量            |    number     |           20           |
| immediate-check | 是否在初始化时立即执行滚动位置检查 |    boolean    |          true          |
| show-search     |           是否展示搜索框           |    boolean    |         false          |
| placeholder     |         输入框占位提示文字         |    string     |      请输入关键词      |
| multiSelete     |            是否开启多选            |    boolean    |         false          |
| singleSelete    |            是否开启单选            |    boolean    |         false          |
| switchRefresh   |        是否开启切换页面刷新        |    boolean    |         false          |
| errorText       |            加载失败文案            |    string     | 请求失败，点击重新加载 |
| finishText      |            加载完成文案            |    string     |       没有更多了       |
| load            |          加载列表数据接口          |   function    |        LoadFunc        |

## Slot

| 名称    |       说明       |    参数    |
| ------- | :--------------: | :--------: |
| default | item 展示内容 UI | item,index |
