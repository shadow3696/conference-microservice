const express = require('express');
const service = express();

const Feedback = require('./libs/Feedback');

module.exports = (config) => {
  const log = config.log();
  const feedback = new Feedback(config.data.feedbacks);

  if (service.get('env') === 'development') {
    service.use((req, res, next) => {
      log.debug(`${req.method}: ${req.url}`);
      return next();
    });
  }

  service.use(express.json());

  service.get('/list', async (req, res, next) => {
    try {
      return res.json(await feedback.getList())
    } catch (err) {
      return next(err);
    }
  })

  service.post('/entry', async (req, res, next) => {
    try {
      return res.json(await feedback.addEntry(req.body.name, req.body.title, req.body.message));
    } catch (err) {
      return next(err);
    }
  })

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
}
