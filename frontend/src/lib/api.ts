import { createClient } from '@metagptx/web-sdk';
import { getAPIBaseURL } from './config';

// Create client instance with base URL
export const client = createClient({
  baseURL: getAPIBaseURL(),
});
