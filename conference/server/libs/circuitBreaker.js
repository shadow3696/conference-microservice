const axios = require('axios');

class CircuitBreaker {
  constructor() {
    this.states = {};
    this.failureThreshold = 5;
    this.cooldownPeriod = 10;
    this.requestTimeout = 2;
  }

  async callService(requestOptions) {
    const endPoint = `${requestOptions.method}:${requestOptions.url}`;

    if (!this.canRequest(endPoint)) return false;
    requestOptions.timeout = this.requestTimeout * 1000;

    try {
      const response = await axios(requestOptions);
      this.onSuccess(endPoint);
      return response.data;
    } catch (err) {
      console.log(err);
      this.onFailure(endPoint);
      return false;
    }
  }

  initState(endPoint) {
    this.states[endPoint] = {
      failure: 0,
      cooldownPeriod: this.cooldownPeriod,
      circuit: 'CLOSED',
      nextTry: 0,
    };
  }

  onSuccess(endPoint) {
    this.initState(endPoint);
  }

  onFailure(endPoint) {
    const state = this.states[endPoint];
    state.failure += 1;
    if (state.failure > this.failureThreshold) {
      state.circuit = 'OPEN';
      state.nextTry = Date.now() / 1000 + this.cooldownPeriod;
      console.log(`ALERT: OPEN the circuit for the ${endPoint}`);
    }
  }

  canRequest(endPoint) {
    if (!this.states[endPoint]) this.initState(endPoint);

    const state = this.states[endPoint];
    if (state.circuit === 'CLOSED') return true;

    const now = Date.now() / 1000;
    if (state.nextTry <= now) {
      state.circuit = 'HALF';
      return true;
    }

    return false;
  }
}

module.exports = CircuitBreaker;
