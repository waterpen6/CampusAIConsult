package com.dhl.aichat.service.Impl;

import com.baomidou.mybatisplus.extension.toolkit.Db;
import com.dhl.aichat.DTO.RegisterUserDTO;
import com.dhl.aichat.DTO.UpdateUserProfileDTO;
import com.dhl.aichat.DTO.UserLoginDTO;
import com.dhl.aichat.VO.UserProfileVO;
import com.dhl.aichat.constant.JwtClaimsConstant;
import com.dhl.aichat.context.BaseContext;
import com.dhl.aichat.entity.User;
import com.dhl.aichat.exception.BizException;
import com.dhl.aichat.properties.JwtProperties;
import com.dhl.aichat.service.IUserService;
import com.dhl.aichat.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import static com.dhl.aichat.exception.BizExceptionEnume.EMAIL_EXIST;
import static com.dhl.aichat.exception.BizExceptionEnume.PHONE_EXIST;
import static com.dhl.aichat.exception.BizExceptionEnume.USER_EXIST;
import static com.dhl.aichat.exception.BizExceptionEnume.USER_NOT_EXIST;

@Service
public class UserService implements IUserService {
    @Autowired
    private JwtProperties jwtProperties;

    @Override
    public void register(RegisterUserDTO registerUserDTO) {
        String username = registerUserDTO.getUsername();
        String password = registerUserDTO.getPassword();
        String email = registerUserDTO.getEmail();
        User existedUser = Db.lambdaQuery(User.class).eq(User::getUsername, username).one();
        if (existedUser != null) {
            throw new BizException(USER_EXIST);
        }
        if (StringUtils.hasText(email)) {
            String normalizedEmail = email.trim();
            User existedEmail = Db.lambdaQuery(User.class)
                    .eq(User::getEmail, normalizedEmail)
                    .one();
            if (existedEmail != null) {
                throw new BizException(EMAIL_EXIST);
            }
            email = normalizedEmail;
        } else {
            email = null;
        }
        password = DigestUtils.md5DigestAsHex(password.getBytes());
        LocalDateTime now = LocalDateTime.now();
        User user = User.builder()
                .username(username)
                .password(password)
                .email(email)
                .isActive(Boolean.TRUE)
                .createdTime(now)
                .updatedTime(now)
                .build();
        Db.save(user);
    }

    @Override
    public String login(UserLoginDTO userLoginDTO) {
        String password = userLoginDTO.getPassword();
        password = DigestUtils.md5DigestAsHex(password.getBytes());
        User user = Db.lambdaQuery(User.class)
                .eq(User::getUsername, userLoginDTO.getUsername())
                .eq(User::getPassword, password)
                .one();
        if (user == null) {
            throw new BizException(USER_NOT_EXIST);
        }
        LocalDateTime now = LocalDateTime.now();
        Db.lambdaUpdate(User.class)
                .eq(User::getId, user.getId())
                .set(true, User::getLastLogin, now)
                .set(true, User::getUpdatedTime, now)
                .update();
        return generateJWT(user);
    }

    @Override
    public UserProfileVO getProfile() {
        Long userId = BaseContext.getCurrentId();
        User user = Db.getById(userId, User.class);
        if (user == null) {
            throw new BizException(USER_NOT_EXIST);
        }
        return UserProfileVO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .isActive(user.getIsActive())
                .createdTime(user.getCreatedTime())
                .lastLogin(user.getLastLogin())
                .build();
    }

    @Override
    public void updateProfile(UpdateUserProfileDTO updateUserProfileDTO) {
        Long userId = BaseContext.getCurrentId();
        User user = Db.getById(userId, User.class);
        if (user == null) {
            throw new BizException(USER_NOT_EXIST);
        }
        String email = normalize(updateUserProfileDTO.getEmail());
        String phone = normalize(updateUserProfileDTO.getPhone());
        if (email != null) {
            User emailConflict = Db.lambdaQuery(User.class)
                    .eq(User::getEmail, email)
                    .ne(User::getId, userId)
                    .one();
            if (emailConflict != null) {
                throw new BizException(EMAIL_EXIST);
            }
        }
        if (phone != null) {
            User phoneConflict = Db.lambdaQuery(User.class)
                    .eq(User::getPhone, phone)
                    .ne(User::getId, userId)
                    .one();
            if (phoneConflict != null) {
                throw new BizException(PHONE_EXIST);
            }
        }
        LocalDateTime now = LocalDateTime.now();
        Db.lambdaUpdate(User.class)
                .eq(User::getId, userId)
                .set(true, User::getEmail, email)
                .set(true, User::getPhone, phone)
                .set(true, User::getUpdatedTime, now)
                .update();
    }

    private String generateJWT(User user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put(JwtClaimsConstant.USER_ID, user.getId());
        return JwtUtil.createJWT(jwtProperties.getSecretKey(), jwtProperties.getTtlMillis(), claims);
    }

    private String normalize(String value) {
        if (!StringUtils.hasText(value)) {
            return null;
        }
        return value.trim();
    }
}
