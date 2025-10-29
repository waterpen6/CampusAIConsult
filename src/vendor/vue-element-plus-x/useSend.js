// 兼容 vue-element-plus-x 1.1.4 缺失 XRequest 导出的本地补丁
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError('Cannot ' + msg);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, 'read from private field'), getter ? getter.call(obj) : member.get(obj));
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError('Cannot add the same private member more than once') : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, 'write to private field'), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, 'access private method'), method);
var _instance, _transformer, _baseURL, _baseOptions, _onAbort, _onMessage, _onError, _onOpen, _type, _controller, _onFinish, _messages, _XRequest_instances, sendWithFetch_fn, sendWithSSE_fn;
import { ref } from 'vue';
class XRequest {
  constructor({
    baseURL,
    onAbort,
    onMessage,
    onError,
    baseOptions,
    transformer,
    type,
    onFinish,
    ...props
  } = {}) {
    __privateAdd(this, _XRequest_instances);
    __privateAdd(this, _instance, null);
    __privateAdd(this, _transformer);
    __privateAdd(this, _baseURL);
    __privateAdd(this, _baseOptions);
    __privateAdd(this, _onAbort);
    __privateAdd(this, _onMessage);
    __privateAdd(this, _onError);
    __privateAdd(this, _onOpen);
    __privateAdd(this, _type, 'sse');
    __privateAdd(this, _controller, null);
    __privateAdd(this, _onFinish);
    __privateAdd(this, _messages, []);
    __privateSet(this, _baseURL, baseURL ?? '');
    __privateSet(this, _baseOptions, baseOptions ?? {});
    if (onAbort) __privateSet(this, _onAbort, onAbort);
    if (onMessage) __privateSet(this, _onMessage, onMessage);
    if (onError) __privateSet(this, _onError, onError);
    if (onFinish) __privateSet(this, _onFinish, onFinish);
    if (props.onOpen) __privateSet(this, _onOpen, props.onOpen);
    if (transformer) __privateSet(this, _transformer, transformer);
    if (type) __privateSet(this, _type, type);
    this.abort = this.abort.bind(this);
    this.send = this.send.bind(this);
  }
  send(url, options = {}) {
    switch (__privateGet(this, _type)) {
      case 'fetch':
        __privateMethod(this, _XRequest_instances, sendWithFetch_fn).call(this, url, options);
        break;
      default:
        __privateMethod(this, _XRequest_instances, sendWithSSE_fn).call(this, url, options);
    }
    return this;
  }
  abort() {
    const instance = __privateGet(this, _instance);
    if (instance && typeof instance.close === 'function') instance.close();
    __privateSet(this, _instance, null);
    const controller = __privateGet(this, _controller);
    if (controller) controller.abort();
    __privateSet(this, _controller, null);
    const onAbort = __privateGet(this, _onAbort);
    if (onAbort) onAbort(__privateGet(this, _messages));
    __privateSet(this, _messages, []);
  }
}
_instance = new WeakMap();
_transformer = new WeakMap();
_baseURL = new WeakMap();
_baseOptions = new WeakMap();
_onAbort = new WeakMap();
_onMessage = new WeakMap();
_onError = new WeakMap();
_onOpen = new WeakMap();
_type = new WeakMap();
_controller = new WeakMap();
_onFinish = new WeakMap();
_messages = new WeakMap();
_XRequest_instances = new WeakSet();
sendWithFetch_fn = function(url, options = {}) {
  __privateSet(this, _controller, new AbortController());
  const signal = __privateGet(this, _controller).signal;
  const fetchOptions = {
    ...options,
    signal,
  };
  return fetch(__privateGet(this, _baseURL) + url, fetchOptions)
    .then((res) => res.body)
    .then(async (body) => {
      if (!body) return Promise.reject(new Error('Response body is null in stream mode'));
      const reader = body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;
      while (!done) {
        const { value, done: streamDone } = await reader.read();
        done = streamDone;
        if (streamDone) {
          const onFinish = __privateGet(this, _onFinish);
          if (onFinish) onFinish(__privateGet(this, _messages));
          return;
        }
        if (value) {
          const chunk = decoder.decode(value, {
            stream: true,
          });
          const chunkUse = chunk.startsWith('data: ') ? chunk.slice(6) : chunk;
          try {
            const transformer = __privateGet(this, _transformer);
            const res = transformer ? transformer.call(this, chunkUse) : chunkUse;
            __privateGet(this, _messages).push(res);
            const onMessage = __privateGet(this, _onMessage);
            if (onMessage) onMessage.call(this, res);
          } catch (error) {
            const onError = __privateGet(this, _onError);
            if (onError) onError.call(this, error);
            const controller = __privateGet(this, _controller);
            if (controller) controller.abort();
            return Promise.reject(error);
          }
        }
      }
    })
    .catch((err) => {
      if (err.name === 'AbortError') {
        const onAbort = __privateGet(this, _onAbort);
        if (onAbort) onAbort(__privateGet(this, _messages));
        return;
      }
      const onError = __privateGet(this, _onError);
      if (onError) onError.call(this, err);
      const controller = __privateGet(this, _controller);
      if (controller) controller.abort();
    });
};
sendWithSSE_fn = function(url, options = {}) {
  const es = new EventSource(__privateGet(this, _baseURL) + url, {
    ...__privateGet(this, _baseOptions),
    ...options,
  });
  es.onmessage = (e) => {
    const transformer = __privateGet(this, _transformer);
    const res = transformer ? transformer.call(this, e.data) : e;
    const onMessage = __privateGet(this, _onMessage);
    if (onMessage) onMessage.call(this, res);
  };
  es.onopen = () => {
    const onOpen = __privateGet(this, _onOpen);
    if (onOpen) onOpen.call(this);
  };
  es.onerror = (ev) => {
    if (es.readyState === EventSource.CLOSED) {
      const onFinish = __privateGet(this, _onFinish);
      if (onFinish) onFinish(__privateGet(this, _messages));
    } else {
      const onError = __privateGet(this, _onError);
      if (onError) onError.call(this, es, ev);
    }
    this.abort();
  };
  __privateSet(this, _instance, es);
  return es;
};
function useSend({ onAbort, sendHandler, abortHandler } = {}) {
  const loading = ref(false);
  const handleSend = (...args) => {
    if (loading.value) return;
    if (sendHandler) sendHandler(...args);
    loading.value = true;
  };
  const handleAbort = () => {
    loading.value = false;
    if (abortHandler) abortHandler();
    if (onAbort) onAbort();
  };
  const handleFinish = () => {
    loading.value = false;
  };
  return {
    loading,
    abort: handleAbort,
    send: handleSend,
    finish: handleFinish,
  };
}
export { XRequest, useSend };
