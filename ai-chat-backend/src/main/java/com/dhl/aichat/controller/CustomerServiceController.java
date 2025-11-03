package com.dhl.aichat.controller;

import com.dhl.aichat.service.IAiService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;

@RequiredArgsConstructor
@RestController
@RequestMapping("/ai")
public class CustomerServiceController {
    private final IAiService iAiService;

    @RequestMapping(value = "/service", produces = "text/html;charset=utf-8")
    public Flux<String> service(@RequestParam String prompt,
                                @RequestParam String chatId,
                                @RequestParam(value = "resetMemory", required = false, defaultValue = "false") boolean resetMemory) {
        return iAiService.serviceChat(prompt, chatId, resetMemory);
    }
}
