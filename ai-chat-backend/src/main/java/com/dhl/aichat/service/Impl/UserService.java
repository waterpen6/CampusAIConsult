package com.dhl.aichat.service.Impl;

import com.baomidou.mybatisplus.extension.toolkit.Db;
import com.dhl.aichat.DTO.RegisterUserDTO;
import com.dhl.aichat.DTO.UserLoginDTO;
import com.dhl.aichat.constant.JwtClaimsConstant;
import com.dhl.aichat.entity.User;
import com.dhl.aichat.exception.BizException;
import com.dhl.aichat.properties.JwtProperties;
import com.dhl.aichat.service.IUserService;
import com.dhl.aichat.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

import java.util.HashMap;
import java.util.Map;

import static com.dhl.aichat.exception.BizExceptionEnume.*;

@Service
public class UserService implements IUserService {
    @Autowired
    private JwtProperties jwtProperties;

    @Override
    public void register(RegisterUserDTO registerUserDTO) {
        String username = registerUserDTO.getUsername();
        String password = registerUserDTO.getPassword();
        User one = Db.lambdaQuery(User.class).eq(User::getUsername, username).one();
        if (one != null) {
            throw new BizException(USER_EXIST);
        }
        password = DigestUtils.md5DigestAsHex(password.getBytes());
        User user = User.builder()
                .username(username)
                .password(password)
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
        return generateJWT(user);
    }


    private String generateJWT(User user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put(JwtClaimsConstant.USER_ID, user.getId());
        return JwtUtil.createJWT(jwtProperties.getSecretKey(), jwtProperties.getTtlMillis(), claims);
    }
}
