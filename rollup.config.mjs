import resolve from "@rollup/plugin-node-resolve";
import esbuild from "rollup-plugin-esbuild";
import terser from "@rollup/plugin-terser";

const dev = process.env.ROLLUP_WATCH;

export default {
  input: "src/pollen-planner-card.ts",
  output: { file: "dist/pollen-planner-card.js", format: "es", sourcemap: !!dev },
  plugins: [
    resolve(dev ? { exportConditions: ["development"] } : {}),
    // Transpile only: types are checked by `tsc --noEmit`.
    esbuild({ target: "es2021", tsconfig: "tsconfig.json" }),
    !dev && terser({ format: { comments: false } }),
  ],
};
