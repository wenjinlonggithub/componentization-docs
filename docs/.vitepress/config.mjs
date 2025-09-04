import { defineConfig, loadEnv } from "vitepress";
import {
  containerPreview,
  componentPreview,
} from "@vitepress-demo-preview/plugin";
import { VantResolver } from "@vant/auto-import-resolver";
import Components from "unplugin-vue-components/vite";
import postcssPresetEnv from "postcss-preset-env";
import pxtovw from "postcss-px-to-viewport-8-plugin";
import { fileURLToPath, URL } from "node:url";

// https://vitepress.dev/reference/site-config

export default defineConfig(({ mode }) => {
  const ENV = loadEnv(mode, process.cwd());

  const proxy = {};
  proxy[ENV.VITE_COMMON_API] = {
    target: ENV.VITE_COMMON_DOMAIN,
    secure: false,
    changeOrigin: true,
  };

  return {
    title: "互联网医院-后端组件化架构仓库",
    cleanUrls: true,
    themeConfig: {
      nav: [
        { text: "应用服务层", link: "/application/introduction" },
        { text: "领域服务层", link: "/domain/introduction" },
        { text: "基础服务层", link: "/infrastructure/introduction" },
        { text: "基础组件层", link: "/foundation/introduction" },
        { text: "架构调用关系", link: "/architecture/" },
      ],
      sidebar: [
        {
          text: "应用服务层",
          items: [
            { text: "简介", link: "/application/introduction" },
            {
              text: "病历管理服务",
              link: "/application/medical-records/",
              items: [
                { text: "病历创建服务", link: "/application/medical-records/create/" },
                { text: "病历查询服务", link: "/application/medical-records/query/" },
              ],
            },
            {
              text: "处方管理服务",
              link: "/application/prescription/",
              items: [
                { text: "处方开具服务", link: "/application/prescription/create/" },
                { text: "处方审核服务", link: "/application/prescription/review/" },
              ],
            },
            { text: "订单管理服务", link: "/application/order/" },
          ],
        },
        {
          text: "领域服务层",
          items: [
            { text: "简介", link: "/domain/introduction" },
            {
              text: "医疗核心服务",
              items: [
                { text: "诊断服务", link: "/domain/diagnosis/" },
                { text: "症状服务", link: "/domain/symptom/" },
                { text: "疾病服务", link: "/domain/disease/" },
                { text: "病史服务", link: "/domain/medical-history/" },
              ],
            },
            { text: "医生服务", link: "/domain/doctor/" },
            { text: "患者服务", link: "/domain/patient/" },
            { text: "处方服务", link: "/domain/prescription/" },
          ],
        },
        {
          text: "基础服务层",
          items: [
            { text: "简介", link: "/infrastructure/introduction" },
            { text: "用户认证服务", link: "/infrastructure/auth/" },
            { text: "通知服务", link: "/infrastructure/notification/" },
            { text: "文件服务", link: "/infrastructure/file/" },
            { text: "配置服务", link: "/infrastructure/config/" },
          ],
        },
        {
          text: "基础组件层",
          items: [
            { text: "简介", link: "/foundation/introduction" },
            { text: "通用工具类", link: "/foundation/utils/" },
            { text: "异常处理", link: "/foundation/exception/" },
            { text: "数据结构", link: "/foundation/dto/" },
            { text: "常量枚举", link: "/foundation/enums/" },
          ],
        },
        {
          text: "架构调用关系",
          items: [
            { text: "后端组件化架构调用关系", link: "/architecture/" },
            { text: "典型业务流程", link: "/architecture/business-flows" },
            { text: "服务调用最佳实践", link: "/architecture/best-practices" },
          ],
        },
      ],
    },
    markdown: {
      config(md) {
        md.use(containerPreview);
        md.use(componentPreview);
      },
    },
    vite: {
      server: {
        open: true,
        proxy,
        configure: (proxy, _options) => {
          proxy.on("error", (err, _req, _res) => {
            console.log("proxy error", err);
          });
          proxy.on("proxyReq", (proxyReq, req, _res) => {
            console.log("Sending Request to the Target:", req.method, req.url);
          });
          proxy.on("proxyRes", (proxyRes, req, _res) => {
            console.log(
              "Received Response from the Target:",
              proxyRes.statusCode,
              req.url
            );
          });
        },
      },
      plugins: [
        Components({
          resolvers: [VantResolver()],
        }),
      ],
      resolve: {
        alias: {
          "@lib": fileURLToPath(new URL("../../src", import.meta.url)),
        },
      },
      css: {
        postcss: {
          plugins: [
            postcssPresetEnv(),
            pxtovw({
              unitToConvert: "px", // 需要转换的单位，默认为"px"
              viewportWidth: 2800, // 设计稿的视口宽度
              include: [/@lib/],
              exclude: [/node_modules/], // 解决vant375,设计稿750问题。忽略某些文件夹下的文件或特定文件
              unitPrecision: 5, // 单位转换后保留的精度
              propList: ["*"], // 能转化为vw的属性列表
              viewportUnit: "em", // 希望使用的视口单位
              fontViewportUnit: "em", // 字体使用的视口单位
              selectorBlackList: ["no_transform"], // 需要忽略的CSS选择器，不会转为视口单位，使用原有的px等单位。
              minPixelValue: 1, // 设置最小的转换数值，如果为1的话，只有大于1的值会被转换
              mediaQuery: false, // 媒体查询里的单位是否需要转换单位
              replace: true, //  是否直接更换属性值，而不添加备用属性
              landscape: false, // 是否添加根据 landscapeWidth 生成的媒体查询条件 @media (orientation: landscape)
              landscapeUnit: "em", // 横屏时使用的单位
              landscapeWidth: 1125, // 横屏时使用的视口宽度
            }),
          ],
        },
      },
      ssr: {
        noExternal: ["vant"],
      },
    },
  };
});
