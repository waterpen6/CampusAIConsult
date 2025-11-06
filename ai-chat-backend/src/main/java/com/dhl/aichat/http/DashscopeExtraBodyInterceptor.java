package com.dhl.aichat.http;

import com.dhl.aichat.constant.DashScopeConstants;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.ClientHttpRequestExecution;
import org.springframework.http.client.ClientHttpRequestInterceptor;
import org.springframework.http.HttpRequest;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.util.CollectionUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Slf4j
@RequiredArgsConstructor
public class DashscopeExtraBodyInterceptor implements ClientHttpRequestInterceptor {

    private final ObjectMapper objectMapper;

    @Override
    public ClientHttpResponse intercept(HttpRequest request, byte[] body, ClientHttpRequestExecution execution) throws IOException {
        HttpHeaders headers = request.getHeaders();
        List<String> extraBodyHeaders = headers.remove(DashScopeConstants.EXTRA_BODY_HEADER);
        if (CollectionUtils.isEmpty(extraBodyHeaders)) {
            return execution.execute(request, body);
        }
        String extraBodyJson = extraBodyHeaders.get(0);
        byte[] mergedBody = mergeBody(body, extraBodyJson);
        return execution.execute(request, mergedBody);
    }

    private byte[] mergeBody(byte[] originalBody, String extraBodyJson) throws IOException {
        ObjectNode baseNode = readObjectNode(originalBody);
        ObjectNode extraNode = readObjectNode(extraBodyJson.getBytes(StandardCharsets.UTF_8));
        baseNode.setAll(extraNode);
        return objectMapper.writeValueAsBytes(baseNode);
    }

    private ObjectNode readObjectNode(byte[] source) throws IOException {
        if (source == null || source.length == 0) {
            return objectMapper.createObjectNode();
        }
        JsonNode node = objectMapper.readTree(source);
        if (node instanceof ObjectNode objectNode) {
            return objectNode;
        }
        log.warn("Expected JSON object in DashScope request body but found {}, replacing with empty object.", node.getNodeType());
        return objectMapper.createObjectNode();
    }
}




