<!-- src/views/home/index.vue -->
<template>
    <el-card class="bg-svg-card" :class="{ 'no-bg': useLegacyStyle }">
        <template #header>
            <div class="card-header">
                <div class="header-title">服务导航</div>
                <el-button size="small" plain @click="toggleStyle">
                    {{ useLegacyStyle ? "去新版" : "回旧版" }}
                </el-button>
            </div>
        </template>
        <div style="min-height: 260px" v-loading="loading" element-loading-background="transparent" element-loading-text="加载服务导航...">
            <!-- 旧样式：list-page-wrap -->
            <div v-if="useLegacyStyle" class="list-page-wrap">
                <div v-for="(item, index) in validEndpoint" :key="index" class="card-item">
                    <a class="block-link" :href="item.link">
                        <div class="link">
                            <h1 class="title">{{ item.title }}</h1>
                        </div>
                    </a>
                </div>
            </div>
            <!-- 新样式：epoint-grid -->
            <div v-else class="epoint-grid">
                <div v-for="(item, index) in validEndpoint" :key="index" class="epoint-card">
                    <a class="link-card" :href="item.link">
                        <div class="link">
                            <h1 class="link-title">{{ item.title }}</h1>
                        </div>
                    </a>
                </div>
            </div>
        </div>
    </el-card>
</template>
<script>
import { basicInfo, GetEndpoint } from "../../api/index.js";
const STORAGE_KEY = "home_nav_legacy_style";
export default {
    name: "HomeIndex",
    data() {
        return {
            endpoint: [],
            userInfo: {},
            useLegacyStyle: false, // 是否使用旧样式（list-page-wrap）
            loading: false,
        };
    },
    computed: {
        validEndpoint() {
            return this.endpoint.filter((item) => {
                if (!item) return false;
                if (item.platform === "mobile") return false;
                return !!item.title && !!item.link;
            });
        },
    },
    watch: {
        "$route.query": {
            handler() {
                this.resolveStyleFromUrl();
            },
            immediate: false,
        },
    },
    methods: {
        onSkipTo(val) {
            window.location.href = val;
        },
        GetbasicInfo: async function () {
            try {
                const res = await basicInfo();
                this.userInfo = res?.payload?.userinfo || {};
            } catch (error) {
                console.error("获取用户信息失败：", error);
                this.userInfo = {};
            }
        },
        loadGetEndpoint: async function () {
            this.loading = true;
            try {
                const res = await GetEndpoint();
                const rawItems = res?.payload?.items || [];
                this.endpoint = rawItems.filter((item) => !!item);
            } catch (error) {
                console.error("加载服务列表失败：", error);
            } finally {
                this.loading = false;
            }
        },
        /**
         * 切换新旧版样式，并保存到 localStorage，同时同步 URL 参数
         */
        toggleStyle() {
            this.useLegacyStyle = !this.useLegacyStyle;
            try {
                localStorage.setItem(STORAGE_KEY, this.useLegacyStyle ? "1" : "0");
            } catch (error) {
                console.error("保存样式偏好失败：", error);
            }
            // 同步 URL 参数，避免刷新时 URL 参数覆盖 localStorage
            this.syncUrlParam();
        },
        /**
         * 把当前样式同步到 URL 参数（legacy=1 / legacy=0）
         */
        syncUrlParam() {
            try {
                const url = new URL(window.location.href);
                if (this.useLegacyStyle) {
                    url.searchParams.set("legacy", "1");
                } else {
                    url.searchParams.delete("legacy");
                    url.searchParams.delete("style");
                }
                window.history.replaceState({}, "", url.toString());
            } catch (error) {
                console.error("同步 URL 参数失败：", error);
            }
        },
        /**
         * 解析 URL 参数与 localStorage，决定使用新样式还是旧样式
         * 优先级：URL 参数 > localStorage > 默认新样式
         * 支持 ?style=legacy 或 ?legacy=1 切换为旧样式
         */
        resolveStyleFromUrl() {
            // 1. Vue Router 解析后的 query（最可靠，hash 路由下也能拿到 ?legacy=1）
            const routeQuery = (this.$route && this.$route.query) || {};
            // 2. window.location.search（?legacy=1 在 # 之前）
            const searchParams = new URLSearchParams(window.location.search);
            // 3. hash 中的 query（#/xxx?legacy=1 的情况）
            const hash = window.location.hash || "";
            const hashQueryIndex = hash.indexOf("?");
            const hashParams = hashQueryIndex >= 0 ? new URLSearchParams(hash.slice(hashQueryIndex + 1)) : new URLSearchParams();
            // 按优先级合并取值：routeQuery > search > hashQuery
            const getParam = (key) => routeQuery[key] ?? searchParams.get(key) ?? hashParams.get(key);
            const style = getParam("style");
            const legacy = getParam("legacy");
            // URL 参数是否明确指定了样式
            const hasUrlParam = style !== undefined || legacy !== undefined;
            if (hasUrlParam) {
                this.useLegacyStyle = style === "legacy" || legacy === "1" || legacy === "true";
                return;
            }
            // 没有 URL 参数时，读取 localStorage
            try {
                const saved = localStorage.getItem(STORAGE_KEY);
                if (saved !== null) {
                    this.useLegacyStyle = saved === "1";
                    return;
                }
            } catch (error) {
                console.error("读取样式偏好失败：", error);
            }
            // 默认新样式
            this.useLegacyStyle = false;
        },
    },
    async created() {
        this.GetbasicInfo();
        this.loadGetEndpoint();
    },
    mounted() {
        this.resolveStyleFromUrl();
    },
};
</script>
<style scoped lang="less">
// 多个迭代后移除旧版内容
@import "./legacy.css";

// 背景色
.bg-svg-card {
    background-image: url("../../assets/bg-gradient.svg");
    background-repeat: no-repeat;
    background-size: cover;
    background-position: center 68px;
}

// 旧版去掉 el-card 背景图
.bg-svg-card.no-bg {
    background-image: none;
    background: transparent;
}

// header 布局：标题在左，按钮在右
.card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

// 保持 el-card 的 #header 的高度与访问凭据的高度一致
.header-title {
    height: 32px;
    line-height: 32px;
    display: flex;
    align-items: center;
    font-size: 16px;
    font-weight: 500;
}

.epoint-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
}

.epoint-card {
    display: flex;
    flex-direction: column;
    padding: 12px;
    border: 1px solid #ebeef5;
    border-radius: 8px;
    background: #fff;
    overflow: hidden;
    transition:
        box-shadow 0.2s ease,
        border-color 0.2s ease;
    &:hover {
        border-color: #409eff;
        background: #dceeff;
        box-shadow: 0 4px 16px rgba(64, 158, 255, 0.15);
    }
}

.link-card {
    display: block;
    text-decoration: none;
    border-radius: 6px;
    overflow: hidden;
    transition: all 0.3s ease;
    background-color: #ffffff;
    border-top: 5px solid transparent;
    width: 100%;
    height: 90px;
    &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        background: #ebf3fc;
    }
}

.link-title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    line-height: 1.4;
    word-break: break-word;
    transition: color 0.3s ease;
}

/* 卡片内容区域 */
.link {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    transition: background 0.3s ease;
}
</style>
