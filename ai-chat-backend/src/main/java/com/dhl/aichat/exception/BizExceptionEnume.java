package com.dhl.aichat.exception;

import lombok.Getter;

@Getter
public enum BizExceptionEnume {
    USER_EXIST(100, "用户已存在"),
    USER_NOT_EXIST(101, "用户不存在"),
    EMAIL_EXIST(102, "邮箱已被使用"),
    PHONE_EXIST(103, "手机号已被使用"),
    USER_NOT_LOGIN(104, "用户未登录"),

    FILE_UPLOAD_AND_DEEP_THINKING_CANNOT_BE_OPENED_AT_THE_SAME_TIME(200, "文件上传与深度思考不能同时开启"),
    ;

    private final Integer code;
    private final String msg;

    BizExceptionEnume(Integer code, String msg) {
        this.code = code;
        this.msg = msg;
    }
}
