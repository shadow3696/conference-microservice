const axios = require('axios');
const CircuitBreaker = require('../libs/circuitBreaker');
const circuitBreaker = new CircuitBreaker();

class FeedbackService {
  constructor({ serviceVersionIdentifier, serviceRegistryUrl }) {
    this.serviceVersionIdentifier = serviceVersionIdentifier;
    this.serviceRegistryUrl = serviceRegistryUrl;
  }

  async addEntry(name, title, message) {
    const { ip, port } = await this.getService(this.serviceName);
    return this.callService({
      method: 'POST',
      url: `http://${ip}:${port}/entry`,
      data: {
        name, title, message
      },
    })
  }

  async getList() {
    const { ip, port } = await this.getService(this.serviceName);
    return this.callService({
      method: 'GET',
      url: `http://${ip}:${port}/list`,
    })
  }

  async callService(requestOptions) {
    return circuitBreaker.callService(requestOptions);
  }

  async getService(servicename) {
    const response = await axios
      .get(`${this.serviceRegistryUrl}/register/${servicename}/${this.serviceVersionIdentifier}`);
    return response.data;
  }

  serviceName = 'feedbacks-service';
}

module.exports = FeedbackService;
