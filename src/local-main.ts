import "./assets/main.css";

async function boot() {
  const { createApp } = await import("vue");
  const { default: CadApp } = await import("@cad/App.vue");
  const app = createApp(CadApp);
  app.mount("#app");
}

void boot();
