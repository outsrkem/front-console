import { createApp } from "vue";

import EventBusPlugin from "./utils/event-bus.js";

import "element-plus/dist/index.css";

import vueCookies from "vue-cookies";

import "./styles/normalize.css";
import "./styles/index.less";

import router from "./router/index.js";
import App from "./App.vue";
const app = createApp(App);

app.use(router);
app.use(vueCookies);
app.use(EventBusPlugin);
app.mount("#app");
