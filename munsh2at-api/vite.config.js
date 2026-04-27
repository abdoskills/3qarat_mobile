export default {
  build: {
    manifest: true,
    emptyOutDir: false,
    rollupOptions: {
      input: ["resources/css/app.css", "resources/js/app.js"],
    },
  },
  server: {
    watch: {
      ignored: ["**/storage/framework/views/**"],
    },
  },
};
