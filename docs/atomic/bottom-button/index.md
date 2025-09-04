# BottomButton 底部按钮

页面吸底按钮，用于提交订单等

## 引入

```js
import FbButton from "@lib/atomic/bottom-button/index.vue";
```

## 代码演示

<preview path="./demo.vue"></preview>

## API

| 参数        |                       说明                        |  类型   |  默认值  |
| ----------- | :-----------------------------------------------: | :-----: | :------: |
| type        | 按钮类型，可选值为 primary success warning danger | string  |    -     |
| size        |          尺寸，可选值为 large small mini          | string  |  normal  |
| text        |                     按钮文字                      | string  |    -     |
| color       |     按钮颜色，支持传入 linear-gradient 渐变色     | string  | 主题颜色 |
| native-type |           原生 button 标签的 type 属性            | string  |  button  |
| block       |                  是否为块级元素                   | boolean |  false   |
| round       |                  是否为圆形按钮                   | boolean |  false   |
| plain       |                  是否为朴素按钮                   | boolean |  false   |

## Events

| 事件名 |   说明   | 回调参数 |
| ------ | :------: | :------: |
| click  | 点击按钮 |    -     |

## Slot

| 名称    |      说明      | 参数 |
| ------- | :------------: | :--: |
| default | 自定义底部样式 |  -   |
