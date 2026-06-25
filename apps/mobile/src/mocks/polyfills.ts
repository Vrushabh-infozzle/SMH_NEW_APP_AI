// @ts-nocheck
/**
 * Web-API polyfills for Hermes / React Native so MSW's interceptors
 * (@mswjs/interceptors) can load AND actually intercept. Hermes lacks the DOM
 * event constructors MSW's XHR/fetch interceptors dispatch. These are functional
 * (not just stubs) so event dispatch to listeners works. Import BEFORE 'msw/native'.
 */
const g = globalThis;

if (typeof g.EventTarget === 'undefined') {
  g.EventTarget = class EventTarget {
    constructor() {
      this.__l = {};
    }
    addEventListener(type, cb) {
      if (!cb) return;
      (this.__l[type] || (this.__l[type] = [])).push(
        typeof cb === 'function' ? cb : cb.handleEvent.bind(cb),
      );
    }
    removeEventListener(type, cb) {
      this.__l[type] = (this.__l[type] || []).filter((f) => f !== cb && f.__orig !== cb);
    }
    dispatchEvent(event) {
      if (event && !event.target) event.target = this;
      if (event) event.currentTarget = this;
      const list = (this.__l[event && event.type] || []).slice();
      for (const f of list) {
        try {
          f.call(this, event);
        } catch (e) {
          /* swallow */
        }
      }
      const on = this['on' + (event && event.type)];
      if (typeof on === 'function') {
        try {
          on.call(this, event);
        } catch (e) {
          /* swallow */
        }
      }
      return !(event && event.defaultPrevented);
    }
  };
}

if (typeof g.Event === 'undefined') {
  g.Event = class Event {
    constructor(type, init = {}) {
      this.type = type;
      this.bubbles = !!init.bubbles;
      this.cancelable = !!init.cancelable;
      this.composed = !!init.composed;
      this.defaultPrevented = false;
      this.target = null;
      this.currentTarget = null;
      this.timeStamp = 0;
    }
    preventDefault() {
      this.defaultPrevented = true;
    }
    stopPropagation() {}
    stopImmediatePropagation() {}
  };
}

if (typeof g.MessageEvent === 'undefined') {
  g.MessageEvent = class MessageEvent extends g.Event {
    constructor(type, init = {}) {
      super(type, init);
      this.data = init.data == null ? null : init.data;
      this.origin = init.origin || '';
      this.lastEventId = init.lastEventId || '';
      this.ports = init.ports || [];
      this.source = init.source || null;
    }
  };
}

if (typeof g.CloseEvent === 'undefined') {
  g.CloseEvent = class CloseEvent extends g.Event {
    constructor(type, init = {}) {
      super(type, init);
      this.code = init.code || 0;
      this.reason = init.reason || '';
      this.wasClean = !!init.wasClean;
    }
  };
}

if (typeof g.ProgressEvent === 'undefined') {
  g.ProgressEvent = class ProgressEvent extends g.Event {
    constructor(type, init = {}) {
      super(type, init);
      this.lengthComputable = !!init.lengthComputable;
      this.loaded = init.loaded || 0;
      this.total = init.total || 0;
    }
  };
}

if (typeof g.BroadcastChannel === 'undefined') {
  g.BroadcastChannel = class BroadcastChannel {
    constructor(name) {
      this.name = name;
      this.onmessage = null;
    }
    postMessage() {}
    close() {}
    addEventListener() {}
    removeEventListener() {}
  };
}

export {};
