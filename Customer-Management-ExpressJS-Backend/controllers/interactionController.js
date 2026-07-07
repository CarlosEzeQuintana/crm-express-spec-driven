const interactionService = require('../services/interactionService');

function handleError(res, error) {
  const status = error.statusCode || 500;
  res.status(status).json({ message: error.message });
}

async function listByCustomer(req, res) {
  try {
    const interactions = await interactionService.listInteractions(Number(req.params.id));
    res.json(interactions);
  } catch (error) {
    handleError(res, error);
  }
}

async function create(req, res) {
  try {
    const interaction = await interactionService.createInteraction(Number(req.params.id), {
      description: req.body.description,
      interactionDate: req.body.interactionDate,
    });
    res.status(201).json(interaction);
  } catch (error) {
    handleError(res, error);
  }
}

module.exports = {
  listByCustomer,
  create,
};
