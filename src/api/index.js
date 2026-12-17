// src/api/index.js
import ajax from "../api/ajax";

/** *********************************用户相关**************************************************** */

export const basicInfo = () => ajax("/v1/uias/user/basicInfo", "GET", null, null);
export const UserDomain = () => ajax("/v1/user/domain", "GET", null, null);

// 获取控制台服务链接 GET /v1/rest/endpoint
export const GetEndpoint = () => ajax("/v1/rest/endpoint", "GET", null, null);

// 获取安全验证设备 /v1/uias/security/verification/device
export const GetSecurityDevice = () => ajax("/v1/uias/security/verification/device", "GET", null, null);
// 获取绑定设备的验证码 /v1/uias/captcha/:schema/send
export const GetCaptcha = (paths) => ajax(`/v1/uias/captcha/${paths.schema}/send`, "POST", null, null);
// 校验验证码 /v1/uias/captcha/:schema/verify
export const VerifyCaptcha = (paths, data) => ajax(`/v1/uias/captcha/${paths.schema}/verify`, "POST", null, data);

// 重置/解绑VMFA设备 /v1/uias/vmfa/otp/reset
export const ResetVmfa = () => ajax("/v1/uias/vmfa/otp/reset", "POST");
// 创建VMFA设备 /v1/uias/vmfa/otp/devices
export const CreateVmfa = () => ajax("/v1/uias/vmfa/otp/devices", "POST");
// 绑定VMFA设备 /v1/uias/vmfa/otp/bind
export const BindVmfa = (data) => ajax("/v1/uias/vmfa/otp/bind", "POST", null, data);

// 修改用户信息 patch /v1/uias/user/basicInfo
export const UpdateUserInfo = (data) => ajax("/v1/uias/user/basicInfo", "PATCH", null, data);
// 打开或关闭登录验证 POST /v1/uias/user/2fa/toggle
export const ToggleSip = (data) => ajax("/v1/uias/user/2fa/toggle", "POST", null, data);
// 创建新设备验证码 POST /v1/uias/captcha/send
export const SendCaptcha = (data) => ajax("/v1/uias/captcha/send", "POST", null, data);
// 修改或绑定邮箱 POST /v1/uias/user/email
export const SetMail = (data) => ajax("/v1/uias/user/email", "POST", null, data);
// 修改密码 POST /v1/uias/user/password/reset
export const SetPasswd = (data) => ajax("/v1/uias/user/password/reset", "POST", null, data);

// 凭据管理
// 查询凭据 GET /v1/uias/user/credential
export const GetCredential = () => ajax("/v1/uias/user/credential", "GET", null);
// 删除凭据 DELETE /v1/uias/user/credential
export const DeleteCredential = (data) => ajax("/v1/uias/user/credential", "DELETE", null, data);
// 修改凭据 PATCH /v1/uias/user/credential
export const EditCredential = (data) => ajax("/v1/uias/user/credential", "PATCH", null, data);
// 创建凭据
export const CreateCredential = (data) => ajax("/v1/uias/user/credential", "POST", null, data);

// 获取项目
export const GetProject = () => ajax("/v1/uias/rest/project", "GET", null);

// 查询账号关闭状态 GET /v1/uias/user/account/shut
export const GetAccountShutState = () => ajax("/v1/uias/user/account/shut", "GET", null);
// 关闭账号 POST /v1/uias/user/account/shut
export const ShutAccount = () => ajax("/v1/uias/user/account/shut", "POST", null, null);
// 取消关闭账号 POST /v1/uias/user/account/revocation/shut
export const RevocationShut = () => ajax("/v1/uias/user/account/revocation/shut", "POST", null, null);
// 注销账号 POST /v1/uias/user/account/cancel
export const CancelAccount = () => ajax("/v1/uias/user/account/cancel", "POST", null, null);
