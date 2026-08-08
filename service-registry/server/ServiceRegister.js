const semver = require('semver');
const crypto = require('crypto');

class ServiceRegistry {
  constructor(log) {
    this.log = log;
    this.services = {};
    this.timeout = 3600; // second
  }

  get(name, version) {
    this.cleanup();
    const serviceResult = Object.values(this.services)
      .filter(service => service.name === name && semver.satisfies(service.version, version));
    const index = crypto.randomBytes(1)[0] % serviceResult.length;
    return serviceResult[index];
  }

  // eslint-disable-next-line consistent-return
  register(name, version, ip, port) {
    this.cleanup();
    const key = name + version + ip + port;

    if (!this.services[key]) {
      this.services[key] = {};
      this.services[key].timestamp = Math.floor(Date.now() / 1000);
      this.services[key].ip = ip;
      this.services[key].name = name;
      this.services[key].version = version;
      this.services[key].port = port;
      this.log.debug(
        `Added Services ${name}, version ${version} at ${ip}:${port}`,
      );

      return key;
    }

    this.services[key].timestamp = Math.floor(Date.now() / 1000);
    this.log.debug(
      `Update Services ${name}, version ${version} at ${ip}:${port}`,
    );
  }

  unRegister(name, version, ip, port) {
    const key = name + version + ip + port;
    delete this.services[key];
    return key;
  }

  cleanup() {
    const now = Math.floor(Date.now() / 1000);
    Object.keys(this.services).forEach((key) => {
      if (this.services[key].timestamp + this.timeout < now) {
        delete this.services[key];
        this.log.debug(`Removed Service ${key}`);
      }
    });
  }
}

module.exports = ServiceRegistry;
