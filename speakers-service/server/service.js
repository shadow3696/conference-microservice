const express = require('express');
const service = express();

const Speakers = require('./libs/Speakers');

module.exports = (config) => {
  const log = config.log();
  const speaker = new Speakers(config.data.speakers);

  // Add a request logging middleware in development mode
  if (service.get('env') === 'development') {
    service.use((req, res, next) => {
      log.debug(`${req.method}: ${req.url}`);
      return next();
    });
  }

  service.use('/images/', express.static(config.data.images));

  service.get('/list', async (req, res, next) => {
    try {
      return res.json(await speaker.getList());
    } catch (err) {
      return next(err);
    }
  });

  service.get('/list-short', async (req, res, next) => {
    try {
      return res.json(await speaker.getListShort());
    } catch (err) {
      return next(err);
    }
  });

  service.get('/artworks', async (req, res, next) => {
    try {
      return res.json(await speaker.getAllArtwork());
    } catch (err) {
      return next(err);
    }
  });

  service.get('/names', async (req, res, next) => {
    try {
      return res.json(await speaker.getNames());
    } catch (err) {
      return next(err);
    }
  });

  service.get('/speaker/:shortname', async (req, res, next) => {
    try {
      return res.json(await speaker.getSpeaker(req.params.shortname));
    } catch (error) {
      return next(error);
    }
  });

  service.get('/artwork/:shortname', async (req, res, next) => {
    try {
      return res.json(await speaker.getArtworkForSpeaker(req.params.shortname));
    } catch (error) {
      return next(error);
    }
  });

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
