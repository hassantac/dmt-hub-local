const API_BASE_URL_STG = 'http://10.24.11.57/dmt-hub-api/api/mobile/';

const API_BASE_URL_PROD = 'https://dmthubapp.dmt.gov.ae/api/mobile/';

//for dev
const SAEED_AUTH_KEY_STG =
  'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';

//for prod
const SAEED_AUTH_KEY_PROD =
  'dfe7a23fefeea519e9bbfdd1a6be94c4b2e4529dd6b7cbea83f9959c2621b13c';

//for dev
const GPT_URL_STG = `wss://dmthubstg-a4fhfqavb9aygue6.uaenorth-01.azurewebsites.net`;

// for prod
const GPT_URL_PROD = `wss://dmthubprod-echrgfdpc3e4d3dj.uaenorth-01.azurewebsites.net`;

//for staging build
export const API_BASE_URL = API_BASE_URL_STG;
export const SAEED_AUTH_KEY = SAEED_AUTH_KEY_STG;
export const gptUrl = GPT_URL_STG;
export const isForProd = false;

//for production build
// export const API_BASE_URL = API_BASE_URL_PROD;
// export const SAEED_AUTH_KEY = SAEED_AUTH_KEY_PROD;
// export const gptUrl = GPT_URL_PROD;
// export const isForProd = true;
export const otaVersion = '15';

export const defaultPageSize = 10;
