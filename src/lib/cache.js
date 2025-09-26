class Cache {
  constructor() {
    this.data = new Map();
    this.ttl = 3600000;
  }

  set(key, value, ttl = this.ttl) {
    this.data.set(key, {
      value,
      expires: Date.now() + ttl
    });
  }

  get(key) {
    const item = this.data.get(key);
    
    if (!item) return null;
    
    if (Date.now() > item.expires) {
      this.data.delete(key);
      return null;
    }
    
    return item.value;
  }

  delete(key) {
    this.data.delete(key);
  }

  clear() {
    this.data.clear();
  }

  startCleanup(interval = 60000) {
    setInterval(() => {
      const now = Date.now();
      for (const [key, item] of this.data.entries()) {
        if (now > item.expires) {
          this.data.delete(key);
        }
      }
    }, interval);
  }
}

module.exports = Cache;