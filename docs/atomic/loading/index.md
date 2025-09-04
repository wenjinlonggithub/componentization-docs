# Loading 加载中状态

加载中状态，用于表示加载中的过渡状态

## 引入

```js
import Loading from "@lib/atomic/loading/index.vue";
```

## 代码演示

<preview path="./demo.vue" title="不同参数下展示"></preview>

## API

| 参数        |     说明     |  类型   |      默认值      |
| ----------- | :----------: | :-----: | :--------------: |
| loading     |  是否加载中  | boolean |      false       |
| loadingText |  加载中文案  | string  | 加载中，请稍后.. |
| error       | 是否加载失败 | boolean |      false       |
| finish      | 是否加载完成 | boolean |      false       |
| finishText  | 加载完成文案 | string  |   没有更多了..   |
