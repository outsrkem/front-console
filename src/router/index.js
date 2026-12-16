import { createRouter, createWebHashHistory } from "vue-router";
import { isMobile } from "../utils/device";

const Layout = () => import("../views/layout/index.vue");
const Home = () => import("../views/home/index.vue");
const UserCenter = () => import("../views/userCenter/index.vue");
const Safety = () => import("../views/userCenter/safety/safety.vue");
const Credential = () => import("../views/credential/index.vue");

const MobileLayout = () => import("../mobile/layout/index.vue");
const MobileHome = () => import("../mobile/home/index.vue");

// 动态导入组件（根据设备类型）
const loadComponent = (pcComponent, mobileComponent) => {
    return isMobile() ? mobileComponent : pcComponent;
};

const routes = [
    {
        path: "/",
        component: loadComponent(Layout, MobileLayout),
        children: [
            { meta: { title: "我的服务", am: "/" }, path: "/", name: "homeIndex", component: loadComponent(Home, MobileHome) },
            { meta: { title: "个人中心", am: "/accountInfo" }, path: "/accountInfo", name: "userCenter", component: UserCenter },
            { meta: { title: "个人中心", am: "/accountInfo" }, path: "/accountInfo/safety", name: "safety", component: Safety },
            { meta: { title: "我的凭据", am: "/credential" }, path: "/credential", name: "credential", component: Credential },
        ],
    },
];

const router = createRouter({
    history: createWebHashHistory("/console/"),
    routes,
});

export default router;
