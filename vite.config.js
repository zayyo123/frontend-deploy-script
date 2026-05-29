import { defineConfig, loadEnv } from "vite";
import path from "path";
import createVitePlugins from "./vite/plugins";
// import Inspect from 'vite-plugin-inspect'

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd());
  const isProdBuild = command === "build" && mode === "production";
  return {
    base: "/",
    build: {
      chunkSizeWarningLimit: 1600, //文件大于600kb警告
      rollupOptions: {
        output: {
          //文件分割成更小的模块
          manualChunks(id) {
            if (id.includes("node_modules")) {
              return id
                .toString()
                .split("node_modules/")[1]
                .split("/")[0]
                .toString();
            }
          },
          // chunkFileNames: (chunkInfo) => {
          //   const facadeModuleId = chunkInfo.facadeModuleId
          //     ? chunkInfo.facadeModuleId.split('/')
          //     : [];
          //   const fileName =
          //     facadeModuleId[facadeModuleId.length - 2] || '[name]';
          //   return `js/${fileName}/[name].[hash].js`;
          // }
        },
      },
    },
    esbuild: isProdBuild
      ? {
          drop: ["console", "debugger"],
        }
      : {},
    css: {
      postcss: {
        plugins: [
          {
            postcssPlugin: "internal:charset-removal",
            AtRule: {
              charset: (atRule) => {
                if (atRule.name === "charset") {
                  atRule.remove();
                }
              },
            },
          },
        ],
      },
    },
    //plugins: [createVitePlugins(env, command === 'build'), Inspect()],
    plugins: [createVitePlugins(env, command === "build")],
    resolve: {
      // https://cn.vitejs.dev/config/#resolve-alias
      alias: {
        // 设置路径
        "~": path.resolve(__dirname, "./"),
        // 设置别名
        "@": path.resolve(__dirname, "./src"),
      },
      // https://cn.vitejs.dev/config/#resolve-extensions
      extensions: [".mjs", ".js", ".ts", ".jsx", ".tsx", ".json", ".vue"],
    },
    // vite 相关配置
    server: {
      host: "0.0.0.0",
      port: 4020,
      open: true,
      proxy: {
        // '/dev-api/': {
        //   target: "https://assest.amcmj.com/prod-api/", // 个贷测试环境
        //   changeOrigin: true,
        //   rewrite: (p) => p.replace(/^\/dev-api\//, ""),
        // },
        '/dev-api': {
          target: 'https://cy-sit-assets.amcmj.com:4451/prod-api', // 测试环境
          // target: 'http://192.168.18.58:8080', // 锡锋本地 
          // target: 'http://192.168.18.119:8080',  // 广蓉本地
          // target: 'http://192.168.18.141:8080',  // 钟明君本地
          // target: 'https://cy-assets.amcmj.com/prod-api/', // 正式环境 
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/dev-api/, ""),
        },
      },
    },
  };
});
