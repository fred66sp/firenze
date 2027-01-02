import { createApp } from "vue";
import App from "./app/App.vue";
import "./tema.css";
import "./styles.css";

createApp(App).mount("#app");

if (import.meta.env.PROD && import.meta.env.MODE !== "desktop" && "serviceWorker" in navigator) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
}
