const fetch = require('node-fetch');

async function geocode(address, apiKey) {
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', address);
  url.searchParams.set('key', apiKey);

  const res = await fetch(url);
  const data = await res.json();

  if (data.status !== 'OK' || !data.results.length) {
    return null;
  }

  const result = data.results[0];
  const { lat, lng } = result.geometry.location;
  return { lat, lng, formattedAddress: result.formatted_address };
}

module.exports = { geocode };
