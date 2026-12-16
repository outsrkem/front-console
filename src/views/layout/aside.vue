<!-- src/views/layout/aside.vue -->
<template>
    <el-aside class="aside" style="width: auto">
        <p style="text-align: center">控制台</p>
        <el-menu :default-active="activePath" unique-opened router>
            <el-menu-item index="/">
                <el-icon><Position /></el-icon>
                <template #title><span>服务导航</span></template>
            </el-menu-item>
            <el-menu-item index="/accountInfo">
                <el-icon><User /></el-icon>
                <template #title><span>个人信息</span></template>
            </el-menu-item>
            <el-menu-item index="/credential">
                <el-icon><Document /></el-icon>
                <template #title><span>我的凭据</span></template>
            </el-menu-item>
        </el-menu>
    </el-aside>
</template>

<script>
import { Position, User, Document } from "@element-plus/icons-vue";
export default {
    name: "AppAside",
    components: { Position, User, Document },
    props: {},
    computed: {
        activePath() {
            return this.$route.meta.am || this.$route.path;
        },
    },
    methods: {
        OnSwitchRoutes(path) {
            this.$router.push({ path });
        },
    },
};
</script>

<style scoped>
.el-aside {
    background-color: #ffffff;
    .el-menu {
        border-right: none;
    }
}
</style>
