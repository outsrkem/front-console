<template>
    <div>
        <el-card>
            <template #header>
                <div class="card-header">
                    <div class="header-title">个人信息</div>
                </div>
            </template>
            <div v-loading="loading">
                <div class="hint-message">
                    <el-text>
                        <el-icon style="color: #1476ff"><WarningFilled /></el-icon>
                        <span style="margin-left: 5px">绑定邮箱、手机、虚拟MFA并开启登录保护，能够提升账号的安全性。为防止密码泄露，建议定期修改密码。 </span>
                    </el-text>
                </div>
                <div>
                    <el-divider style="margin-top: 20px; margin-bottom: 20px" content-position="left">基础信息</el-divider>
                    <div class="line-row">
                        <el-text class="title">账号名称</el-text>
                        <el-text class="value"> {{ userInfo.account }}</el-text>
                    </div>
                    <div class="line-row">
                        <el-text class="title">用户名</el-text>
                        <el-text class="value">
                            <span style="margin-right: 10px">{{ userInfo.username }}</span>
                            <el-tooltip class="box-item" effect="light" content="用户名由管理员设置，如需修改，请联系管理员。" placement="right">
                                <el-icon style="color: #9fa1a5"><QuestionFilled /></el-icon>
                            </el-tooltip>
                        </el-text>
                    </div>
                    <div class="line-row">
                        <el-text class="title">注册时间</el-text>
                        <el-text class="value">{{ formatDate(userInfo.create_time) }}</el-text>
                    </div>
                    <div class="line-row">
                        <el-text class="title">最近登录时间</el-text>
                        <el-text class="value">{{ formatDate(userInfo.last_login_at) }}</el-text>
                    </div>

                    <el-divider style="margin-top: 20px; margin-bottom: 20px" content-position="left">安全信息</el-divider>
                    <div class="line-row">
                        <el-text class="title">手机号码</el-text>
                        <span v-if="userInfo.mobile === ''">
                            <el-text class="value">
                                <el-icon class="warning-color"><WarningFilled /></el-icon>
                                <span style="margin-left: 5px">未绑定</span>
                            </el-text>
                        </span>
                        <span v-else>
                            <el-text class="value">
                                <el-icon class="success-color"><SuccessFilled /></el-icon>
                                <span style="margin-left: 5px">{{ userInfo.mobile }}</span>
                            </el-text>
                        </span>
                    </div>
                    <div class="line-row">
                        <el-text class="title">邮箱号码</el-text>
                        <span v-if="userInfo.email === ''">
                            <el-text class="value">
                                <el-icon class="warning-color"><WarningFilled /></el-icon>
                                <span style="margin-left: 5px">未绑定</span>
                            </el-text>
                            <el-button link type="primary" @click="onUpdateEmail()">绑定</el-button>
                        </span>
                        <span v-else>
                            <el-text class="value">
                                <el-icon class="success-color"><SuccessFilled /></el-icon>
                                <span style="margin-left: 5px">{{ userInfo.email }}</span>
                            </el-text>
                            <el-button link type="primary" @click="onUpdateEmail()">修改</el-button>
                        </span>
                    </div>
                    <div class="line-row">
                        <el-text class="title">登录密码</el-text>
                        <el-text class="value">
                            <el-icon class="success-color"><SuccessFilled /></el-icon>
                            <span style="margin-left: 5px">{{ userInfo.password }}</span>
                        </el-text>
                        <el-button link type="primary" @click="onChangePassword()">修改</el-button>
                    </div>
                    <div class="line-row">
                        <el-text class="title">虚拟MFA</el-text>
                        <span v-if="userInfo.vmfa">
                            <el-text class="value">
                                <el-icon class="success-color"><SuccessFilled /></el-icon>
                                <span style="margin-left: 5px">{{ userInfo.vmfa }}</span>
                            </el-text>
                            <el-button link type="primary" @click="onResetVmfa()">重置</el-button>
                        </span>
                        <span v-else>
                            <el-text class="value">
                                <el-icon class="warning-color"><WarningFilled /></el-icon>
                                <span style="margin-left: 5px">未绑定</span>
                            </el-text>
                            <el-button link type="primary" @click="onOpenBindVmfa()">绑定</el-button>
                        </span>
                    </div>
                    <div class="line-row">
                        <el-text class="title">登录保护</el-text>
                        <span v-if="userInfo.sip === 'ON'">
                            <el-text class="value">
                                <el-icon class="success-color"><SuccessFilled /></el-icon>
                                <span style="margin-left: 5px">已开启</span>
                            </el-text>
                            <el-button link type="primary" @click="onSwitchSip()">关闭</el-button>
                        </span>
                        <span v-else>
                            <el-text class="value">
                                <el-icon class="warning-color"><WarningFilled /></el-icon>
                                <span style="margin-left: 5px">未开启</span>
                            </el-text>
                            <el-button link type="primary" @click="onSwitchSip()">开启</el-button>
                        </span>
                    </div>
                    <div class="line-row">
                        <el-text class="title">会话空闲</el-text>
                        <el-text class="value">
                            <el-icon class="success-color"><Clock /></el-icon>
                            <span style="margin-left: 5px">{{ formatSessionTime }}</span>
                        </el-text>
                        <el-button link type="primary" @click="OpenSIT()">修改</el-button>
                    </div>

                    <el-divider style="margin-top: 20px; margin-bottom: 20px" content-position="left">注销账号</el-divider>
                    <div style="margin-left: 100px; width: 800px">
                        <el-text>{{ cancelmsg }}</el-text>
                        <br />
                        <el-text>关闭账号24小时后，再点击注销账号，以便永久注销。</el-text>
                        <br />
                        <el-text v-if="accountShutState.state" type="danger"> 账号关闭时间：{{ formatDate(accountShutState.shut_at) }}</el-text>
                    </div>

                    <div v-if="accountShutState.state" style="margin-left: 100px; margin-top: 10px; width: 800px">
                        <el-button plain size="small" type="danger" @click="onRevocationShut()">撤销关闭</el-button>
                        <el-button plain size="small" type="danger" @click="onCancelAccount()">注销账号</el-button>
                    </div>
                    <div v-else style="margin-left: 100px; margin-top: 10px; width: 800px">
                        <el-button plain size="small" @click="onShutAccount()">关闭账号</el-button>
                    </div>
                </div>
            </div>
        </el-card>
    </div>

    <!-- Bind VMFA dialog -->
    <el-dialog v-model="dialogVisible" :close-on-click-modal="false" title="绑定VMFA" width="300">
        <div style="display: flex; justify-content: center; padding: 10px">
            <div style="width: 200px">
                <div style="margin-bottom: 16px">
                    <div style="font-size: 14px; margin-bottom: 8px; color: #303133">使用虚拟MFA程序扫描二维码</div>
                    <div class="qr-border-box">
                        <SvgQrcode :content="vmfaUrl" :size="120" :padding="1" />
                    </div>
                </div>
                <div style="margin-bottom: 16px">
                    <div style="font-size: 14px; margin-bottom: 8px; color: #303133">输入动态验证码</div>
                    <el-input
                        v-model="form.bindVmfaCaptcha"
                        placeholder="6位数字验证码"
                        maxlength="6"
                        @input="form.bindVmfaCaptcha = form.bindVmfaCaptcha.trim()" />
                </div>
                <div>
                    <el-button style="width: 100%" type="primary" :loading="vmfaSubmitting" @click="submitBindVmfa">绑定VMFA设备</el-button>
                </div>
            </div>
        </div>
    </el-dialog>

    <!-- Session idle timeout dialog -->
    <Sit ref="Sit" :idle-timeout-str="userInfo.session_idle_timeout" @update:idle-timeout-str="userInfo.session_idle_timeout = $event" />

    <!-- Cancel / shut account dialog -->
    <CancelAccount ref="CancelAccount" :vdata="accountShutData" />
</template>

<script>
import { QuestionFilled, WarningFilled, SuccessFilled, Clock } from "@element-plus/icons-vue";
import { basicInfo, CreateVmfa, BindVmfa, GetAccountShutState } from "../../api/index.js";
import { formatTime } from "../../utils/date.js";
import { withDelay } from "../../utils/common.js";
import SvgQrcode from "../../components/SvgQrcode.vue";
import CancelAccount from "./safety/cancelAccount.vue";
import Sit from "./safety/sit.vue";
import { msg } from "../../utils/message.ts";

export default {
    name: "UserCenterIndex",
    components: {
        QuestionFilled,
        WarningFilled,
        SuccessFilled,
        Clock,
        CancelAccount,
        SvgQrcode,
        Sit,
    },
    data() {
        return {
            userInfo: {
                email: "",
                mobile: "",
                password: "",
            },
            cancelmsg:
                "如果您不再使用此账号，可以将其注销，账号注销后，数据会被删除且无法恢复。\
            注销包括关闭账号、注销账号两步。",
            dialogVisible: false,
            vmfaUrl: "",
            vmfaSubmitting: false,
            form: {
                bindVmfaCaptcha: "",
            },
            loading: true,
            accountShutState: {
                state: false,
            },
            accountShutData: {
                title: "",
            },
        };
    },
    computed: {
        formatSessionTime() {
            const val = this.userInfo?.session_idle_timeout;
            if (!val) return "";
            return val.replace(/([0-9]+)h/g, "$1小时").replace(/([0-9]+)m/g, "$1分钟");
        },
    },
    created() {
        this.onRefresh();
    },
    methods: {
        formatDate(time) {
            return formatTime(time);
        },

        getErrMsg(err) {
            return err?.data?.metadata?.message || "";
        },

        onRefresh() {
            this.loading = true;
            Promise.all([this.GetbasicInfo(), this.loadGetAccountShutState()]).finally(() => {
                this.loading = false;
            });
        },

        async GetbasicInfo() {
            const res = await withDelay(() => basicInfo());
            this.userInfo = res.payload.userinfo;
            this.userInfo.password = "●●●●●●●●●";
        },

        async loadGetAccountShutState() {
            const res = await withDelay(() => GetAccountShutState());
            this.accountShutState = res.payload;
        },

        OpenSIT() {
            this.$refs.Sit.OpenSitDialog();
        },

        onOpenBindVmfa() {
            this.loadVmfaQrcode();
        },
        async loadVmfaQrcode() {
            try {
                const res = await withDelay(() => CreateVmfa());
                this.vmfaUrl = res.payload.vmfa.totp.url;
                this.form.bindVmfaCaptcha = "";
                this.dialogVisible = true;
            } catch (err) {
                msg.error("获取二维码失败" + this.getErrMsg(err));
            }
        },
        async submitBindVmfa() {
            const captcha = this.form.bindVmfaCaptcha;
            if (!captcha) {
                msg.warning("请输入验证码");
                return;
            }
            if (!/^[0-9]{6}$/.test(captcha)) {
                msg.warning("验证码必须为6位数字");
                return;
            }
            this.vmfaSubmitting = true;
            const data = { vmfa: { totp: { captcha } } };
            try {
                await withDelay(() => BindVmfa(data));
                this.$notify({ title: "绑定成功", duration: 2000, type: "success" });
                this.dialogVisible = false;
                this.form.bindVmfaCaptcha = "";
                this.onRefresh();
            } catch (err) {
                this.$notify({
                    title: "绑定失败",
                    duration: 9000,
                    message: this.getErrMsg(err) || "绑定验证码校验失败",
                    type: "warning",
                });
            } finally {
                this.vmfaSubmitting = false;
            }
        },
        onResetVmfa() {
            this.$router.push({ name: "safety", query: { type: "vmfa" } });
        },

        onChangePassword() {
            this.$router.push({ name: "safety", query: { type: "password" } });
        },
        onUpdateEmail() {
            this.$router.push({ name: "safety", query: { type: "email" } });
        },
        onSwitchSip() {
            this.$router.push({ name: "safety", query: { type: "sip" } });
        },

        openCancelAccountDialog(config) {
            this.accountShutData = config;
            this.$refs.CancelAccount.openDeleteUserDialog();
        },
        onShutAccount() {
            this.openCancelAccountDialog({
                mark: "shut",
                captchaKey: "SHOU_ACCOUNT",
                title: "关闭账号",
                submitTxt: "确认关闭",
            });
        },
        onRevocationShut() {
            this.openCancelAccountDialog({
                mark: "revocation",
                captchaKey: "REVOCATION_SHUT",
                title: "撤销关闭账号",
                submitTxt: "确认撤销",
            });
        },
        onCancelAccount() {
            this.openCancelAccountDialog({
                mark: "cancel",
                captchaKey: "CANCEL_ACCOUNT",
                title: "注销账号",
                submitTxt: "确认注销",
            });
        },
    },
};
</script>

<style scoped lang="less">
.title {
    display: inline-block;
    width: 120px;
    margin-left: 100px;
    margin-right: 5px;
    margin-bottom: 5px;
    margin-top: 5px;
}
.value {
    display: inline-block;
    width: 230px;
}
.success-color {
    color: #5cb300;
}
.warning-color {
    color: #ffb700;
}
.hint-message {
    background-color: #deecff;
    padding-top: 7px;
    padding-bottom: 7px;
    border-radius: 8px;
    padding-left: 16px;
    padding-right: 16px;
    margin-bottom: 10px;
}
.qr-border-box {
    border: 1px solid #333;
    display: inline-flex;
    justify-content: center;
    align-items: center;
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
</style>
