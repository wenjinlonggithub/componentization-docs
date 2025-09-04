# 网络请求

重新封装 axios，统一处理了返回结果&跳转逻辑

## 创建实例

通过组合式 API 来进行代码创建与调用

```js
import { useUserStore } from "@lib/store/user";
import { useFetch } from "@lib/hooks/fetch";

// 获取登录凭证
const { token } = useUserStore();
// 需要传入token
const fetch = useFetch({ token });
```

## 使用方法

该函数返回一个 promise 函数,

```js
const fetch = useFetch({ token });

const getPatientListApi = async () => {
  const [r, e] = await fetch(method, url, params);
  if (e) return;
};
```

## 类型定义

```ts
interface Method {
  /** HTTP 请求 OPTIONS */
  OPTIONS;
  /** HTTP 请求 GET */
  GET;
  /** HTTP 请求 HEAD */
  HEAD;
  /** HTTP 请求 POST */
  POST;
  /** HTTP 请求 PUT */
  PUT;
  /** HTTP 请求 DELETE */
  DELETE;
  /** HTTP 请求 TRACE */
  TRACE;
  /** HTTP 请求 CONNECT */
  CONNECT;
}

function fetch(method: keyof Method, url: string, params: object): Promise;
```

## 参数

| 参数   |     说明      |  类型  | 默认值 |
| ------ | :-----------: | :----: | :----: |
| method | HTTP 请求类型 | Method |   -    |
| url    |   请求地址    | string |   -    |
| params |   请求参数    | object |   -    |
