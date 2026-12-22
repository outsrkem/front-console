<!-- src/views/credential/index.vue -->
<template>
    <div>
        <el-card>
            <template #header>
                <div class="card-header my_refresh">
                    <div>访问凭据</div>
                    <el-space>
                        <el-text style="margin-left: 18px">最多可以创建{{ quota }}个凭据，当前还能创建{{ remainingQuota }}个</el-text>
                        <el-button type="success" :disabled="buttonDisable" @click="onOpenCreateCredential"> 新增访问凭据 </el-button>
                        <el-button type="primary" :icon="Refresh" :loading="loading" @click="onRefresh"> 刷新 </el-button>
                    </el-space>
                </div>
            </template>
            <div class="hint-message">
                <el-text>
                    <el-icon style="color: #1476ff"><WarningFilled /></el-icon>
                    <span style="margin-left: 5px">
                        如果访问凭据泄露，会带来数据泄露风险，且每个访问凭据仅能下载一次，建议定期更换并妥善保存访问凭据以保障账号安全。
                    </span>
                </el-text>
            </div>
            <div class="account-info">
                <el-descriptions :column="2" :border="false" size="default">
                    <el-descriptions-item label="账号名">
                        <span class="info-value">{{ accountInfo.accountName }}</span>
                        <el-button v-if="accountInfo.accountName" link :icon="DocumentCopy" @click="onCopyCredentialText(accountInfo.accountName, '账号名')" />
                    </el-descriptions-item>
                    <el-descriptions-item label="域账号名">
                        <span class="info-value">{{ accountInfo.domainAccount }}</span>
                        <el-button
                            v-if="accountInfo.domainAccount"
                            link
                            :icon="DocumentCopy"
                            @click="onCopyCredentialText(accountInfo.domainAccount, '域账号')" />
                    </el-descriptions-item>
                    <el-descriptions-item label="账号ID">
                        <span class="info-value">{{ accountInfo.accountId }}</span>
                        <el-button v-if="accountInfo.accountId" link :icon="DocumentCopy" @click="onCopyCredentialText(accountInfo.accountId, '账号ID')" />
                    </el-descriptions-item>
                    <el-descriptions-item label="域账号ID">
                        <span class="info-value">{{ accountInfo.domainAccountId }}</span>
                        <el-button
                            v-if="accountInfo.domainAccountId"
                            link
                            :icon="DocumentCopy"
                            @click="onCopyCredentialText(accountInfo.domainAccountId, '域账号ID')" />
                    </el-descriptions-item>
                </el-descriptions>
            </div>

            <el-table :data="tableData" style="width: 100%" v-loading="loading">
                <el-table-column type="index" label="#" width="50" />
                <el-table-column prop="access" label="凭据">
                    <template #default="scope">
                        <span class="access-text">{{ scope.row.access }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="description" label="描述" show-overflow-tooltip />
                <el-table-column prop="status" label="状态">
                    <template #default="scope">
                        <el-text v-if="scope.row.status === 'active'">
                            <el-icon style="color: #50d4ab; padding-right: 5px"><SuccessFilled /></el-icon>
                            <span>启用</span>
                        </el-text>
                        <el-text v-else>
                            <el-icon style="color: #adb0b8; padding-right: 5px"><RemoveFilled /></el-icon>
                            <span>停用</span>
                        </el-text>
                    </template>
                </el-table-column>
                <el-table-column prop="create_time" label="创建时间">
                    <template #default="scope">{{ formatDate(scope.row.create_time) }}</template>
                </el-table-column>
                <el-table-column prop="last_use_at" label="最近使用时间">
                    <template #default="scope">{{ formatDate(scope.row.last_use_at) }}</template>
                </el-table-column>
                <el-table-column label="操作">
                    <template #default="scope">
                        <el-space>
                            <el-button link type="primary" @click="onEditCredential(scope.row)">编辑</el-button>
                            <el-button link type="primary" @click="onSwitchStatus(scope.row)">
                                {{ scope.row.status === "active" ? "停用" : "启用" }}
                            </el-button>
                            <el-button link type="primary" v-if="scope.row.status === 'inactive'" @click="onDeleteCredential(scope.row)">删除</el-button>
                        </el-space>
                    </template>
                </el-table-column>
            </el-table>
        </el-card>

        <!-- Edit dialog -->
        <el-dialog v-model="editDialogVisible" title="编辑" width="500px" :close-on-click-modal="false" draggable>
            <div class="dialog-body" v-loading="dialogLoading">
                <el-form :model="editForm" label-width="auto" label-position="left">
                    <el-form-item label="凭据" style="margin-bottom: 0">
                        <el-text>{{ editForm.access }}</el-text>
                    </el-form-item>
                    <el-form-item label="创建时间">
                        <el-text>{{ formatDate(editForm.create_time) }}</el-text>
                    </el-form-item>
                    <el-form-item label="描述">
                        <el-input
                            v-model="editForm.description"
                            type="textarea"
                            maxlength="60"
                            show-word-limit
                            :autosize="{ minRows: 3, maxRows: 3 }"
                            placeholder="请输入描述信息" />
                    </el-form-item>
                </el-form>
                <div class="dialog-footer">
                    <el-button style="width: 120px" @click="editDialogVisible = false">取消</el-button>
                    <el-button style="width: 120px" type="primary" :loading="editButtonLoading" @click="onSubmitEditCredential">确定</el-button>
                </div>
            </div>
        </el-dialog>

        <!-- Create dialog -->
        <el-dialog v-model="createDialogVisible" title="新增访问凭据" width="500px" :close-on-click-modal="false" draggable>
            <div class="dialog-body" v-loading="dialogLoading">
                <div class="hint-message">
                    <el-text>
                        <el-icon style="color: #1476ff"><WarningFilled /></el-icon>
                        <span style="margin-left: 5px">
                            如果访问凭据泄露，会带来数据泄露风险，且每个访问凭据仅能下载一次，为了账号安全性，建议您定期更换并妥善保存访问凭据。
                        </span>
                    </el-text>
                </div>
                <el-form :model="createForm" label-width="auto" label-position="top">
                    <el-form-item label="请输入凭据的描述信息">
                        <el-input
                            v-model="createForm.description"
                            type="textarea"
                            maxlength="60"
                            show-word-limit
                            :autosize="{ minRows: 3, maxRows: 3 }"
                            placeholder="凭据描述信息" />
                    </el-form-item>
                </el-form>
                <div class="dialog-footer">
                    <el-button style="width: 120px" @click="createDialogVisible = false">取消</el-button>
                    <el-button style="width: 120px" type="primary" :loading="createButtonLoading" @click="onSubmitCreateCredential">创建</el-button>
                </div>
            </div>
        </el-dialog>

        <!-- Save credential dialog -->
        <el-dialog v-model="SaveCredential.DialogVisible" title="保存访问凭据" width="500px" :close-on-click-modal="false">
            <div class="save-credential-top">
                <div class="hint-message">
                    <el-text>
                        <el-icon style="color: #1476ff"><WarningFilled /></el-icon>
                        <span style="margin-left: 5px">{{ SaveCredential.hintText }}</span>
                    </el-text>
                </div>
                <el-tooltip content="复制凭据" placement="left-start">
                    <el-button link @click="onCopyCredential">
                        <el-icon :size="18"><DocumentCopy /></el-icon>
                    </el-button>
                </el-tooltip>
            </div>
            <div class="code-container" @click="SaveCredential.showFullCode = true">
                <pre class="codepre">{{ SaveCredential.Data }}</pre>
                <transition name="fade">
                    <div class="overlay" v-if="!SaveCredential.showFullCode">
                        <span class="overlay-text">{{ SaveCredential.overlayText }}</span>
                    </div>
                </transition>
            </div>
        </el-dialog>

        <!-- Delete dialog -->
        <el-dialog
            v-model="deleteDialogVisible"
            :title="deleteSuccess ? '删除成功' : '确定删除该访问凭据？'"
            width="800px"
            :close-on-click-modal="false"
            :show-close="!deleteSuccess"
            draggable
            @closed="onDeleteDialogClosed">
            <div class="dialog-body" v-loading="dialogLoading">
                <!-- Confirm delete -->
                <template v-if="!deleteSuccess">
                    <div class="hint-message">
                        <el-text>
                            <el-icon style="color: #1476ff"><WarningFilled /></el-icon>
                            <span style="margin-left: 5px">删除后该凭据将无法再继续使用，且无法恢复，请谨慎删除。</span>
                        </el-text>
                    </div>
                    <div style="margin-bottom: 20px">
                        <el-table :data="deleteFrom" style="width: 100%">
                            <el-table-column prop="access" label="凭据" />
                            <el-table-column prop="description" label="描述" show-overflow-tooltip />
                            <el-table-column prop="create_time" label="创建时间" show-overflow-tooltip>
                                <template #default="scope">{{ formatDate(scope.row.create_time) }}</template>
                            </el-table-column>
                        </el-table>
                    </div>
                    <div class="dialog-footer">
                        <el-button style="width: 120px" @click="deleteDialogVisible = false">取消</el-button>
                        <el-button style="width: 120px" type="primary" :loading="deleteButtonLoading" @click="onSubmitDeleteCredential">确定</el-button>
                    </div>
                </template>
                <el-result v-else icon="success" sub-title="该凭据已删除">
                    <template #extra>
                        <el-button style="width: 120px" type="primary" @click="handleDeleteSuccessConfirm">确 定</el-button>
                    </template>
                </el-result>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import { Refresh, RemoveFilled, WarningFilled, SuccessFilled, DocumentCopy } from "@element-plus/icons-vue";
import { UserDomain, GetCredential, DeleteCredential, EditCredential, CreateCredential } from "../../api/index.js";
import { formatTime } from "../../utils/date.js";
import { withDelay } from "../../utils/common.js";
import { msg } from "../../utils/message.ts";

export default {
    name: "CredentialIndex",
    components: { WarningFilled, RemoveFilled, SuccessFilled, DocumentCopy },
    setup() {
        return { Refresh, DocumentCopy };
    },
    data() {
        return {
            quota: 0,
            tableData: [],
            loading: true,
            dialogLoading: false,
            buttonDisable: true,
            // 账号信息
            accountInfo: {
                accountName: "",
                domainAccount: "",
                accountId: "",
                domainAccountId: "",
            },
            // Edit
            editDialogVisible: false,
            editForm: { id: "", access: "", create_time: "", description: "" },
            editButtonLoading: false,
            editSubmitFlag: 1, // 1=submittable, 0=submitting
            // Create
            createDialogVisible: false,
            createForm: { description: "" },
            createButtonLoading: false,
            createSubmitFlag: 1, // 1=submittable, 0=submitting
            // Delete
            deleteDialogVisible: false,
            deleteFrom: [],
            deleteSuccess: false,
            deleteButtonLoading: false,
            deleteSubmitFlag: 1, // 1=submittable, 0=submitting
            // Save
            SaveCredential: {
                DialogVisible: false,
                Data: null,
                hintText: "密钥信息只展示一次，请复制并妥善保存。",
                overlayText: "点击查看密钥信息",
                showFullCode: false,
            },
        };
    },
    computed: {
        // 当前还能创建的凭据数量
        remainingQuota() {
            return Math.max(this.quota - this.tableData.length, 0);
        },
    },
    created() {
        this.loadBasicInfo();
        this.onRefresh();
    },
    methods: {
        formatDate(time) {
            return formatTime(time);
        },

        async loadBasicInfo() {
            try {
                const res = await withDelay(() => UserDomain());
                const payload = res?.payload || {};
                const user = payload.user || {};
                const domain = user.domain || {};
                const name = user.name || {};
                this.accountInfo = {
                    accountName: name.account || "",
                    domainAccount: domain.name || "",
                    accountId: user.id || "",
                    domainAccountId: domain.id || "",
                };
            } catch {
                // 账号信息加载失败静默处理，保持空白
            }
        },

        // Unified failure handling: refresh list + show error message
        handleFail(err, action) {
            this.onRefresh();
            const message = err?.data?.metadata?.message || "";
            msg.error(action + "失败" + message);
        },

        onRefresh() {
            this.loading = true;
            this.loadGetCredential();
        },

        async loadGetCredential() {
            try {
                const res = await withDelay(() => GetCredential());
                this.tableData = res.payload.items;
                this.quota = res.payload.quota;
                this.buttonDisable = this.quota <= this.tableData.length;
            } catch {
                // Silent on list load failure
            } finally {
                this.loading = false;
            }
        },

        // ------------------------- Copy text -------------------------
        // 通用复制实现：与保存凭据弹窗的复制逻辑保持一致
        async copyText(text) {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
            } else {
                this.fallbackCopy(text);
            }
        },

        // 账号信息复制（string 类型）
        async onCopyCredentialText(text, label) {
            if (!text) {
                msg.warning("没有可复制的内容");
                return;
            }
            const str = String(text);
            try {
                await this.copyText(str);
                msg.success(`${label}复制成功`);
            } catch {
                msg.error("复制失败");
            }
        },

        // 降级复制：HTTP 内网环境兜底（execCommand 已弃用但暂无替代）
        fallbackCopy(text) {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            // @ts-ignore execCommand 已弃用，作为 HTTP 环境兜底保留
            const ok = document.execCommand("copy");
            document.body.removeChild(ta);
            if (!ok) {
                throw new Error("copy failed");
            }
        },

        // ------------------------- Edit -------------------------
        onEditCredential(row) {
            this.editForm = {
                id: row.id,
                access: row.access,
                create_time: row.create_time,
                description: row.description,
            };
            this.editSubmitFlag = 1;
            this.editDialogVisible = true;
        },
        async onSubmitEditCredential() {
            if (this.editSubmitFlag === 0) return;
            this.editSubmitFlag = 0;
            this.editButtonLoading = true;
            this.dialogLoading = true;
            const data = {
                credential: {
                    description: this.editForm.description,
                },
            };
            try {
                await withDelay(() => EditCredential(this.editForm.id, data));
                this.editDialogVisible = false;
                this.onRefresh();
                msg.success("操作成功");
            } catch (err) {
                this.editSubmitFlag = 1;
                this.handleFail(err, "操作");
            } finally {
                this.editButtonLoading = false;
                this.dialogLoading = false;
            }
        },

        // ------------------------- Create -------------------------
        onOpenCreateCredential() {
            this.createForm.description = "";
            this.createSubmitFlag = 1;
            this.createDialogVisible = true;
        },
        async onSubmitCreateCredential() {
            if (this.createSubmitFlag === 0) return;
            this.createSubmitFlag = 0;
            this.createButtonLoading = true;
            this.dialogLoading = true;
            const data = { credential: { description: this.createForm.description } };
            try {
                const res = await withDelay(() => CreateCredential(data));
                this.createDialogVisible = false;
                this.onRefresh();
                msg.success("创建成功");
                this.createForm.description = "";
                // Reset display state before opening the save dialog to avoid exposing plaintext on the second creation
                this.SaveCredential.Data = res.payload;
                this.SaveCredential.showFullCode = false;
                this.SaveCredential.DialogVisible = true;
            } catch (err) {
                this.createSubmitFlag = 1;
                this.handleFail(err, "创建");
            } finally {
                this.createButtonLoading = false;
                this.dialogLoading = false;
            }
        },

        // ------------------------- Switch status -------------------------
        async onSwitchStatus(row) {
            msg.success("正在操作，请稍后...");
            const data = {
                credential: {
                    status: row.status === "active" ? "inactive" : "active",
                },
            };
            try {
                await withDelay(() => EditCredential(row.id, data));
                this.onRefresh();
                msg.success("操作成功");
            } catch (err) {
                this.handleFail(err, "操作");
            }
        },

        // ------------------------- Delete -------------------------
        onDeleteCredential(row) {
            this.deleteFrom = [row];
            this.deleteSuccess = false;
            this.deleteSubmitFlag = 1;
            this.deleteDialogVisible = true;
        },
        async onSubmitDeleteCredential() {
            if (this.deleteSubmitFlag === 0) return;
            this.deleteSubmitFlag = 0;
            this.deleteButtonLoading = true;
            this.dialogLoading = true;
            try {
                await withDelay(() => DeleteCredential(this.deleteFrom[0].id));
                this.onRefresh();
                this.deleteSuccess = true;
            } catch (err) {
                this.deleteSubmitFlag = 1;
                this.handleFail(err, "删除");
            } finally {
                this.deleteButtonLoading = false;
                this.dialogLoading = false;
            }
        },
        handleDeleteSuccessConfirm() {
            this.deleteDialogVisible = false;
        },
        onDeleteDialogClosed() {
            this.deleteSuccess = false;
            this.deleteFrom = [];
        },

        // ------------------------- Copy credential -------------------------
        async onCopyCredential() {
            const raw = this.SaveCredential.Data;
            if (!raw) {
                msg.warning("没有可复制的内容");
                return;
            }
            // Support both string and object data shapes
            const text = typeof raw === "string" ? raw : JSON.stringify(raw, null, 2);
            try {
                await this.copyText(text);
                msg.success("复制成功");
            } catch {
                msg.error("复制失败");
            }
        },
    },
};
</script>

<style scoped lang="less">
.hint-message {
    background-color: #deecff;
    padding: 7px 16px;
    border-radius: 8px;
    margin-bottom: 10px;
}

.my_refresh {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.codepre {
    box-sizing: border-box;
    white-space: pre-wrap;
    word-wrap: break-word;
    word-break: break-all;
    overflow: auto;
    font-family: "Menlo", "Monaco", "Consolas", "Courier New", monospace;
    font-size: 13px;
    padding: 1px;
    margin: 0;
    line-height: 1.2;
    color: #333333;
    border-radius: 4px;
    background-color: #f5f5f5;
}

.code-container {
    position: relative;
    max-height: 350px;
    overflow: auto;
    margin-top: 10px;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    padding: 10px;
    background-color: #f5f5f5;
}

.overlay {
    position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.85);
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    backdrop-filter: blur(3px);
}

.overlay-text {
    font-size: 16px;
    color: #1476ff;
    font-weight: bold;
    padding: 8px 16px;
    background: rgba(255, 255, 255, 0.7);
    border-radius: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.5s;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.access-text {
    font-family: "Consolas", Courier, monospace;
    font-size: 16px;
}

.dialog-body {
    margin: 0 20px;
}

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
}

/* Save credential dialog: hint bar + copy button on the same row */
.save-credential-top {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
}

.save-credential-top .hint-message {
    flex: 1;
    margin-bottom: 0;
}

.account-info {
    margin: 0 16px 16px;
    padding-bottom: 16px;
    border-bottom: 1px solid #ebeef5;

    .info-value {
        margin-right: 4px;
    }
}
</style>
