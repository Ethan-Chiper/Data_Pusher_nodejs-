const axios = require('axios');

/**
 * dest: destination document { url, method, headers }
 * data: payload object
 */
async function forwardToDestination(dest, data) {
  const options = {
    url: dest.url,
    method: dest.method || 'POST',
    headers: Object.fromEntries(dest.headers ? Object.entries(dest.headers) : []),
    timeout: 15000,
    data
  };

  const res = await axios(options);
  return res.data;
}

module.exports = { forwardToDestination };
