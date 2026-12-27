const STUDENT = { fullName: 'Nuraly Auyelkhan', group: 'SE-2534' };
const VARIANT = 7;

const ENDPOINTS = [
  'GET /',
  'GET /api/songs',
  'GET /api/songs/:id',
  'POST /api/songs',
  'PUT /api/songs/:id',
  'PATCH /api/songs/:id',
  'DELETE /api/songs/:id',
];

function info(req, res) {
  res.json({
    fullName: STUDENT.fullName,
    group: STUDENT.group,
    variant: VARIANT,
    resource: 'songs',
    endpoints: ENDPOINTS,
  });
}

module.exports = { info };
