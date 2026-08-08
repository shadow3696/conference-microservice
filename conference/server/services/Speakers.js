const axios = require('axios');
const CircuitBreaker = require('../libs/circuitBreaker');
const circuitBreaker = new CircuitBreaker();

class SpeakersService {
  constructor({ serviceRegistryUrl, serviceVersionIdentifier }) {
    this.serviceVersionIdentifier = serviceVersionIdentifier;
    this.serviceRegistryUrl = serviceRegistryUrl;
  }

  async getImage(path) {
    const { ip, port } = await this.getService(this.serviceName);
    return this.callService({
      method: "get",
      responseType: "stream",
      url: `http://${ip}:${port}/images/${path}`,
    });
  }

  async getNames() {
    const { ip, port } = await this.getService(this.serviceName);
    return this.callService({
      method: 'get',
      url: `http://${ip}:${port}/names`,
    });
  }

  async getListShort() {
    const { ip, port } = await this.getService(this.serviceName);
    return this.callService({
      method: 'get',
      url: `http://${ip}:${port}/list-short`,
    });
  }

  async getList() {
    const { ip, port } = await this.getService(this.serviceName);
    return this.callService({
      method: 'get',
      url: `http://${ip}:${port}/list`,
    });
  }

  async getAllArtwork() {
    const { ip, port } = await this.getService(this.serviceName);
    return this.callService({
      method: 'get',
      url: `http://${ip}:${port}/artworks`,
    });
  }

  async getSpeaker(shortname) {
    const { ip, port } = await this.getService(this.serviceName);
    return this.callService({
      method: 'get',
      url: `http://${ip}:${port}/speaker/${shortname}`,
    });
  }

  async getArtworkForSpeaker(shortname) {
    const { ip, port } = await this.getService(this.serviceName);
    return this.callService({
      method: 'get',
      url: `http://${ip}:${port}/artwork/${shortname}`,
    });
  }

  async callService(requestOptions) {
    return circuitBreaker.callService(requestOptions);
  }

  async getService(servicename) {
    const response = await axios
      .get(`${this.serviceRegistryUrl}/register/${servicename}/${this.serviceVersionIdentifier}`);
    return response.data;
  }

  serviceName = 'speakers-service';
}

module.exports = SpeakersService;
