package com.dhl.aichat.service;

import com.dhl.aichat.DTO.RegisterUserDTO;
import com.dhl.aichat.DTO.UpdateUserProfileDTO;
import com.dhl.aichat.DTO.UserLoginDTO;
import com.dhl.aichat.VO.UserProfileVO;

public interface IUserService {
    void register(RegisterUserDTO registerUserDTO);

    String login(UserLoginDTO userLoginDTO);

    UserProfileVO getProfile();

    void updateProfile(UpdateUserProfileDTO updateUserProfileDTO);
}
