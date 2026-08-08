const express = require('express');
const ServiceRegistry = require('./ServiceRegister');

const service = express();

module.exports = (config) => {
  const log = config.log();
  const serviceRegistry = new ServiceRegistry(log);

  // Add a request logging middleware in development mode
  if (service.get('env') === 'development') {
    service.use((req, res, next) => {
      log.debug(`${req.method}: ${req.url}`);
      return next();
    });
  }

  service.put(
    '/register/:serviceName/:serviceVersion/:servicePort',
    (req, res, next) => {
      const { serviceName, serviceVersion, servicePort } = req.params;

      // IPV6 in URL should be in bracket but IPV4 can be used without bracket
      // "http://[2001:db8::1]:8080/path"
      const serviceIP = req.socket.remoteAddress.includes('::') ? `[${req.socket.remoteAddress}]` : req.socket.remoteAddress;

      const serviceKey = serviceRegistry.register(
        serviceName,
        serviceVersion,
        serviceIP,
        servicePort,
      );

      return res.json({ result: serviceKey });
    },
  );

  service.delete(
    '/register/:serviceName/:serviceVersion/:servicePort',
    (req, res, next) => {
      const { serviceName, serviceVersion, servicePort } = req.params;

      // IPV6 in URL should be in bracket but IPV4 can be used without bracket
      // "http://[2001:db8::1]:8080/path"
      const serviceIP = req.socket.remoteAddress.includes('::')
        ? `[${req.socket.remoteAddress}]`
        : req.socket.remoteAddress;

      const serviceKey = serviceRegistry.unRegister(
        serviceName,
        serviceVersion,
        serviceIP,
        servicePort,
      );

      return res.json({ result: serviceKey });
    },
  );

  service.get(
    '/register/:serviceName/:serviceVersion',
    (req, res, next) => {
      const { serviceName, serviceVersion } = req.params;
      const requestedService = serviceRegistry.get(serviceName, serviceVersion);
      if (!requestedService) return res.json({ result: 'Service not found' });
      return res.json(requestedService);
    },
  );

  // eslint-disable-next-line no-unused-vars
  service.use((error, req, res, next) => {
    res.status(error.status || 500);
    // Log out the error to the console
    log.error(error);
    return res.json({
      error: {
        message: error.message,
      },
    });
  });
  return service;
};
